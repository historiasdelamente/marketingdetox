/**
 * BANCO DE PRUEBAS DE PAULA — conversación real contra el modelo real.
 *
 * NO es un test: es un simulador para hablar con Paula antes de desplegarla.
 * Corre el pipeline COMPLETO de `processPaulaMessage` (prompt → gpt-4.1-mini →
 * blindaje → reintento → formato → globos) con la única diferencia de que el
 * estado vive en un JSON local en vez de Supabase. Así se puede probar sin
 * tocar producción y sin ensuciar la base con conversaciones falsas.
 *
 * Uso:
 *   $env:MSG="hola"; npx vitest run __tests__/_chat-manual.test.ts
 *   $env:RESET="1"   → empieza una conversación nueva
 *   $env:PAIS="+52…" → simula que escribe desde otro país
 *   $env:AHORA="2027-01-05T10:00:00-05:00" → simula otra fecha (p. ej. ya sin acceso gratis)
 *   $env:CHAT_ESTADO y $env:CHAT_SALIDA → otros archivos, para llevar varias conversaciones a la vez
 *
 * Lee la conversación de `chat-estado.json` y escribe lo que ella vería en
 * `chat-salida.txt`, con el uso de tokens y del caché de cada llamada.
 */
import fs from 'fs';
import path from 'path';
import { describe, it } from 'vitest';

import {
  asegurarLinkTrasLaLista,
  auditarRespuesta,
  dejarSoloJavier,
  instruccionCorreccion,
  motivoHandoff,
  quitarGarantiaNoPedida,
  quitarLinkRepetido,
  quitarPreguntaDeFreno,
  quitarVentaEnCrisis,
  quitarDineroEnGratis,
} from '@/lib/whatsapp/blindaje';
import { analizarConversacion, pideElLink, preguntaPorGarantia, preguntaQueIncluye, tandaDeVinetas, type Turno } from '@/lib/whatsapp/guion';
import { haySenalDeDuda, leerIntencion } from '@/lib/whatsapp/intencion';
import { escalonDe } from '@/lib/whatsapp/escalera';
import { aplicarFormato } from '@/lib/whatsapp/formato';
import { normalizarNegritas, partirEnGlobos } from '@/lib/whatsapp/manychat';
import { tasas } from '@/lib/whatsapp/moneda';
import { paisDeElla } from '@/lib/whatsapp/paises';
import { accesoGratis, cifrasLocalesValidas, diasTallerPara, precioApego } from '@/lib/whatsapp/programa';
import { extraerDatosParaPrueba } from '@/lib/whatsapp/paula';
import * as paulaMod from '@/lib/whatsapp/paula';
import { buildSystemPrompt, callOpenRouter, type WaUser } from '@/lib/whatsapp/paula';

// --- .env.local a mano: vitest no lo carga como sí hace Next ---
// Envuelto en un try porque `vitest.config.ts` incluye TODOS los archivos de
// __tests__: sin esto, una máquina sin .env.local (CI) reventaría al importar
// este archivo aunque su único test esté saltado.
try {
  for (const linea of fs.readFileSync('.env.local', 'utf-8').split('\n')) {
    const m = linea.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, '');
  }
} catch {
  // sin .env.local no hay conversación posible; el test se salta igualmente
}

const ESTADO = process.env.CHAT_ESTADO || path.join(process.cwd(), 'chat-estado.json');
const SALIDA = process.env.CHAT_SALIDA || path.join(process.cwd(), 'chat-salida.txt');

/** Una línea con lo que costó la última llamada y cuánto salió del caché. */
function uso(etiqueta: string): string {
  const u = paulaMod.ultimoUsoOpenRouter;
  if (!u) return `📈 ${etiqueta}: sin datos de uso`;
  return `📈 ${etiqueta}: ${u.modelo} · prompt ${u.prompt ?? '?'} tk (caché leído ${u.cacheLeido ?? 0}, escrito ${u.cacheEscrito ?? 0}) · respuesta ${u.respuesta ?? '?'} tk · US$${u.costo ?? '?'} · fin=${u.fin ?? '?'}`;
}

type Estado = {
  historial: Array<{ role: 'user' | 'assistant'; content: string }>;
  usuaria: WaUser;
};

const nuevo = (): Estado => ({
  historial: [],
  usuaria: {
    id: 1,
    manychat_id: 'prueba-javier-001',
    name: null,
    funnel_stage: 'new_lead',
    situacion_resumen: null,
    first_contact: '',
    last_interaction: '',
    conversation_count: 0,
    pais: null,
  },
});

function cargar(): Estado {
  if (process.env.RESET === '1' || !fs.existsSync(ESTADO)) return nuevo();
  return JSON.parse(fs.readFileSync(ESTADO, 'utf-8')) as Estado;
}

/** Las marcas ocultas que emite el modelo y que ella nunca ve. */
const sinMarcas = (t: string) =>
  (t || '').replace(/\[\[\s*(COMPRA|NO_MOLESTAR|LEAD:[^\]]*)\s*\]\]/gi, '').replace(/\n{3,}/g, '\n\n').trim();

