// ============================================================================
// EL MODELO DE PAULA — cuál es y qué parámetros acepta cada uno.
//
// 📌 2026-12-12: Javier decidió (por voz) sacar a Paula de Gemini y pasarla a
// Claude Haiku 5.5. SIEMPRE por OpenRouter y con la misma OPENROUTER_API_KEY:
// en EasyPanel se cambian solo `PAULA_MODEL` y `PAULA_EXTRACT_MODEL`.
//
// ⛔ NUNCA se conecta a Paula con credenciales u OAuth de la suscripción de
// Claude de Javier ni de Claude Code. Paula paga por mensaje en OpenRouter
// (Haiku 5.5: US$0,10 / US$0,50 por millón de tokens, ~7 veces menos que
// Gemini 3.7 Flash) y el límite de gasto se pone ahí.
//
// Por qué hace falta este archivo: Claude Haiku 5.5 NO acepta `temperature`
// (OpenRouter no la lista entre sus parámetros y la API de Anthropic responde
// 400 a un valor distinto del de fábrica) y piensa antes de escribir salvo que
// se le baje el esfuerzo. Gemini y GPT sí aceptan temperatura. Un solo sitio
// decide qué se manda según el modelo, para que el chat, el extractor y el
// cron de recordatorios hablen igual.
// ============================================================================

/** El modelo de Paula si `PAULA_MODEL` no está puesto. Igual que producción. */
export const MODELO_POR_DEFECTO = 'anthropic/claude-haiku-5.5';

/** El del extractor de nombre/país/resumen si `PAULA_EXTRACT_MODEL` no está. */
export const MODELO_EXTRACTOR_POR_DEFECTO = 'anthropic/claude-haiku-5.5';

export function modeloPaula(): string {
  return process.env.PAULA_MODEL || MODELO_POR_DEFECTO;
}

export function modeloExtractor(): string {
  return process.env.PAULA_EXTRACT_MODEL || MODELO_EXTRACTOR_POR_DEFECTO;
}

/** ¿Es un modelo de Anthropic? (`anthropic/claude-haiku-5.5`, `claude-…`) */
export function esModeloClaude(model: string): boolean {
  return /^anthropic\//i.test(model) || /(^|[/~-])claude-/i.test(model);
}

/**
 * Los parámetros de muestreo y razonamiento que se le pueden mandar a ESE
 * modelo.
 *
 * · Claude: sin `temperature` (la rechaza) y con el esfuerzo en `low`, que es
 *   lo que corresponde a un chat: Haiku 5.5 trae `medium` de fábrica y piensa
 *   de más para escribir dos frases. `exclude: true` para que el razonamiento
 *   no viaje de vuelta: ella nunca lo ve y no hay nada que hacer con él.
 * · Los demás (Gemini, GPT): como estaban, con su temperatura.
 */
export function parametrosDelModelo(
  model: string,
  temperaturaSiAplica: number,
): Record<string, unknown> {
  if (esModeloClaude(model)) {
    return { reasoning: { effort: 'low', exclude: true } };
  }
  return { temperature: temperaturaSiAplica };
}

/**
 * LA NEGATIVA DEL MODELO.
 *
 * Claude puede negarse a contestar por sus filtros de seguridad: la API
 * responde 200 con `stop_reason: "refusal"` y Haiku 5.5 no tiene respaldo
 * automático en otro modelo. OpenRouter lo deja en `native_finish_reason`
 * (y, según el proveedor, normaliza `finish_reason` a `content_filter`).
 * Se mira ANTES de leer el contenido: lo que viene ahí no es un mensaje para
 * ella. `callOpenRouter` devuelve esta marca y `processPaulaMessage` contesta
 * con un mensaje fijo que la manda al WhatsApp de Javier.
 */
export const MARCA_NEGATIVA = '[NEGATIVA_DEL_MODELO]';

export function esNegativa(choice: unknown): boolean {
  const c = (choice ?? {}) as { finish_reason?: unknown; native_finish_reason?: unknown };
  const nativo = String(c.native_finish_reason ?? '').toLowerCase();
  const normal = String(c.finish_reason ?? '').toLowerCase();
  return nativo === 'refusal' || normal === 'refusal' || normal === 'content_filter';
}

type Mensaje = { role: string; content: string };

/**
 * Deja el historial como lo acepta Claude: sin mensajes vacíos (un bloque de
 * texto vacío es una petición inválida) y empezando por ella. El historial
 * guardado son los últimos mensajes, así que puede empezar por uno de Paula:
 * en ese caso se antepone una línea neutra en vez de borrarlo, para no perder
 * lo último que Paula le dijo. Para los demás modelos no cambia nada.
 */
export function historialParaModelo(model: string, messages: Mensaje[]): Mensaje[] {
  if (!esModeloClaude(model)) return messages;
  const limpios = messages.filter((m) => typeof m.content === 'string' && m.content.trim() !== '');
  if (limpios.length > 0 && limpios[0].role !== 'user') {
    return [{ role: 'user', content: '(Empieza el historial guardado de esta conversación.)' }, ...limpios];
  }
  return limpios;
}

/**
 * El JSON del extractor, aunque venga envuelto. Claude a veces lo entrega
 * entre ```json … ``` o con una frase delante; antes eso hacía fallar el parse
 * y se perdían nombre, país y resumen EN SILENCIO. Se toma el primer objeto
 * `{…}` que haya. Si no hay ninguno, un objeto vacío (todo null).
 */
export function leerJsonDelModelo(raw: string): Record<string, unknown> {
  const texto = (raw ?? '').trim();
  const intentos = [texto];
  const inicio = texto.indexOf('{');
  const fin = texto.lastIndexOf('}');
  if (inicio >= 0 && fin > inicio) intentos.push(texto.slice(inicio, fin + 1));
  for (const t of intentos) {
    try {
      const v = JSON.parse(t);
      if (v && typeof v === 'object' && !Array.isArray(v)) return v as Record<string, unknown>;
    } catch {
      // sigue con el siguiente intento
    }
  }
  return {};
}
