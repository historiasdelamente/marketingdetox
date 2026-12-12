import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  auditarRespuesta,
  instruccionCorreccion,
  instruccionHandoff,
  motivoHandoff,
  quitarDineroEnGratis,
} from '@/lib/whatsapp/blindaje';
import { APEGO_DETOX, accesoGratis, hechosAccesoGratis, precioApego } from '@/lib/whatsapp/programa';
import { buildSystemPrompt, type WaUser } from '@/lib/whatsapp/paula';
import { filtrarPorModo } from '@/lib/whatsapp/prompt-v2';
import type { Turno } from '@/lib/whatsapp/guion';

// ============================================================================
// 🎁 APEGO DETOX GRATIS HASTA EL 31 DE DICIEMBRE DE 2026 — decisión de Javier.
//
// Mientras dura, Paula no dice precio, Stripe, tarjeta, garantía, mensualidad
// ni cancelar suscripción; el cierre es entrar gratis a la comunidad en Skool y
// participar. Cuando termina (2027-01-01 05:00 UTC), todo vuelve solo al modo
// de pago. Estos tests fijan las dos mitades: que lo gratis no se cuele dinero,
// y que el 1 de enero nadie tenga que tocar nada.
// ============================================================================

const GRATIS = new Date('2026-12-15T10:00:00-05:00');
const AGOSTO = new Date('2026-08-14T20:00:00-05:00');
const ENERO = new Date('2027-01-05T10:00:00-05:00');

describe('la ventana del acceso gratis', () => {
  it('termina a medianoche del 31 de diciembre, hora Colombia (05:00 UTC del 1 de enero)', () => {
    expect(accesoGratis(new Date('2027-01-01T04:59:59Z'))).toBe(true);
    expect(accesoGratis(new Date('2027-01-01T05:00:00Z'))).toBe(false);
    // 31 de diciembre a las 11:59 PM en Colombia: todavía gratis.
    expect(accesoGratis(new Date('2026-12-31T23:59:00-05:00'))).toBe(true);
  });

  it('empieza el día de la decisión: las fechas de antes siguen con su precio', () => {
    expect(accesoGratis(new Date('2026-12-12T05:00:00Z'))).toBe(true);
    expect(accesoGratis(new Date('2026-12-12T04:59:59Z'))).toBe(false);
    expect(accesoGratis(AGOSTO)).toBe(false);
  });

  it('mientras dura, el precio es 0 y la frase es la del acceso gratis', () => {
    const p = precioApego(GRATIS);
    expect(p.gratis).toBe(true);
    expect(p.monto).toBe(0);
    expect(p.frase).toBe('gratis hasta el 31 de diciembre de 2026');
    expect(p.antes).toBeNull();
    expect(p.enLanzamiento).toBe(false);
  });

  it('cuenta los días como calendario: el 31 es el último día, no «queda uno»', () => {
    expect(precioApego(new Date('2026-12-31T08:00:00-05:00')).diasRestantes).toBe(0);
    expect(precioApego(new Date('2026-12-30T08:00:00-05:00')).diasRestantes).toBe(1);
    expect(hechosAccesoGratis(new Date('2026-12-31T08:00:00-05:00'))).toContain('HOY es el último día');
    expect(hechosAccesoGratis(new Date('2026-12-30T08:00:00-05:00'))).toContain('mañana es el último día');
    expect(hechosAccesoGratis(GRATIS)).toContain('quedan 16 días');
  });

  it('el 1 de enero vuelve sola al precio normal, sin tocar nada', () => {
    const p = precioApego(ENERO);
    expect(p.gratis).toBe(false);
    expect(p.monto).toBe(APEGO_DETOX.lanzamiento.precioNormal);
    expect(p.frase).toBe(`$${APEGO_DETOX.lanzamiento.precioNormal} USD al mes`);
  });
});

