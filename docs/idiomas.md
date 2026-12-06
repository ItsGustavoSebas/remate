# Los idiomas de la app

La app y la portada están en cinco idiomas: castellano, quechua, aymara, guaraní e inglés. Se elige con la sigla de
arriba («ES»), que abre la lista (`src/componentes/SelectorIdioma.tsx`).

## Dónde está cada texto

- La app (casera, convenio, escenario y calculadora): `src/idiomas/<idioma>.ts`. El castellano (`es.ts`) es la base y
  define las claves (`Textos`).
- La portada: `src/portada/textos/<idioma>.ts`, con `TextosPortada`.
- Los laboratorios del equipo (`#/lab`, `#/prueba`) quedan en castellano.
- Cada idioma empieza con `...es`: si se agrega una clave y falta traducirla, sale en castellano en vez de romperse.

## Qué falta: revisarlo con hablantes

Quechua, aymara y guaraní **los tradujo la IA (Claude) el 6-dic-2026 y no los revisó todavía ningún hablante**. La app lo
dice debajo de la lista de idiomas. Antes de mostrarlos en la final, que alguien que hable cada lengua lea las pantallas.

- **Quechua:** el del sur de Bolivia (Cochabamba, Chuquisaca, Potosí), con el alfabeto oficial de tres vocales.
- **Aymara:** el de La Paz y el altiplano.
- **Guaraní:** se intentó la forma boliviana (sin el puso, con «ï»). Es la lengua con más dudas, porque la IA conoce
  mejor el guaraní paraguayo.

Los préstamos que se usan en el mercado quedan en castellano a propósito: caja, puesto, kilo, convenio, foto, compost,
moho, etc. También quedan en castellano los nombres de los convenios y «Rescate del Abasto».

### Dudas para revisar primero

**Lo de seguridad tiene que decir exactamente lo mismo que en castellano.** Eso va antes que todo lo demás:
`advertencias` y `motivos` en cada `src/idiomas/<idioma>.ts`.

**Quechua**
- «Ismushan» para «pasada» e «Ismu» para «podredumbre»: no queda clara la diferencia.
- «Q'umirya» para «verdeo» de la papa.
- «Mana allintachu digerikun»: la papa cruda se digiere peor.
- «Kayta niyku» para «Recomendado» y «Arí, willay» para «Confirmar y avisar».
- «Sapa conveniopaq sapa viajepi aswan pisi kilos kan» para «un mínimo de kilos por viaje»: puede leerse como «menos
  kilos».

**Aymara**
- «jan khuchhurata ukax kunkapanx jark'asispa» para «los cítricos enteros se atoran» (vacas): es una advertencia.
- «sibullax uywanakaruw usuchi» para «la cebolla daña a los animales».
- «Janiw cámara jist'arañ atipkti»: la negativa del «nosotros» exclusivo, que se repite en otras frases.
- «apnaqiriru» para «a quien la aprovecha» (titular de la portada): puede sonar a «usar».

**Guaraní**
- «Vaca: cítrico oñekïtï ranu; opaete ramo ojeatora.» y «cebolla omboasi mïmba reta»: son advertencias.
- «Aki», «Iaju» e «Iaju ete» para las etapas verde, en punto y madura.
- «Mïmba reta» por «animales» y «Ava reta» por «personas».
- «Aïvende mercado pe»: mezcla «vender» con el prefijo guaraní.
- «omyengovia» (reemplazar) es la forma paraguaya.

## La voz

Los navegadores no traen voz ni reconocimiento en quechua, aymara o guaraní (`src/voz/voz.ts`):
- **Hablar:** si el teléfono tiene una voz de esa lengua, la usa. Si no, lee el texto con la voz en castellano, porque las
  tres se escriben con un alfabeto cercano.
- **Escuchar:** el micrófono escucha en castellano, que en el mercado se mezcla con las tres.

Una voz propia en cada lengua es parte de la voz con IA, que todavía está por hacer (`docs/pitch.md` §2b).
