---
name: youtube-largo
description: "Escribe o reordena el guion de un video LARGO de YouTube (15-25 min) de Historias de la Mente con arquitectura de retención de youtuber, y entrega el paquete completo de publicación: guion maestro con mapa de minutos, guion de voz limpio para ElevenLabs, título unificado, descripciones para Facebook + TikTok + YouTube, y el reel de 60-70 s recortado del largo con sus propias tres descripciones. NO es /live-experto (TikTok en vivo), NO es /eleven (reversión de video ajeno), NO es /premium-live (conferencia). Activar cuando el usuario diga '/youtube-largo', 'hagamos un video largo de YouTube', 'un video de 20 minutos', 'arregla este guion para YouTube', 'que atrape hasta el final', o entregue un borrador de guion pidiendo que lo reordene para retención."
argument-hint: "[tema, o el borrador del guion a reordenar]"
allowed-tools: Read, Write, Edit, Bash, Grep, Glob
---

# YouTube Largo — arquitectura de retención

> Video largo para: $ARGUMENTS

Nació el **2026-08-22** con *La casa sin eco*. Entregable de referencia: `output/video-la-casa-sin-eco-2026-08-22.md`, `output/guion-tts-la-casa-sin-eco.txt`, `output/publicacion-la-casa-sin-eco.md`, `output/publicacion-reel-el-interruptor.md`.

**El enemigo de un video largo no es el contenido. Es el ORDEN.** La plantilla de la marca pone autoridad y marco antes del dolor, y eso en YouTube expulsa en los primeros 20 segundos. Casi siempre el material ya está bien: lo que hay que hacer es cirugía de estructura.

---

## 🔴 LAS SIETE REGLAS DURAS

### 1. El arranque no es una escena. Es un GOLPE.

Prohibido abrir describiendo cine (*"son las once y cuarenta y siete de la noche, el teléfono se ilumina…"*). Describir tarda 40 segundos en llegar, y si la escena es buena te quema el clímax del minuto 11.

**Lo que engancha es nombrarle en la primera frase una conducta íntima y vergonzosa que ella nunca le ha contado a nadie**, y rematar en una tesis que le da la vuelta a su autojuicio.

> *"Antes de entrar a tu propia casa, tú ensayabas cómo ibas a decir las cosas."*
> → *"A ti no te faltó información. A ti te faltó permiso."*

Banco de conductas-gancho: ensayar frases en el carro antes de entrar · guardar capturas de pantalla de su propia pareja · pedir perdón sin saber por qué · contar los días buenos · revisar si sigue "en línea" · borrar un mensaje catorce veces antes de mandarlo.

**La escena, si es buena, se muda al minuto donde sí paga.**

### 2. Cero andamios.

Un andamio es una frase que **anuncia el golpe antes del golpe**: *"y ahora la frase que quiero que te lleves"*, *"te voy a contestar y te va a doler"*, *"y ahí está lo que casi nadie te dice"*, *"fíjate en el detalle que lo cambia todo"*.

Un golpe anunciado no golpea. **Máximo UN andamio por video**, y solo en el pico de la tesis. En el entregable de referencia sobrevivió uno de nueve: `Óyela despacio.`

### 3. Nunca decir la duración.

*"En los próximos veinte minutos…"* le recuerda cuánto le falta. La sección de promesas no es un índice: es una **apuesta con reacción predicha**.

> *"Cuando veas el orden exacto de los cuatro movimientos, vas a parar el video. Y vas a pensar: este hombre estuvo en mi cocina."*

### 4. Los bucles llevan NOMBRE propio.

*"El segundo del interruptor"*, *"la casa sin eco"*. Ella espera un **objeto con etiqueta**, no un vago "más adelante te cuento". Se anuncian 3 antes del minuto 2 y se pagan en orden.

### 5. La autoridad va tarde.

Jung, Kohut, Riso, Stern, Rojas Estapé se ganan el derecho **después** del reconocimiento. Primero la cocina de ella, después el nombre del mecanismo. Nunca en el minuto 1.

**Y la cita nunca cae en mitad del clímax.** Va después del golpe, como sello: primero duele, después se firma con el autor.

### 6. Un giro que reordena el video entero.

No basta explicar. Hay que derivar una vuelta que resignifique todo lo anterior.