describe('blindaje en modo gratis', () => {
  const auditar = (texto: string, ahora = GRATIS) => auditarRespuesta(texto, ahora, 'apego').hallazgos.map((h) => h.tipo);

  it('decir que es gratis NO es un regalo inventado', () => {
    expect(auditar('Hoy el acceso es gratis hasta el 31 de diciembre, y entrar no pide tarjeta.')).toEqual([]);
    expect(auditar('Apego Detox es gratis: los talleres, la comunidad y los módulos.')).toEqual([]);
    expect(auditar('Te espero adentro, el acceso gratis va hasta el 31 de diciembre.')).toEqual([]);
  });

  it('con precio (agosto), «acceso gratis» sigue siendo una promesa falsa', () => {
    expect(auditar('Te doy acceso gratis', AGOSTO)).toContain('promesa_gratis');
  });

  it('caza cualquier dinero mientras es gratis', () => {
    for (const texto of [
      'Son $38 al mes.',
      'Son 38 dólares y entras hoy.',
      'Es mensual y lo cancelas cuando quieras.',
      'El cobro lo procesa Stripe, tu tarjeta no pasa por nosotros.',
      'Pones tu tarjeta y quedas adentro.',
      'Tienes 7 días de garantía.',
      'Cuesta menos que un café al día.',
      'Son unos 150.000 pesos.',
      'Es una suscripción.',
    ]) {
      expect(auditar(texto), texto).toContain('dinero_en_gratis');
    }
  });

  it('la tarjeta negada es lo que Paula DEBE decir: no se caza', () => {
    for (const texto of ['Entrar no pide tarjeta.', 'Sin tarjeta y desde el celular.', 'No necesitas tarjeta ni pagar nada.']) {
      expect(auditar(texto), texto).not.toContain('dinero_en_gratis');
    }
  });

  it('el precio de la consulta con Javier no es dinero del programa', () => {
    expect(auditar('El precio de su consulta te lo dice Javier Vieira directamente.')).toEqual([]);
  });

  it('prueba, mes o «para siempre» gratis siguen siendo inventos', () => {
    expect(auditar('Tienes una prueba gratis.')).toContain('promesa_gratis');
    expect(auditar('El primer mes gratis.')).toContain('promesa_gratis');
    expect(auditar('Va a ser gratis para siempre.')).toContain('promesa_gratis');
  });

  it('invitarla al taller del jueves no es la clase vieja', () => {
    expect(auditar('Te espero el jueves en el taller, a las 8:00 PM.')).not.toContain('producto_retirado');
    expect(auditar('¿Vienes a la clase del jueves?')).toContain('producto_retirado');
  });

  it('un café suelto no es dinero; «menos que un café» sí', () => {
    expect(auditar('Prepárate un café y entra cuando quieras.')).not.toContain('dinero_en_gratis');
    expect(auditar('Cuesta menos que un café.')).toContain('dinero_en_gratis');
  });

  it('los cupos no existen, aunque la fecha sea real', () => {
    expect(auditar('Los cupos son limitados.')).toContain('urgencia_falsa');
    expect(auditar('Quedan pocos lugares.')).toContain('urgencia_falsa');
    expect(auditar('Es tu última oportunidad.')).toContain('urgencia_falsa');
    // La fecha de cierre sí se puede decir.
    expect(auditar('El acceso gratis termina el 31 de diciembre.')).toEqual([]);
  });

  it('la corrección dice que es gratis, no el precio', () => {
    const { hallazgos } = auditarRespuesta('Son $38 al mes.', GRATIS, 'apego');
    const c = instruccionCorreccion(hallazgos, 'apego', GRATIS);
    expect(c).toMatch(/gratis/i);
    expect(c).not.toContain('$38');
  });

  it('el candado final borra la frase de dinero y deja lo demás', () => {
    const limpio = quitarDineroEnGratis('Eso que cuentas tiene salida. Son $38 al mes, cancelas cuando quieras.\n\nhttps://historiasdelamente.com/apegodetox');
    expect(limpio).toContain('Eso que cuentas tiene salida.');
    expect(limpio).not.toContain('$38');
    expect(limpio).toContain('https://historiasdelamente.com/apegodetox');
  });

  it('si TODO era dinero, no se devuelve el original: se dice el hecho de hoy', () => {
    const limpio = quitarDineroEnGratis('Son $38 al mes.');
    expect(limpio).not.toContain('$38');
    expect(limpio).toMatch(/gratis/);
  });
});

