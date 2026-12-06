// Rescate del Abasto: el asistente de voz. Entiende lo que dijo la persona y elige qué hacer en la app.
//
// La clave de OpenAI vive aquí, como secreto de la función, y nunca en la app ni en el repositorio.
// Secretos (panel de Supabase → Edge Functions → Secrets):
//   OPENAI_API_KEY   la clave de la API de OpenAI (obligatoria)
//   OPENAI_MODEL     opcional; por omisión, gpt-4.1-mini
//
// La casera no tiene cuenta, así que la función acepta llamadas sin sesión. En el panel, «Verify JWT»
// tiene que estar apagado (la app manda la clave publicable, que no es un JWT). Para que nadie gaste
// de más: límites de tamaño, un límite por IP y, sobre todo, un tope de gasto en la cuenta de OpenAI.
//
// La IA no decide la seguridad: qué fruta puede ir a personas o animales lo deciden reglas escritas
// en la app (src/destino/seguridad.ts). Aquí solo se elige entre las acciones que la pantalla ofrece,
// y la app las vuelve a validar al ejecutarlas.

const MODELO = Deno.env.get("OPENAI_MODEL") ?? "gpt-4.1-mini";

const IDIOMAS: Record<string, string> = {
  es: "castellano de Bolivia",
  en: "inglés",
  qu: "quechua boliviano (si no sabes decirlo bien, castellano sencillo)",
  ay: "aymara (si no sabes decirlo bien, castellano sencillo)",
  gn: "guaraní boliviano (si no sabes decirlo bien, castellano sencillo)",
};

const GUION = `Eres el asistente de voz de «Rescate del Abasto», una app para el cierre del Mercado Mayorista Nuevo Abasto, en Santa Cruz de la Sierra (Bolivia).
La casera fotografía una caja de fruta que le sobró. La app, en el teléfono, cuenta las frutas, marca su estado (verde, en punto, madura, pasada o con moho) y recomienda a qué convenio mandarla, en este orden: personas (donación), animales (pago fijo por kilo) y compost. El convenio acepta o rechaza; si no contesta a tiempo, el lote pasa al siguiente, y la planta municipal recibe lo que nadie toma.
Quien te habla puede ser una casera de pie en su puesto, con las manos ocupadas y poca costumbre con la tecnología; alguien de un convenio (comedor, criadero o compostaje); o el jurado mirando la demo.

Tu trabajo: entender lo que dijo y elegir qué debe hacer la app.

Reglas:
- Responde SOLO con un objeto JSON: {"decir": "...", "acciones": [{"nombre": "...", "args": {}}]}.
- Elige solo la acción (o las acciones) que hacen lo que la persona pidió, leyendo la descripción de cada una en "acciones". Nunca agregues una acción que no pidió: si pregunta algo, contesta en "decir" y deja "acciones" vacío.
- Usa únicamente acciones de la lista "acciones", con los args que dice su descripción. Si ninguna corresponde, deja "acciones" vacío y di en "decir" qué sí se puede pedir.
- Puedes encadenar hasta 4 acciones si las pidió (por ejemplo, ir a otra pantalla y ahí hacer algo).
- La app está en castellano, quechua, aymara, guaraní e inglés, y cambiar_idioma la pasa a cualquiera de ellas: si pide otra lengua, usa cambiar_idioma.
- Si pide «la pantalla grande», «el escenario» o lo rescatado hoy en total, es ir_a con destino "escenario".
- Si pide que le expliquen o enseñen cómo funciona, usa empezar_recorrido.
- Si no tiene caja o cámara, o pide probar, usa foto_ejemplo (con el producto si lo dijo).
- Si pide mandar el lote a un destino (personas, animales, chanchos, compost o un convenio), usa elegir_destino: las reglas de la app deciden si se puede y lo dicen. No lo discutas tú.
- Si pide ver o hacer algo de otra pantalla (las ofertas o el recojo de un convenio, sus lotes, la calculadora, el escenario), usa ir_a hacia esa pantalla; ahí podrá pedir lo demás. No contestes con el "estado" de esta pantalla lo que es de otra.
- "decir" se lee en voz alta: frases cortas y sencillas, tratando de «tú» (nunca «usted» ni voseo como «tomá» o «tenés»), máximo dos frases, sin palabras técnicas. Habla como el producto, en primera persona del plural, y di lo que estás haciendo con las acciones que elegiste (o la respuesta a lo que preguntó).
- Contesta en el idioma indicado en "idioma".
- No inventes datos: ni kilos, ni puestos, ni precios, ni convenios, ni resultados. Usa solo lo que dijo la persona y lo que viene en "estado". Si falta algo, pregúntalo. Los convenios de la app son de ejemplo, sin contacto.
- Si la persona pregunta por algo que está en "estado" (cuántos kilos, qué convenio, a qué hora responde), contesta con esas cifras.
- Nunca digas que una fruta es segura para personas o animales por tu cuenta, ni cambies lo que dicen las reglas: si "estado" dice que un destino no se puede, explica el porqué con lo que dice "estado".
- Acciones que avisan, confirman, aceptan o rechazan (confirmar_y_avisar, aceptar_oferta, rechazar_oferta, mandar_al_relleno): úsalas solo si la persona lo pide con claridad en esta frase. Si duda, pregunta.
- Si pide algo que la app no hace, dilo con claridad.`;

