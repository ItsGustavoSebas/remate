# Product

El contexto de producto que leen `impeccable` y el agente `disenador` antes de diseñar. El
sistema visual está en `DESIGN.md`, y los requisitos, en `PRD.md`.

## Register

product

## Users

- **La casera**, que vende fruta en el Mercado Mayorista Nuevo Abasto (Santa Cruz de la
  Sierra). Usa la app al cierre, de pie, con una mano y a veces con la otra ocupada, con sol o
  con poca luz y sin señal. Quiere sacarse de encima la fruta que le sobró sin perder tiempo y
  sin registrarse. Lee mejor la letra grande y confía más si la app le habla.
- **El convenio** (banco de alimentos, comedor, criadero, lechería o compost). Recibe el
  aviso, acepta o rechaza y recoge. Necesita saber qué calidad trae el lote sin ver la caja,
  además de los kilos y la hora.
- **El jurado y el público** de la final, en la pantalla del escenario.

## Product Purpose

La casera fotografía la caja que le sobró. En el teléfono y sin internet, la app cuenta las
frutas, marca el estado de cada una (moho incluido) y propone el destino más alto que es
seguro: personas, después animales y al final compost. El lote va por convenio a quien lo
aprovecha, y la app le explica a la casera el porqué.

El éxito es que la fruta que hoy termina en el contenedor llegue a personas o a animales, y
que la casera reciba algo por la que tiene precio. Las cifras de impacto están en `PRD.md` y
son [SUPUESTO] hasta la visita al Abasto.

## Brand Personality

Clara, cálida y de mercado. Habla como alguien del puesto, de tú y con pocas palabras. Es una
herramienta seria, porque de ella depende que nadie coma fruta con moho, pero tiene una
sonrisa: una mandarina que revisa la caja y un dibujo a lápiz al margen.

## Anti-references

- Una app de banco o de delivery: gris, fría y llena de tarjetas.
- Un marketplace con precios que gritan y cuentas regresivas.
- Muñecos infantiles o mascotas que tapan lo que hay que leer.
- Cifras, convenios o testimonios que no existen.
- Fotos de banco y efectos que roban la atención: brillos, sombras que saltan, cosas que se mueven
  sin decir nada.

## Design Principles

1. **Se mira, no se lee.** Un número grande, una foto con aros y una frase.
2. **El color es de la fruta.** Lo único de color es lo que la app vio.
3. **Al pulgar y sin señal.**
4. **La seguridad, a la vista.** Lo que no puede ir a personas se dice claro y con su motivo.
5. **La verdad antes que el efecto.** Lo de ejemplo se dice.
6. **Poco texto, el detalle a un toque.** Un renglón por idea; las reglas y el porqué, detrás de
   un toque.
7. **Dibujado y quieto.** Lo que se mueve pasa una vez; lo que ilustra es un dibujo, no una foto.

## Accessibility & Inclusion

- WCAG AA en el texto, con `tinta/70` como piso.
- Letra de 16 px como mínimo y objetivos táctiles de 48 px.
- Los estados de la fruta se distinguen sin color: aro doble para el moho y línea cortada con
  «?» para «revisar».
- La app lee el resumen en voz alta y entiende órdenes cortas.
- Los dibujos y la mascota son decorativos (`aria-hidden`): lo que cuentan también va en texto.