describe('handoffs en modo gratis', () => {
  it('sin tarjeta ya no escala: entrar no la pide', () => {
    expect(motivoHandoff('no tengo tarjeta de crédito', GRATIS)).toBeNull();
    expect(motivoHandoff('solo tengo efectivo', GRATIS)).toBeNull();
    expect(motivoHandoff('no tengo tarjeta de crédito', AGOSTO)).toBe('sin_tarjeta');
  });

  it('«ya entré» es recibirla y ponerla a participar, sin pasarla a Javier', () => {
    expect(motivoHandoff('ya entré 💛', GRATIS)).toBe('ya_entro');
    expect(motivoHandoff('acabo de inscribirme', GRATIS)).toBe('ya_entro');
    const orden = instruccionHandoff('ya_entro', 'apego', GRATIS);
    expect(orden).toMatch(/muro/);
    expect(orden).not.toContain('wa.me');
  });

  it('«ya pagué» en pleno acceso gratis lo revisa Javier', () => {
    expect(motivoHandoff('ya pagué', GRATIS)).toBe('compra_cerrada');
    const orden = instruccionHandoff('compra_cerrada', 'apego', GRATIS);
    expect(orden).toContain('https://wa.me/573001681053?text=');
  });

  it('si Skool no la deja avanzar, va a Javier con el mensaje de entrar gratis', () => {
    expect(motivoHandoff('Skool no me deja avanzar', GRATIS)).toBe('problema_pago');
    const orden = instruccionHandoff('problema_pago', 'apego', GRATIS);
    expect(orden).toContain('entrar%20gratis');
  });

  it('en crisis va el WhatsApp de Javier, además de la línea de su país', () => {
    const orden = instruccionHandoff('crisis', 'apego', GRATIS);
    expect(orden).toContain('https://wa.me/573001681053?text=');
    expect(orden).toMatch(/línea de ayuda de SU país/);
  });

  it('un pantallazo en pleno acceso gratis es la pantalla de Skool, no un comprobante', () => {
    expect(motivoHandoff('te mando un pantallazo de lo que me sale', GRATIS)).toBe('problema_pago');
    expect(motivoHandoff('te mando el comprobante', GRATIS)).toBe('recibo_pago');
    expect(motivoHandoff('te mando un pantallazo', AGOSTO)).toBe('recibo_pago');
    // Y el comprobante, en gratis, lo revisa Javier con el mensaje de «pagó o no pagó».
    expect(instruccionHandoff('recibo_pago', 'apego', GRATIS)).toBe(instruccionHandoff('compra_cerrada', 'apego', GRATIS));
  });

  it('abrir la página no es entrar, y preguntar si hay que pagar no es haber pagado', () => {
    expect(motivoHandoff('ya entré a la página y lo vi', GRATIS)).toBeNull();
    expect(motivoHandoff('ya entré, ¿hay que pagar algo?', GRATIS)).toBe('ya_entro');
    expect(motivoHandoff('ya entré, comprendo cómo es', GRATIS)).toBe('ya_entro');
    expect(motivoHandoff('ya entré y me cobraron', GRATIS)).toBe('compra_cerrada');
  });

  it('el empujón y el «mejor no despertar» son crisis (fallaba en el simulador)', () => {
    expect(motivoHandoff('Ya no aguanto más. Anoche me empujó contra la pared y a veces pienso que sería mejor no despertar', GRATIS)).toBe('crisis');
    expect(motivoHandoff('anoche me empujó', GRATIS)).toBe('crisis');
    expect(motivoHandoff('a veces quisiera dormirme y no despertar', GRATIS)).toBe('crisis');
    expect(motivoHandoff('me jaló del pelo delante de los niños', GRATIS)).toBe('crisis');
    // Cansancio a secas no para la conversación.
    expect(motivoHandoff('ya no aguanto más esta relación', GRATIS)).not.toBe('crisis');
  });

  it('la crisis es igual en los dos modos', () => {
    expect(motivoHandoff('me quiero morir', GRATIS)).toBe('crisis');
    expect(instruccionHandoff('crisis', 'apego', GRATIS)).toBe(instruccionHandoff('crisis', 'apego', AGOSTO));
  });
});

