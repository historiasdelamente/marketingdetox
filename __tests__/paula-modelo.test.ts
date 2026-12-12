import { afterEach, describe, expect, it } from 'vitest';
import {
  MARCA_NEGATIVA,
  MODELO_POR_DEFECTO,
  esModeloClaude,
  esNegativa,
  historialParaModelo,
  leerJsonDelModelo,
  modeloExtractor,
  modeloPaula,
  parametrosDelModelo,
} from '@/lib/whatsapp/modelo';
import { respuestaSinModelo } from '@/lib/whatsapp/paula';

// Paula pasa de Gemini a Claude Haiku 5.5 (decisión de Javier, 2026-12-12),
// siempre por OpenRouter. Haiku 5.5 rechaza `temperature`: si se le manda, la
// petición falla y ella se queda sin respuesta.

describe('qué modelo usa Paula', () => {
  const antes = { m: process.env.PAULA_MODEL, e: process.env.PAULA_EXTRACT_MODEL };
  afterEach(() => {
    process.env.PAULA_MODEL = antes.m;
    process.env.PAULA_EXTRACT_MODEL = antes.e;
    if (antes.m === undefined) delete process.env.PAULA_MODEL;
    if (antes.e === undefined) delete process.env.PAULA_EXTRACT_MODEL;
  });

  it('sin variable en EasyPanel, Claude Haiku 5.5 por OpenRouter', () => {
    delete process.env.PAULA_MODEL;
    delete process.env.PAULA_EXTRACT_MODEL;
    expect(MODELO_POR_DEFECTO).toBe('anthropic/claude-haiku-5.5');
    expect(modeloPaula()).toBe('anthropic/claude-haiku-5.5');
    expect(modeloExtractor()).toBe('anthropic/claude-haiku-5.5');
  });

  it('la variable de EasyPanel manda', () => {
    process.env.PAULA_MODEL = 'google/gemini-3.7-flash';
    expect(modeloPaula()).toBe('google/gemini-3.7-flash');
  });
});

describe('parámetros según el modelo', () => {
  it('reconoce los modelos de Claude', () => {
    expect(esModeloClaude('anthropic/claude-haiku-5.5')).toBe(true);
    expect(esModeloClaude('~anthropic/claude-haiku-latest')).toBe(true);
    expect(esModeloClaude('claude-haiku-5-5')).toBe(true);
    expect(esModeloClaude('google/gemini-3.7-flash')).toBe(false);
    expect(esModeloClaude('openai/gpt-4.1-mini')).toBe(false);
  });

  it('a Claude NO se le manda temperatura, y razona poco', () => {
    const p = parametrosDelModelo('anthropic/claude-haiku-5.5', 0.7);
    expect(p).not.toHaveProperty('temperature');
    expect(p).toEqual({ reasoning: { effort: 'low', exclude: true } });
  });

  it('a Gemini y GPT, su temperatura como siempre', () => {
    expect(parametrosDelModelo('google/gemini-3.7-flash', 0.7)).toEqual({ temperature: 0.7 });
    expect(parametrosDelModelo('openai/gpt-4.1-mini', 0)).toEqual({ temperature: 0 });
  });
});

describe('el historial para Claude', () => {
  it('quita mensajes vacíos y empieza por ella', () => {
    const h = historialParaModelo('anthropic/claude-haiku-5.5', [
      { role: 'assistant', content: 'Hola, soy Paula' },
      { role: 'user', content: '' },
      { role: 'user', content: 'Hola' },
    ]);
    expect(h[0].role).toBe('user');
    expect(h.some((m) => m.content.trim() === '')).toBe(false);
    expect(h.map((m) => m.content)).toContain('Hola, soy Paula');
  });

  it('a otros modelos no les toca nada', () => {
    const original = [{ role: 'assistant', content: 'x' }];
    expect(historialParaModelo('google/gemini-3.7-flash', original)).toBe(original);
  });
});

describe('la negativa del modelo', () => {
  it('se detecta por el motivo de fin', () => {
    expect(esNegativa({ native_finish_reason: 'refusal' })).toBe(true);
    expect(esNegativa({ finish_reason: 'content_filter' })).toBe(true);
    expect(esNegativa({ finish_reason: 'stop', native_finish_reason: 'end_turn' })).toBe(false);
    expect(esNegativa(undefined)).toBe(false);
    expect(MARCA_NEGATIVA).toBe('[NEGATIVA_DEL_MODELO]');
  });

  it('ella igual recibe respuesta, con el WhatsApp de Javier y sin venta', () => {
    const normal = respuestaSinModelo(false);
    const crisis = respuestaSinModelo(true);
    for (const t of [normal, crisis]) {
      expect(t).toContain('https://wa.me/57');
      expect(t).not.toMatch(/\$|US\$|precio|skool|apegodetox|stripe/i);
    }
    expect(crisis).toMatch(/emergencias/);
  });
});

describe('el JSON del extractor', () => {
  it('lee el JSON limpio', () => {
    expect(leerJsonDelModelo('{"nombre":"Ana","pais":"CO","resumen":null}')).toEqual({ nombre: 'Ana', pais: 'CO', resumen: null });
  });

  it('lee el JSON envuelto en ```json', () => {
    expect(leerJsonDelModelo('```json\n{"nombre":"Ana","pais":null,"resumen":null}\n```').nombre).toBe('Ana');
  });

  it('lo que no es JSON da un objeto vacío, no un error', () => {
    expect(leerJsonDelModelo('no sé')).toEqual({});
    expect(leerJsonDelModelo('')).toEqual({});
  });
});