> *La casa sin eco fue de ella primero — él lleva tres semanas donde ella vivió seis años.*

### 7. Cada bloque abre con un golpe, y cierra con un gancho de cruce.

Ningún movimiento entra describiendo ni explicando. Y ninguno termina en punto muerto: la última línea tira hacia el siguiente.

| Sale de | Gancho |
|---|---|
| I → II | *"si ya sabías cómo terminaba siempre, ¿por qué seguías hablando?"* |
| II → III | *"esa constancia te cobró algo. Y no fue tiempo."* |
| CTA → IV | *"lo que viene es la parte que a él no le gustaría que vieras"* |

**La teoría nunca va justo después del clímax.** Se reengancha desde dentro de la escena: *"la respuesta tiene cien años, y es incómoda."*

---

## LA ESTRUCTURA (11 movimientos, ~22 min)

| Bloque | Función |
|---|---|
| Arranque en frío | La conducta vergonzosa + la tesis que la absuelve |
| La apuesta | 3 bucles CON NOMBRE, ~150 palabras, sin relleno |
| I — El mecanismo | Reconocimiento brutal, paso a paso, en orden |
| II — Por qué lo hacía | Le quita la culpa. **Aquí va el "a veces sí funcionaba"** |
| III — El costo en el cuerpo | El dolor más profundo + **el giro que reordena el video** |
| CTA suscripción | En el pico emocional, no antes. Cierra con gancho hacia adelante |
| IV — El pago del bucle | Lo que vino a ver. Aquí sí van las escenas |
| Teoría | Autores, enganchados desde la escena |
| V — Lo práctico | Convertido en objeto guardable, no en lista de consejos |
| VI — Devolución de identidad | *"no te volviste fría, te volviste clara"* |
| Cierre + CTA de número | Diagnóstico de 4 fases, un dígito |

**Dos preguntas que definen el video:**
- La pregunta correcta **no** es *"por qué me quedé"* (ya tiene respuesta de defensa) sino **"cómo no me di cuenta"** — esa produce vergüenza y nadie se la contesta. Respuesta canónica: *"no estabas frente a un hombre difícil, estabas dentro de un método; y un método bien hecho se siente como amor con problemas."*
- Las listas de consejos se convierten en objetos: *"cinco reglas"* → *"cinco frases para copiar y pegar en las notas del teléfono"*.

**Innegociable:** el abuso SÍ tiene contingencia. Nunca decir *"nada de lo que hacías servía"*. Va siempre el **"a veces sí funcionaba"** — y de ahí sale el refuerzo intermitente.

---

## MEDIR LA DURACIÓN — obligatorio, nunca a ojo

**155 palabras/minuto + 0,8 s por silencio (cada salto de párrafo).** En el entregable de referencia la estimación a ojo dijo 15 min y el conteo real dio 21:58.

```python
import re, io
t = io.open(RUTA, encoding='utf-8').read()
body = t.split('## [0:00]')[1].split('# ANEXO')[0]
cw = cp = 0
for s in re.split(r'\n## ', body):
    L = [l for l in s.split('\n')[1:] if l.strip() and not l.startswith('|') and not l.startswith('---')]
    w = sum(len(l.split()) for l in L)
    x = cw/155*60 + cp*0.8
    print('%d:%02d  %s' % (x//60, x%60, s.split('\n')[0][:50]))
    cw += w; cp += len(L)
```

---

## EL GUION DE VOZ (ElevenLabs)

Archivo aparte: `output/guion-tts-<slug>.txt`. **Cero markdown** — ni `**`, ni `#`, ni cursivas, ni tablas. Se pega tal cual.
Config: español latino · *stability* ~50% · *similarity* ~75%. Si el plan corta a 5.000 chars, partir en saltos de párrafo.

### Puntuación de fuerza

| Signo | Efecto | Uso |
|---|---|---|
| `...` | Pausa suspendida, baja el volumen antes del golpe | *"y al mismo tiempo... dejaste de acordarte de qué te gustaba comer"* |
| `.` en fragmentos de 2-5 palabras | Martilleo | *"En el carro. Con el motor ya apagado."* |
| Renglón en blanco | Pausa larga | Aísla las frases-tesis |
| Repetición seca | Clava el vacío | *"Nada."* cinco veces |