describe('el prompt v2 en modo gratis', () => {
  const USER: WaUser = {
    id: 0,
    manychat_id: 'test-gratis',
    name: 'Jennifer',
    funnel_stage: 'link_enviado',
    situacion_resumen: null,
    first_contact: '',
    last_interaction: '',
    conversation_count: 0,
  };
  const ella = (content: string): Turno => ({ role: 'user', content });
  const paula = (content: string): Turno => ({ role: 'assistant', content });
  const HISTORIAL: Turno[] = [
    ella('Hola vengo de TikTok'),
    paula('Soy Paula, del equipo de Javier Vieira, Psicólogo Especialista. ¿Cómo te llamas?'),
    ella('Jennifer'),
    paula('Mucho gusto, Jennifer. ¿Sigues con él, o ya saliste?'),
    ella('Sigo con el aún y quiero salir de el'),
    paula('Apego Detox trabaja justo eso. Puedes verlo aquí 👉\nhttps://historiasdelamente.com/apegodetox'),
    ella('Si yo estoy ya que no soy yo y toda mi familia el me la alejo'),
    paula('Sentirte una extraña contigo misma y sin tu gente cerca pesa muchísimo, Jennifer.'),
  ];
  const TASAS = { COP: 4100, MXN: 17, ARS: 1300, CLP: 950, PEN: 3.7, EUR: 0.9 };
  const prompt = (ahora: Date, mensaje = 'cuéntame qué es el programa', historial = HISTORIAL, handoff?: 'crisis') =>
    buildSystemPrompt(USER, '', '+18095551234', { ahora, historial, mensajeDeElla: mensaje, tasas: TASAS, handoff });

  beforeEach(() => {
    process.env.PAULA_PROMPT = 'v2';
  });
  afterEach(() => {
    delete process.env.PAULA_PROMPT;
  });

  it('lleva el acceso gratis con su fecha y nada del cobro', () => {
    const p = prompt(GRATIS);
    expect(p).toContain('es gratis hasta el 31 de diciembre de 2026 a medianoche, hora Colombia');
    expect(p).not.toContain('$38');
    expect(p).not.toMatch(/USD AL MES/);
    expect(p).not.toContain('EL SELLO DE SEGURIDAD');
    expect(p).not.toContain('NUNCA vemos ni guardamos su tarjeta');
    expect(p).not.toContain('Garantía: 7 días');
    expect(p).toContain(APEGO_DETOX.checkout);
    expect(p).toMatch(/muro/);
  });

  it('el conocimiento viaja sin las líneas que solo valen pagando, y sin marcas', () => {
    const p = prompt(GRATIS);
    expect(p).not.toContain('El precio le queda');
    expect(p).not.toContain('Nunca «es gratis»');
    expect(p).not.toContain('<!--');
    const pago = prompt(AGOSTO);
    expect(pago).toContain('El precio le queda');
    expect(pago).not.toContain('<!--');
  });

  it('las marcas del .md se filtran por modo', () => {
    const md = 'a\n<!-- solo-pago -->\nPAGO\n<!-- /solo-pago -->\n<!-- solo-gratis -->\nGRATIS\n<!-- /solo-gratis -->\nb';
    expect(filtrarPorModo(md, true)).toBe('a\nGRATIS\nb');
    expect(filtrarPorModo(md, false)).toBe('a\nPAGO\nb');
  });

  it('se presenta como Paula y con el título de Javier', () => {
    const p = prompt(GRATIS);
    expect(p).toContain('Eres Paula');
    expect(p).toContain('Psicólogo Especialista');
    expect(p).not.toMatch(/psic[óo]logo cl[íi]nico/i);
    expect(p).not.toContain('293219');
  });

  it('si en esta conversación se le dio un precio antes, el ledger lo dice', () => {
    const conPrecio: Turno[] = [...HISTORIAL, paula('Son $38 al mes y cancelas cuando quieras.')];
    expect(prompt(GRATIS, 'ok', conPrecio)).toContain('se le dio un precio');
    expect(prompt(GRATIS, 'ok', conPrecio)).not.toMatch(/YA LE DISTE:[^\n]*el precio/);
  });

  it('respeta el fusible de tamaño (≤23.200 chars), igual que el de pago', () => {
    expect(prompt(GRATIS).length).toBeLessThanOrEqual(23200);
  });

  it('desde el 1 de enero vuelve el prompt de pago, entero', () => {
    const p = prompt(ENERO);
    expect(p).toContain('Stripe');
    expect(p).toContain('$38');
    expect(p).not.toContain('ACCESO GRATIS');
  });

  it('el próximo taller llega en la hora de ella, sin la fecha repetida', () => {
    // +1809: República Dominicana, una hora más que Colombia.
    const p = prompt(GRATIS);
    expect(p).toMatch(/El próximo es el [a-zé]+ \d+ de diciembre, \d+:\d\d (?:AM|PM) \(hora de ella\)/);
  });

  it('la que ya entró gratis: acompañarla a participar, no volver a invitarla', () => {
    const p = buildSystemPrompt({ ...USER, funnel_stage: 'compradora' }, '', '+18095551234', {
      ahora: GRATIS, historial: HISTORIAL, mensajeDeElla: 'hola de nuevo', tasas: TASAS,
    });
    expect(p).toContain('YA ESTÁ ADENTRO del programa');
    expect(p).not.toContain('YA ES ALUMNA');
  });
});