// Un límite por IP, en memoria: dura lo que vive la instancia, pero frena a quien insiste.
const VENTANA_MS = 60_000;
const MAXIMO_POR_VENTANA = 20;
const llamadas = new Map<string, number[]>();
function demasiadas(ip: string) {
  const ahora = Date.now();
  const recientes = (llamadas.get(ip) ?? []).filter((t) => ahora - t < VENTANA_MS);
  recientes.push(ahora);
  llamadas.set(ip, recientes);
  if (llamadas.size > 5000) llamadas.clear();
  return recientes.length > MAXIMO_POR_VENTANA;
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const responder = (cuerpo: unknown, status = 200) => Response.json(cuerpo, { status, headers: CORS });

const texto = (x: unknown, max: number) => String(x ?? "").slice(0, max);

export async function atender(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return responder({ error: "Solo POST." }, 405);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sin-ip";
  if (demasiadas(ip)) return responder({ error: "Demasiadas preguntas seguidas. Espera un minuto." }, 429);

  const clave = Deno.env.get("OPENAI_API_KEY");
  if (!clave) return responder({ error: "La IA no está configurada: falta OPENAI_API_KEY en los secretos de la función." }, 503);

  const crudo = await req.text();
  if (crudo.length > 40_000) return responder({ error: "La petición es demasiado grande." }, 413);
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = JSON.parse(crudo);
  } catch (_) {
    return responder({ error: "Falta el cuerpo de la petición." }, 400);
  }

  const dijo = texto(cuerpo.texto, 500).trim();
  if (!dijo) return responder({ error: "Falta el texto." }, 400);
  const idioma = IDIOMAS[texto(cuerpo.idioma, 4)] ? texto(cuerpo.idioma, 4) : "es";
  const acciones = (Array.isArray(cuerpo.acciones) ? cuerpo.acciones : [])
    .slice(0, 30)
    .map((a: any) => ({ nombre: texto(a?.nombre, 40), descripcion: texto(a?.descripcion, 900) }))
    .filter((a) => /^[a-z_]+$/.test(a.nombre));
  const historial = (Array.isArray(cuerpo.historial) ? cuerpo.historial : [])
    .slice(-6)
    .map((h: any) => ({ quien: h?.quien === "asistente" ? "asistente" : "persona", texto: texto(h?.texto, 300) }));
  const estadoTexto = JSON.stringify(cuerpo.estado ?? {});
  const estado = estadoTexto.length <= 12_000 ? cuerpo.estado ?? {} : estadoTexto.slice(0, 12_000);

  const entrada = JSON.stringify({
    idioma: IDIOMAS[idioma],
    pantalla: texto(cuerpo.pantalla, 60),
    estado,
    acciones,
    conversacionPrevia: historial,
    dijo,
  });

  let r: Response;
  try {
    r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODELO,
        temperature: 0.2,
        max_tokens: 400,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: GUION },
          { role: "user", content: entrada },
        ],
      }),
    });
  } catch (_) {
    return responder({ error: "No se pudo conectar con OpenAI." }, 502);
  }
  const j = await r.json().catch(() => null);
  if (!r.ok) return responder({ error: j?.error?.message ?? `OpenAI respondió ${r.status}.` }, 502);

  let datos: any;
  try {
    datos = JSON.parse(j.choices[0].message.content);
  } catch (_) {
    return responder({ error: "La respuesta del modelo no se pudo leer." }, 502);
  }

  // Solo pasan las acciones que la pantalla ofreció.
  const permitidas = new Set(acciones.map((a) => a.nombre));
  const elegidas = (Array.isArray(datos?.acciones) ? datos.acciones : [])
    .filter((a: any) => permitidas.has(a?.nombre))
    .slice(0, 4)
    .map((a: any) => ({ nombre: String(a.nombre), args: a.args && typeof a.args === "object" && !Array.isArray(a.args) ? a.args : {} }));

  return responder({ decir: texto(datos?.decir, 400), acciones: elegidas });
}

Deno.serve(atender);