### Tres reglas duras del TTS

1. **Cero mayúsculas sostenidas dentro del texto.** ElevenLabs a veces las deletrea. El énfasis se consigue aislando la frase.
2. **Las frases de él entran con marcador hablado** — *"y te dice: mira cómo te pones"*. Es una sola voz; sin marcador no se sabe quién habla.
3. **Números con letra.** *las once y cuarenta y siete*, *veinticuatro horas*. "11:47" lo lee mal.

---

## EL PAQUETE DE PUBLICACIÓN

Llamar a **`descripcion-viral`**, que ya orquesta los tres canon (Facebook `facebook-descripcion/SKILL.md`, YouTube `eleven/descripcion-youtube.md`, TikTok su propia sección). No trabajar de memoria en ninguno.

### Título unificado — la regla que más cuesta aceptar

**El título poético no puede ser el título público.** *"La casa sin eco"* es hermoso y no lo busca nadie. El título tiene que ser **una frase que alguien escribe en el buscador tal cual**: *"Qué le pasa a un narcisista cuando dejas de contestarle"*.

El nombre poético se queda como **slug interno** de la carpeta de trabajo (guion, láminas, TTS). El público ve el otro.

Ese mismo título nombra el archivo `.mp4`, sin tildes.

### Título ≠ carátula

Son dos mitades del mismo gancho, nunca la misma frase.

| Pieza | Qué dice |
|---|---|
| Título | Qué le pasa a **él** |
| Carátula | Lo que pasó **en ti** |

### Capítulos

**Nunca inventarlos.** Los tiempos calculados a 155 ppm son un borrador: se entregan aparte, y en el bloque que se pega va `⏱️ CAPÍTULOS — PENDIENTE (correr capitulos.py sobre el audio final)`. Capítulos con tiempos falsos no se renderizan y se ven como error del canal.

---

## EL REEL

Un video de 22 minutos no se publica en TikTok. Se publica **el pedazo que duele**: 60-70 s, el corte que se sostiene solo y termina en la frase que se comparte.

- **Título hermano, no copia.** El largo pregunta *qué le pasa*; el reel promete *el segundo exacto*.
- **Tres descripciones propias.** Si el reel habla desde **él**, ninguna descripción puede hablar desde él: todas rematan desde **ella**. Dos capas, nunca la misma dos veces.
- **Rotación de hashtags obligatoria** respecto del set del video largo.
- **El enlace al largo en la descripción del Short.** Es la razón entera por la que el reel existe.
- Orden de publicación: largo primero (para tener el enlace) → Short → TikTok el mismo día a otra hora → Facebook al día siguiente.

---

## CHECKLIST ANTES DE ENTREGAR

- [ ] ¿El arranque nombra una conducta vergonzosa, o describe una escena? (si describe, se reescribe)
- [ ] ¿Cuántos andamios quedan? (tope: 1)
- [ ] ¿Se menciona la duración en algún punto? (tope: 0)
- [ ] ¿Los 3 bucles tienen nombre propio y se pagan en orden?
- [ ] ¿La primera cita de autor aparece después del minuto 10?
- [ ] ¿Hay un giro que resignifica todo lo anterior?
- [ ] ¿Cada bloque abre con golpe y cierra con gancho?
- [ ] ¿Está el *"a veces sí funcionaba"*?
- [ ] ¿La duración está **medida** con script, no estimada?
- [ ] ¿El `.txt` de voz está limpio de markdown?
- [ ] ¿El título público es una keyword de búsqueda, no la frase poética?
- [ ] ¿Los caracteres de cada descripción están **contados**, no estimados?
- [ ] ¿Los capítulos van marcados PENDIENTE?
- [ ] Ortografía y tildes impecables · nunca COLPSIC · siempre "Psicólogo Especialista"

---

## Reglas relacionadas

`feedback_youtube_largo_arquitectura_retencion.md` · `project_formato_test_cta_numero.md` (el CTA de número y sus respuestas prearmadas, que son obligatorias) · `feedback_no_negar_contingencia_abuso.md` · `feedback_voiceover_voz_creadores_virales.md`

Para la carátula y las láminas: skill **`caratula-laminas`**.
