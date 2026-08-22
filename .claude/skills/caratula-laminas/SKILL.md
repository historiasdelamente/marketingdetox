---
name: caratula-laminas
description: "Genera el paquete VISUAL de un video de Historias de la Mente: la carátula/miniatura de YouTube (16:9, clickbait, inversión de escala) y el set de 10 láminas horizontales ancladas al minuto exacto del guion, con letreros que se ven bien. Trae las reglas duras de marca — el dorado #C9A84C va SIEMPRE en la letra, los letreros se escriben sin tildes y sin ñ para que el generador no los rompa, el 12% inferior queda libre para subtítulos, y prohibido el default de 'hombre sentado en una cama'. Activar cuando el usuario diga '/caratula-laminas', 'hazme la carátula', 'thumbnail para YouTube', 'las gráficas del video', 'las láminas', 'imágenes para el video', o pida prompts de imagen para acompañar un guion."
argument-hint: "[el guion o el tema del video; opcionalmente el estilo visual]"
allowed-tools: Read, Write, Edit, Bash, Grep, Glob
---

# Carátula y láminas — el paquete visual

> Paquete visual para: $ARGUMENTS

Nació el **2026-08-22** con *La casa sin eco*. Referencia: `output/laminas-la-casa-sin-eco.md` y la sección 🖼️ de `output/publicacion-la-casa-sin-eco.md`.

---

## 🔴 LAS SEIS REGLAS DURAS

### 1. El dorado de marca va SIEMPRE en la letra

`#C9A84C`. No es acento de iluminación ni decoración: **es el contraste de la marca, y va en la tipografía.** Es donde se reconoce el canal antes de que alguien lea la frase.

- Letrero de dos líneas: **primera en blanco hueso `#F2EDE4` o carbón `#2B2B2B`, segunda — la palabra-detonador — en el dorado.**
- El dorado **necesita negro detrás** (`#0A0A0A`). Sobre fondo claro pierde y hay que subir el peso tipográfico.
- Otros acentos (carmesí `#8E2433`) se reservan para **objetos** dentro de la imagen — un hilo, una banda, una luz. **Nunca para el texto.**

**Verificación:** buscar el color de la segunda línea en el prompt. Si no dice `C9A84C`, está mal.

### 2. Los letreros se escriben SIN TILDES y SIN ñ

Ahí es donde los generadores rompen el español: te devuelven `ENSAYO` por `ENSAYÓ`, tildes torcidas, letras inventadas.

**No se resuelve pidiéndole al modelo que ponga tildes. Se resuelve eligiendo frases que no las necesitan.**

Ejemplos limpios: `ENSAYABAS ANTES DE ENTRAR` · `TE FALTABA PERMISO` · `NUNCA HUBO VEREDICTO` · `NO ERAS OBSESIVA` · `TU CUERPO LLEVABA LA CUENTA` · `EL INTERRUPTOR NO ENCIENDE` · `SE MIRABA EN TU CARA` · `AHORA LA VOZ ES LA TUYA`

Truco: los imperfectos (`FALTABA`, `LLEVABA`, `MIRABA`) casi nunca llevan tilde; los pretéritos (`FALTÓ`, `MIRÓ`) casi siempre. Al escribir el letrero, elegir el tiempo verbal que no la necesita.

Si cambias un letrero, **revisa la frase nueva**.

### 3. El 12% inferior queda vacío

Ahí van los subtítulos de CapCut. Si la imagen tiene contenido abajo, o tapas la escena o pierdes los subtítulos. Por eso el letrero de las láminas va **arriba**, no abajo.

En la carátula, además: **esquina inferior derecha libre** — ahí YouTube pone el reloj.

### 4. Prohibido el default "hombre sentado en una cama"

Es el lugar al que se cae solo el prompt cuando hay que mostrar a un hombre solo de noche con un teléfono. Salió **tres veces** en el primer set, y dos de ellas eran la misma puesta en escena — la carátula repetía una lámina interna, lo que hacía que la portada pareciera un fotograma del video.

**La cama solo se usa cuando el guion la pide** (ella despierta a las tres de la mañana, él dormido de espaldas).

Alternativas: de pie con la mano en un interruptor que no enciende · en un carro parqueado afuera · de pie en el marco de una puerta · sentado en el piso contra la pared · de pie en medio de una sala vacía.

**Y la mejor solución no es cambiar de mueble: es buscar el eco.** Si el video abre con ella en el carro esperando para entrar, poner a **él** en el carro al final cierra el círculo sin decir una palabra.

### 5. La misma mujer en todo el set

Paisa de Medellín, **25 años**, belleza fuerte y natural: pelo negro liso largo, pómulos marcados, mirada profunda.

- **Piel real, con poros y textura.** El acabado plástico mata el clic — se lee como banco de imágenes.
- **Siempre vestida y digna, nunca sexualizada.** La audiencia son mujeres: lo que las hace entrar es verla **en paz**, no verla insinuante. Un thumbnail sensual sube el CTR con hombres que no sirven y lo baja con ella.
- **Método:** generar la lámina 1, aprobarla, y usarla como imagen de referencia para todas las demás. Sin eso salen diez mujeres distintas.

### 6. Orden de generación: 1 → la sala → el cierre

Primero la que fija a la mujer. Después la que fija el espacio principal. **El cierre tiene que ser ese mismo espacio desde el mismo ángulo** — si se genera antes de aprobar el anterior, no coinciden y se pierde el golpe final.

---

## LA CARÁTULA

