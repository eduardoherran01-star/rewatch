'use strict';

// Internal contract for ReWatch AI summaries. No model/API credentials here.
// The result is only labeled a "video summary" when backed by an authorized transcript.
const SOURCES = new Set(['user_transcript', 'authorized_captions', 'user_notes', 'description']);
const MAX_SOURCE_LENGTH = 80000;
const MAX_ACTIONS = 8;
const MAX_BULLETS = 6;

function normalizeSource(input) {
  if (!input || typeof input !== 'object') throw new TypeError('Fuente inválida');
  const sourceType = input.sourceType;
  if (!SOURCES.has(sourceType)) throw new Error('Tipo de fuente no autorizado');
  const sourceText = String(input.sourceText || '').trim();
  if (sourceText.length < 80) throw new Error('Texto insuficiente para elaborar un resumen confiable');
  if (sourceText.length > MAX_SOURCE_LENGTH) throw new Error('La fuente supera el límite permitido');
  if (input.consent !== true) throw new Error('Se requiere consentimiento para enviar texto a la IA');
  const url = String(input.url || '').trim();
  if (url) {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol) || !parsed.hostname || parsed.username || parsed.password) {
      throw new Error('Enlace inválido');
    }
  }
  return {
    sourceType,
    sourceText,
    url: url || null,
    videoGrounded: sourceType === 'authorized_captions' || sourceType === 'user_transcript'
  };
}

function validateSummary(result, source) {
  if (!result || typeof result !== 'object') throw new Error('Respuesta IA inválida');
  if (!source || typeof source !== 'object') throw new Error('Fuente inválida');
  if (result.sourceType !== source.sourceType) throw new Error('El resumen no coincide con el origen');
  if (result.videoGrounded !== source.videoGrounded) throw new Error('El resumen declara más evidencia de la disponible');
  const mainIdea = String(result.mainIdea || '').trim();
  if (!mainIdea || mainIdea.length > 800) throw new Error('Idea principal inválida');
  const bullets = result.bullets;
  const actions = result.actions || [];
  if (!Array.isArray(bullets) || bullets.length < 1 || bullets.length > MAX_BULLETS ||
    !bullets.every(s => typeof s === 'string' && s.trim().length >= 5 && s.length <= 800)) {
    throw new Error('Puntos clave inválidos');
  }
  if (!Array.isArray(actions) || actions.length > MAX_ACTIONS ||
    !actions.every(s => typeof s === 'string' && s.trim().length >= 5 && s.length <= 800)) {
    throw new Error('Acciones inválidas');
  }
  if (result.timestamps && (!source.videoGrounded ||
    !Array.isArray(result.timestamps) ||
    result.timestamps.some(t => !Number.isFinite(t.seconds) || t.seconds < 0 || typeof t.label !== 'string'))) {
    throw new Error('No inventar marcas de tiempo sin transcripción verificada');
  }
  return {
    sourceType: result.sourceType,
    videoGrounded: result.videoGrounded,
    label: source.videoGrounded ? 'Resumen basado en transcripción' :
      source.sourceType === 'description' ? 'Resumen de la descripción' : 'Resumen de notas proporcionadas',
    mainIdea, bullets: bullets.map(s => s.trim()), actions: actions.map(s => s.trim()),
    timestamps: result.timestamps || []
  };
}

module.exports = { normalizeSource, validateSummary, MAX_SOURCE_LENGTH };
