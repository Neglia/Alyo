/**
 * Minimal priority tests for the coach rule engine.
 * Run: npm test
 */
import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { getAdaptiveCoachMessage } from './coachData';
import type { CoachInput, CoachRendimiento } from '../types';

const baseRendimiento = (): CoachRendimiento => ({
  ritmo_vs_promedio: 'igual',
  record_personal: false,
  sesiones_semana: 1,
  meta_semanal: 3,
  dias_desde_ultima_sesion: 1,
  duracion_vs_plan: null,
});

function input(partial: Partial<CoachInput> & Pick<CoachInput, 'estado_animo' | 'momento'>): CoachInput {
  return {
    rendimiento: { ...baseRendimiento(), ...partial.rendimiento },
    prefs: partial.prefs,
    estado_animo: partial.estado_animo,
    momento: partial.momento,
  };
}

describe('getAdaptiveCoachMessage — prioridad de reglas', () => {
  let randomStub: () => number;

  beforeEach(() => {
    randomStub = Math.random;
    Math.random = () => 0; // always first message in each bank
  });

  afterEach(() => {
    Math.random = randomStub;
  });

  it('R1 molestias gana aunque haya récord personal', () => {
    const msg = getAdaptiveCoachMessage(
      input({
        estado_animo: 'con_molestias',
        momento: 'durante',
        rendimiento: { ...baseRendimiento(), record_personal: true, ritmo_vs_promedio: 'arriba' },
      })
    );
    assert.match(msg, /molestia|cuerpo|fren|suave|lesión|parar|cuidar/i);
    assert.doesNotMatch(msg, /Récord personal/i);
  });

  it('R2a primera sesión (sin historial) no suena a vuelta', () => {
    const msg = getAdaptiveCoachMessage(
      input({
        estado_animo: 'normal',
        momento: 'inicio',
        rendimiento: { ...baseRendimiento(), dias_desde_ultima_sesion: null },
      })
    );
    assert.match(msg, /primer|hábito|empez|salir|paso/i);
    assert.doesNotMatch(msg, /volviste|parate|parada|de vuelta/i);
  });

  it('R2 vuelta del parate en inicio tras ≥7 días', () => {
    const msg = getAdaptiveCoachMessage(
      input({
        estado_animo: 'normal',
        momento: 'inicio',
        rendimiento: { ...baseRendimiento(), dias_desde_ultima_sesion: 10 },
      })
    );
    assert.match(msg, /volviste|parada|parate|retom/i);
  });

  it('R3 récord celebra en mood positivo', () => {
    const msg = getAdaptiveCoachMessage(
      input({
        estado_animo: 'con_energia',
        momento: 'durante',
        rendimiento: { ...baseRendimiento(), record_personal: true },
      })
    );
    assert.match(msg, /Récord|marca/i);
  });

  it('R4 meta semanal completa en cierre', () => {
    const msg = getAdaptiveCoachMessage(
      input({
        estado_animo: 'feliz',
        momento: 'cierre',
        rendimiento: {
          ...baseRendimiento(),
          sesiones_semana: 3,
          meta_semanal: 3,
        },
      })
    );
    assert.match(msg, /3 de 3|plan|semana|meta|Cumpliste/i);
  });

  it('R5 sesión corta en cierre valida sin culpa', () => {
    const msg = getAdaptiveCoachMessage(
      input({
        estado_animo: 'normal',
        momento: 'cierre',
        rendimiento: { ...baseRendimiento(), duracion_vs_plan: 'corta' },
      })
    );
    assert.match(msg, /corto|Guardado|existió|poco/i);
  });

  it('lexicon caminar reemplaza correr', () => {
    const msg = getAdaptiveCoachMessage(
      input({
        estado_animo: 'con_energia',
        momento: 'durante',
        rendimiento: { ...baseRendimiento(), record_personal: true },
        prefs: { activityType: 'caminar', intensity: 'moderada', coachStyle: 'equilibrado' },
      })
    );
    assert.doesNotMatch(msg, /\bcorriste\b|\bcorrer\b|\bcorriendo\b/i);
  });

  it('base por ánimo: feliz + inicio', () => {
    const msg = getAdaptiveCoachMessage(
      input({
        estado_animo: 'feliz',
        momento: 'inicio',
      })
    );
    assert.ok(msg.length > 10);
    assert.match(msg, /lindo|vibra|Disfrut|mover/i);
  });
});