describe('conversación manual con Paula', () => {
  // Solo corre cuando se le pasa un mensaje a mano. En la suite normal se
  // salta: gasta tokens de verdad y depende de la red.
  it.skipIf(!process.env.MSG)('responde como en producción', async () => {
    const mensaje = process.env.MSG as string;

    const estado = cargar();
    const paisPrevio = estado.usuaria.pais;
    const telefono = process.env.PAIS || '+573001112233';
    const ahora = process.env.AHORA ? new Date(process.env.AHORA) : new Date();
    const gratis = accesoGratis(ahora);
    const out: string[] = [];
    out.push(`🤖 MODELO: ${process.env.PAULA_MODEL || 'anthropic/claude-haiku-5.5 (por defecto)'} · ${gratis ? 'ACCESO GRATIS' : 'modo de pago'} · prompt ${process.env.PAULA_PROMPT === 'v2' ? 'v2' : 'v1'}`);

    const handoff = motivoHandoff(mensaje, ahora);
    const escalon = escalonDe();
    const esPrimerTurno = !estado.historial.some((m) => m.role === 'assistant');
    const tabla = await tasas();

    // MEMORIA — igual que en producción. Sin esto el simulador mentía: no sacaba
    // el país que ella dice por texto ni el resumen de su situación, así que
    // probaba un bot más tonto del que corre de verdad.
    const datos = await extraerDatosParaPrueba(estado.historial, mensaje, {
      nombre: estado.usuaria.name,
      pais: estado.usuaria.pais,
      resumen: estado.usuaria.situacion_resumen,
    });
    if (datos) {
      if (!estado.usuaria.name && datos.nombre) estado.usuaria.name = datos.nombre;
      if (datos.pais) estado.usuaria.pais = datos.pais;
      if (datos.resumen) estado.usuaria.situacion_resumen = datos.resumen;
    }
    // El país que ella no dijo, lo dice su número — igual que en producción.
    // Este simulador copia a mano lo que hace `processPaulaMessage`, así que
    // cada vez que allí se toca la memoria hay que tocarla aquí o el simulador
    // vuelve a mentir. Sin esta línea mostraba "país=—" para una mujer con
    // número colombiano.
    estado.usuaria.pais = paisDeElla(estado.usuaria.pais, telefono);
    if (datos) {
      out.push(`🧠 MEMORIA: nombre=${estado.usuaria.name ?? '—'} · país=${estado.usuaria.pais ?? '—'}`);
      if (estado.usuaria.situacion_resumen) out.push(`   resumen: ${estado.usuaria.situacion_resumen}\n`);
    }

    const systemPrompt = buildSystemPrompt(estado.usuaria, 'tiktok', telefono, {
      ahora,
      handoff: handoff ?? undefined,
      escalon,
      esPrimerTurno,
      tasas: tabla,
      historial: estado.historial,
      mensajeDeElla: mensaje,
    });

    const mensajes = [...estado.historial, { role: 'user', content: mensaje }];
    let respuesta = await callOpenRouter(systemPrompt, mensajes);
    out.push(uso('1ª llamada'));

    // La negativa o el vacío, igual que processPaulaMessage.
    {
      const { MARCA_NEGATIVA } = await import('@/lib/whatsapp/modelo');
      const { respuestaSinModelo } = await import('@/lib/whatsapp/paula');
      if (respuesta === MARCA_NEGATIVA || respuesta.trim() === '') {
        out.push(`🚫 EL MODELO ${respuesta === MARCA_NEGATIVA ? 'SE NEGÓ' : 'NO DEVOLVIÓ NADA'} → mensaje fijo con el WhatsApp de Javier`);
        respuesta = respuestaSinModelo(handoff === 'crisis');
      }
    }

    // [SILENCIO] (solo v2) — el mismo tratamiento que processPaulaMessage: el
    // código verifica la doble condición antes de conceder el no-envío.
    if (process.env.PAULA_PROMPT === 'v2' && respuesta.trim() === '[SILENCIO]') {
      const { puedeCallar } = await import('@/lib/whatsapp/prompt-v2');
      if (puedeCallar(estado.historial as Turno[], mensaje)) {
        out.push(`👩 ELLA: ${mensaje}\n`);
        out.push('🤫 PAULA: [no envía nada — silencio concedido por código]');
        estado.historial.push({ role: 'user', content: mensaje });
        fs.writeFileSync(ESTADO, JSON.stringify(estado, null, 2));
        fs.writeFileSync(SALIDA, out.join('\n'));
        console.log(out.join('\n'));
        return;
      }
      respuesta = 'Aquí estoy 💛';
    }

    // Blindaje + reintento, igual que en producción. Los días del taller van en
    // la zona de ELLA: sin esto el simulador audita con las reglas de Colombia y
    // marca como error el día que es correcto para una mujer de Madrid.
    // ⚠️ ESTO TIENE QUE SER EL MISMO CÁLCULO QUE PRODUCCIÓN, no uno parecido.
    // Estaba en `preguntaQueIncluye(mensaje)`, que era lo que había antes de las
    // dos tandas: con eso el simulador borraba las viñetas de la SEGUNDA tanda y
    // habría enseñado un mensaje que en producción no sale así. Un simulador que
    // no corre el mismo pipeline no sirve para nada.
    const ultimaDePaula = [...estado.historial].reverse().find((m) => m.role === 'assistant')?.content ?? '';
    const queHizoElla = leerIntencion(mensaje, ultimaDePaula);
    const tanda = tandaDeVinetas(estado.historial as Turno[], mensaje, queHizoElla);
    const explicandoElPrograma = tanda > 0;
    out.push(`🔎 LECTURA: ella esta -> ${queHizoElla}${tanda ? ` (le toca la tanda ${tanda} de vinetas)` : ''}
`);

    const diasTaller = diasTallerPara(ahora, telefono, estado.usuaria.pais);
    const cifras = gratis ? [] : cifrasLocalesValidas(precioApego(ahora).monto, tabla);
    let auditoria = auditarRespuesta(sinMarcas(respuesta), ahora, escalon, diasTaller, cifras, estado.usuaria.name, explicandoElPrograma);
    if (auditoria.hallazgos.length > 0) {
      out.push(`⚠️  BLINDAJE: ${auditoria.hallazgos.map((h) => `${h.tipo} («${h.detalle}»)`).join(', ')}`);
      out.push('   → se le pidió reescribir\n');
      const reintento = await callOpenRouter(systemPrompt, [
        ...mensajes,
        { role: 'assistant', content: respuesta },
        { role: 'user', content: instruccionCorreccion(auditoria.hallazgos, escalon, ahora, diasTaller, cifras) },
      ]);
      out.push(uso('reintento'));
      const segunda = auditarRespuesta(sinMarcas(reintento), ahora, escalon, diasTaller, cifras, estado.usuaria.name, explicandoElPrograma);
      if (reintento !== '[NEGATIVA_DEL_MODELO]' && segunda.texto && segunda.hallazgos.length <= auditoria.hallazgos.length) {
        respuesta = reintento;
        auditoria = segunda;
      }
      if (auditoria.hallazgos.length > 0) {
        out.push(`⚠️  TRAS EL REINTENTO QUEDA: ${auditoria.hallazgos.map((h) => h.tipo).join(', ')}\n`);
      }
    }

    // Igual que produccion: se mide sobre el historial ANTERIOR a este turno.
    const venta = analizarConversacion(estado.historial as Turno[]);

    let final = aplicarFormato(normalizarNegritas(auditoria.texto, 'whatsapp'), explicandoElPrograma);
    // Mismo candado y mismo orden que produccion: si se quedo en la ultima
    // vineta y no mando link, se le pone la pagina detras.
    if (explicandoElPrograma && handoff === null) final = asegurarLinkTrasLaLista(final);
    // EL LINK REPETIDO. Faltaba aquí, y el simulador enseñaba un link que
    // producción sí borra — o sea que mentía a favor del bot. Es el mismo
    // candado y en el mismo orden que `paula.ts`: si ya lo tiene y no lo está
    // pidiendo, fuera.
    // Un «Dale» tambien es pedir el link — si no, se le borra y llega vacio.
    // Y la presentacion (tanda o «cuéntame») tambien: mismo calculo que paula.ts.
    const loEstaPidiendo =
      pideElLink(mensaje) || queHizoElla === 'acepta' || explicandoElPrograma || preguntaQueIncluye(mensaje);
    if (venta.tieneLink && !loEstaPidiendo && handoff === null) {
      final = aplicarFormato(quitarLinkRepetido(final), explicandoElPrograma);
    }
    // La pregunta del freno no existe — SIEMPRE, sin condiciones (2026-08-09),
    // mismo candado que produccion.
    final = aplicarFormato(quitarPreguntaDeFreno(final), explicandoElPrograma);
    // LA GARANTÍA. Mismo candado y mismo orden que producción: si ELLA no la
    // preguntó, fuera. Sin esto el simulador enseñaría una garantía que
    // producción sí borra — o sea, mentiría a favor del bot, que es justo de lo
    // que avisa la cabecera de este archivo.
    if (!preguntaPorGarantia(mensaje)) final = quitarGarantiaNoPedida(final);
    // Sin dinero mientras es gratis — mismo candado y mismo orden que producción.
    if (gratis) final = aplicarFormato(quitarDineroEnGratis(final), explicandoElPrograma);

    if (handoff === 'pregunta_clase') final = aplicarFormato(dejarSoloJavier(final), explicandoElPrograma);
    if (handoff === 'crisis') final = quitarVentaEnCrisis(final);

    if (handoff) out.push(`🔀 HANDOFF detectado: ${handoff}\n`);

    out.push(`👩 ELLA: ${mensaje}\n`);
    partirEnGlobos(final).forEach((g, i) => out.push(`💛 PAULA [globo ${i + 1}]: ${g}`));

    estado.historial.push({ role: 'user', content: mensaje }, { role: 'assistant', content: final });
    fs.writeFileSync(ESTADO, JSON.stringify(estado, null, 2));
    fs.writeFileSync(SALIDA, out.join('\n'));
  }, 60_000);
});