**16:9 · fotorrealista.** Diverge a propósito del estilo de las láminas internas: la portada gana el clic, las internas acompañan la narración.

### El concepto que rompe el esquema del nicho

Todas las miniaturas de narcisismo muestran a la mujer **destrozada** — llorando, cabeza entre las manos. Es el mismo cuadro mil veces y ya nadie lo ve.

**Inversión de escala: ella serena y enorme, él diminuto y deshaciéndose.** Ella ocupa dos tercios con luz dorada; él aparece a menos del 15% de la altura, en frío, en la esquina.

### El texto

Máximo 4-5 palabras, tres líneas apiladas, la palabra-detonador en dorado al doble de altura. **No repite el título del video** — título y carátula son dos mitades del mismo gancho.

Tipografía: **Anton** o **Archivo Black**, mayúsculas, interletrado cerrado. Nunca tres líneas de igual tamaño: una manda.

### Test de portada — obligatorio antes de subir

Encogerla a **320 píxeles de ancho**. Si a ese tamaño no se distinguen (a) la palabra en dorado y (b) la diferencia de escala entre los dos, no sirve: agrandar el texto y subir el contraste. **No subirla "a ver qué pasa".**

---

## LAS 10 LÁMINAS

Horizontales 16:9, ancladas al **minuto exacto** del guion. Una cada 50-60 segundos para un video de ~22 min.

**Estructura de cada prompt en bloques**, para poder cambiar de estilo sin reescribir nada:

```
[ESTILO]  ← lo único que se cambia al cambiar de look
CENTER / SCENE: la escena del minuto
HEADLINE: el letrero, con el color exacto de cada línea
LAYOUT: 12% inferior vacío
NEGATIVE: sin marca de agua, sin texto extra, sin letras deformes, sin tildes
```

### Un elemento que cambia de estado a lo largo del set

Es lo que convierte diez imágenes sueltas en una serie. En el set de referencia es un **hilo rojo**: tenso en las primeras, cortado en seco en la del clímax, flojo en la penúltima, y **cortado con las dos puntas separadas** en la última. Nadie lo va a nombrar y todo el mundo lo va a sentir.

### La última lámina rompe el estilo a propósito

Después de nueve láminas de un registro, la última cambia — papel limpio, luz de día, dorado en vez del acento oscuro. Esa ruptura hace todo el trabajo emocional sin una palabra.

---

## BANCO DE ESTILOS

Se cambia **solo el bloque `STYLE:`**; escena, letrero, layout y negativo quedan igual.

**Collage de archivo** — el elegido en el set de referencia. Registro de expediente, foto pegada sobre manila.
```
STYLE: mixed-media archival collage, a desaturated photographic image taped onto aged manila paper, print grain and faint scratches, white developed-photo border with one curled corner, layered paper fragments and a thin red thread, bone white and manila palette.
```

**Cine nocturno fotorrealista** — máximo impacto emocional; el más difícil de mantener consistente.
```
STYLE: photorealistic cinematic film still, 35mm lens, shallow depth of field, Kodak Portra 400, natural film grain, real skin texture with visible pores, no retouching, muted teal and amber palette.
```

**Animación pintada** — el más seguro para sets largos: personaje consistente, emoción alta, sin valle inquietante.
```
STYLE: painted animation still from an adult psychological drama series, clean confident outlines, richly painted volumes, strong directional lighting, subtle film grain, expressive facial acting.
```

**Tinta editorial** — el más elegante y barato de mantener; el de menos golpe emocional.
```
STYLE: hand-drawn editorial illustration, black ink linework and marker shading on warm off-white paper, confident imperfect lines, visible hatching, generous negative space, single accent colour.
```

**Noir gráfico oro y negro** — el mejor para miniatura, agotador para 10 internas.
```
STYLE: high-contrast graphic poster illustration, pure black background, subjects as silhouette, only rim light in the brand dark gold catching edges, minimal detail and maximum shape, cinema one-sheet composition.
```

---

## PLAN B — si el generador rompe el texto

Borrar el bloque `HEADLINE:` y poner:

```
LAYOUT: leave the upper area clean and empty for a headline to be added later. Bottom 12% also empty. No text anywhere in the image.
```

Y entregar la tabla de letreros lista para montar en CapCut o Canva, con los colores exactos por línea.

---

## CHECKLIST ANTES DE ENTREGAR

- [ ] ¿La segunda línea de cada letrero dice `C9A84C`?
- [ ] ¿Algún letrero lleva tilde o ñ? (tope: 0)
- [ ] ¿El 12% inferior está declarado vacío en los 11 prompts?
- [ ] ¿Aparece alguna cama que el guion no haya pedido?
- [ ] ¿La carátula repite la puesta en escena de alguna lámina interna?
- [ ] ¿La mujer es la misma en todas, con edad y origen declarados?
- [ ] ¿Está declarada la piel real con poros, y el negativo contra el acabado plástico?
- [ ] ¿Hay un elemento que cambia de estado y vuelve el set una serie?
- [ ] ¿Se hizo el test de 320 píxeles de la carátula?
- [ ] ¿Cada lámina está anclada a un minuto real del guion?

---

## Reglas relacionadas

`feedback_dorado_marca_en_la_letra.md` · `feedback_nano_banana_no_escribe_espanol.md` · `feedback_diseno_imagenes_noir_antipiel.md` · `feedback_eleven_estilo_canon_vivo.md` (carátula y fotos internas divergen a propósito)

Para el guion y las descripciones: skill **`youtube-largo`**.
