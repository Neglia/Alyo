import { MoodOption, MoodType, CoachInput } from '../types';
import {
  countSessionsThisWeek,
  daysSinceLastSession,
  isPersonalRecordPace,
  loadStoredSessions,
} from './sessionStats';

export const MOOD_OPTIONS: MoodOption[] = [
  {
    type: 'energia',
    label: 'Con energía',
    iconName: 'Zap',
    description: '¡Qué manija! Metéle pata que hoy nos comemos la pista.',
    color: 'from-[#F70C5B] to-pink-500',
  },
  {
    type: 'normal',
    label: 'Normal',
    iconName: 'Smile',
    description: 'Tranqui, paso a paso. Disfrutá de mover el cuerpo.',
    color: 'from-blue-500 to-indigo-500',
  },
  {
    type: 'sin_pilas',
    label: 'Sin pilas',
    iconName: 'BatteryLow',
    description: 'Sé que cuesta sin batería, pero ya estar acá vale oro. Vamos tranqui.',
    color: 'from-amber-500 to-orange-500',
  },
  {
    type: 'ansiedad',
    label: 'Con ansiedad',
    iconName: 'Activity',
    description: 'Soltá la cabeza y pisá fuerte. Dejá que la ansiedad se vaya corriendo.',
    color: 'from-purple-500 to-violet-500',
  },
  {
    type: 'feliz',
    label: 'Feliz',
    iconName: 'Sparkles',
    description: '¡Qué linda vibra! Entrenar con alegría rinde el doble, ¡a disfrutar!',
    color: 'from-emerald-500 to-teal-500',
  },
  {
    type: 'molestias',
    label: 'Con molestias',
    iconName: 'ShieldAlert',
    description: 'Cuidarse también es entrenar. Hacemos algo suave y regenerativo, ¿dale?',
    color: 'from-rose-500 to-red-500',
  },
];

// Map App's MoodType to standard state string used in system prompt
export const MOOD_TYPE_TO_COACH_STATE: Record<MoodType, CoachInput['estado_animo']> = {
  energia: 'con_energia',
  normal: 'normal',
  sin_pilas: 'sin_pilas',
  ansiedad: 'con_ansiedad',
  feliz: 'feliz',
  molestias: 'con_molestias',
};

// Map standard state string back to MoodType
export const COACH_STATE_TO_MOOD_TYPE: Record<CoachInput['estado_animo'], MoodType> = {
  con_energia: 'energia',
  normal: 'normal',
  sin_pilas: 'sin_pilas',
  con_ansiedad: 'ansiedad',
  feliz: 'feliz',
  con_molestias: 'molestias',
};

function applyActivityLexicon(text: string, activityType: 'correr' | 'caminar' | undefined): string {
  if (!activityType || activityType === 'correr') return text;
  return text
    .replace(/corriste/gi, 'caminaste')
    .replace(/correr/gi, 'caminar')
    .replace(/corriendo/gi, 'caminando')
    .replace(/Correr/g, 'Caminar');
}

/**
 * Generates an adaptive coach encouragement message following the 8 priority rules exactly.
 * Optional prefs bias style/intensity without changing rule priority order.
 */
export function getAdaptiveCoachMessage(input: CoachInput): string {
  const { estado_animo, momento, rendimiento, prefs } = input;
  const {
    ritmo_vs_promedio,
    record_personal,
    sesiones_semana,
    meta_semanal,
    dias_desde_ultima_sesion,
    duracion_vs_plan,
  } = rendimiento;

  const coachStyle = prefs?.coachStyle ?? 'equilibrado';
  const intensity = prefs?.intensity ?? 'moderada';
  const activityType = prefs?.activityType;

  // Intensity can soften "arriba" into soft-day framing when user chose suave
  let effectiveRitmo = ritmo_vs_promedio;
  if (intensity === 'suave' && ritmo_vs_promedio === 'arriba') {
    effectiveRitmo = 'igual';
  }
  if (intensity === 'intensa' && ritmo_vs_promedio === 'igual') {
    // Intense users get mild push framing on average days during workout
    if (momento === 'durante' && coachStyle !== 'suave') {
      effectiveRitmo = 'arriba';
    }
  }

  const finish = (msg: string) => applyActivityLexicon(msg, activityType);

  // Rule 1: Cuidado (estado_animo = con_molestias)
  // Always wins over any other condition. Never push pace or records. Remind that stopping is fine.
  if (estado_animo === 'con_molestias') {
    const messages = [
      "Escuchá al cuerpo: si la molestia crece, frená. Cuidarte hoy es entrenar mañana.",
      "Ritmo suave y atención a cómo te sentís. No hay récord que valga una lesión.",
      "Saliste igual, con molestias y todo. Eso es garra, pero la garra inteligente sabe cuándo parar.",
      "Si algo pincha o crece, frená sin culpa. Hoy cuidar es el entrenamiento.",
      "Ritmo suave y oído al cuerpo. Parar a tiempo también es constancia.",
      "No hace falta demostrar nada con molestias. Movete suave o cortá cuando haga falta.",
    ];
    return finish(getRandomElement(messages));
  }

  // Rule 2a: Primera sesión (sin historial + momento = inicio)
  // Habit-start tone — never "volviste" / "parate" / "de vuelta".
  if (dias_desde_ultima_sesion === null && momento === 'inicio') {
    const messages = [
      "No hace falta una sesión perfecta. Con salir ya estás armando el hábito.",
      "Hoy es el primer paso. Alcanza con empezar, sin pedirte más.",
      "Arrancás el hábito acá. Un paso a la vez alcanza.",
      "Primera salida. El objetivo es solo estar en movimiento.",
      "Empezás acá. Salir ya suma; el resto se arma con el tiempo.",
      "Primer paso del hábito. Sin presión de historial: solo moverte.",
    ];
    return finish(getRandomElement(messages));
  }

  // Rule 2: Vuelta del parate (≥1 sesión previa, ≥7 días, momento = inicio)
  // Welcome back without guilt, celebrate the return.
  if (
    dias_desde_ultima_sesion !== null &&
    dias_desde_ultima_sesion >= 7 &&
    momento === 'inicio'
  ) {
    const messages = [
      "Volviste, y eso es lo único que importa. Las rachas se cortan, los hábitos se retoman.",
      "El parate no borra lo que construiste. Hoy lo acabás de demostrar.",
      "Qué bueno tenerte de vuelta. No hay reproches ni culpas, hoy el objetivo es solo dar el primer paso.",
      "Qué bueno que volviste. Hoy alcanza con dar el primer paso.",
      "El hábito se retoma así: saliendo otra vez, sin pasar factura.",
      "Volviste. Eso ya cuenta; el resto lo vamos armando de a poco.",
    ];
    return finish(getRandomElement(messages));
  }

  // Rule 3: Récord (record_personal = true)
  // Celebrate and connect with progress. If state is anxious/low battery, handle softly/safely.
  const isAnxiousOrLow = (estado_animo === 'con_ansiedad' || estado_animo === 'sin_pilas');
  if (record_personal) {
    if (estado_animo === 'con_ansiedad') {
      const messages = [
        "Metiste un gran ritmo hoy, pero acordate de respirar hondo. Disfrutá el movimiento sin presiones.",
        "Venís muy bien, pero que la marca no te abrume. Seguí a tu propio tiempo, sin apuro.",
        "Buen ritmo hoy. Respirá y disfrutalo sin exigirte más.",
        "La marca está, pero el cuerpo manda: seguí a tu tiempo.",
      ];
      return finish(getRandomElement(messages));
    }
    if (estado_animo === 'sin_pilas') {
      const messages = [
        "Increíble cómo rindió el cuerpo hoy incluso sin pilas. Un paso a la vez, valorá el esfuerzo.",
        "Sin pilas y igual apareció una marca. Valorá el esfuerzo, sin pedir más.",
        "El cuerpo rindió hoy. Un paso a la vez alcanza.",
      ];
      return finish(getRandomElement(messages));
    }
    // Else celebrate fully — directo style is more assertive
    const messages = coachStyle === 'directo'
      ? [
          "Récord personal. Ese límite era tuyo y lo corriste vos. Así se construye.",
          "Nueva mejor marca. Hoy no fue suerte: fue constancia hecha ritmo.",
          "Mejor marca. Sostené lo que el cuerpo aguante, sin forzar de más.",
        ]
      : [
          "Récord personal. Ese límite que acabás de pasar era tuyo, y lo corriste vos.",
          "Nueva mejor marca. Y pensar que hace unas semanas la meta era solo salir.",
          "Nueva marca personal. La constancia se ve en el reloj.",
          "Récord tuyo. Lo construiste salida tras salida.",
        ];
    return finish(getRandomElement(messages));
  }

  // Rule 4: Racha completa (sesiones_semana >= meta_semanal and momento = cierre)
  // Celebrate complete week and reinforce identity.
  if (sesiones_semana >= meta_semanal && momento === 'cierre') {
    const messages = [
      `Sesión ${sesiones_semana} de ${meta_semanal}. Cumpliste el plan completo: esto es exactamente lo que viniste a buscar.`,
      `${sesiones_semana} de ${meta_semanal}. Ya no sos alguien intentando entrenar, sos alguien que entrena.`,
      "Semana redonda. Sólido y constante, estás armando el hábito de verdad.",
      "Plan de la semana cerrado. Así se ve alguien que entrena de verdad.",
      "Cumpliste la meta. El hábito ya no es promesa: es práctica.",
      "Semana cumplida. Constancia hecha sesiones, sin épica de más.",
    ];
    return finish(getRandomElement(messages));
  }

  // Rule 5: Sesión corta (duracion_vs_plan = corta and momento = cierre)
  // Validate that short is better than nothing, without condescension.
  if (duracion_vs_plan === 'corta' && momento === 'cierre') {
    const messages = [
      "Fue más corto de lo que querías, pero existió. Cero se abandona, poco se construye.",
      "Guardado igual. Un rato hoy vale más que la hora que no hiciste la semana pasada.",
      "Corto pero real. La constancia se alimenta de estos días donde igual saliste.",
      "Corto y real. Hoy igual sumaste al hábito.",
      "No llegó al plan, pero existió. Eso también construye.",
      "Guardado. Poco de verdad le gana a nada perfecto.",
    ];
    return finish(getRandomElement(messages));
  }

  // Rule 6: Empuje (ritmo_vs_promedio = arriba and positive/normal mood)
  // Invite to sustain or search for mark. Skip for coachStyle suave.
  const isPositiveMood = (estado_animo === 'con_energia' || estado_animo === 'feliz' || estado_animo === 'normal');
  const allowPush = coachStyle !== 'suave';
  if (allowPush && effectiveRitmo === 'arriba' && isPositiveMood && !isAnxiousOrLow) {
    const messages = coachStyle === 'directo'
      ? [
          "Venís arriba del promedio. Sostenelo: hoy podés buscar la marca.",
          "Se nota el envión. No aflojes el ritmo si el cuerpo aguanta.",
          "Arriba del promedio. Si aguanta, buscá un poco más.",
          "Buen ritmo. No lo aflojes si te sentís firme.",
        ]
      : [
          "Se nota que hoy viniste con todo. Aprovechá ese envión, el ritmo lo marcás vos.",
          "Vas volando. Si te da el cuerpo, este es el día para buscar tu mejor marca.",
          "Venís más rápido que tu promedio. Sostenelo un poco más y hoy rompés récord.",
          "Venís con buen envión. Si el cuerpo acompaña, sostenelo un rato más.",
          "Ritmo arriba del tuyo. Aprovechá el día sin apurarte de más.",
        ];
    return finish(getRandomElement(messages));
  }

  // Rule 7: Día suave (ritmo_vs_promedio = abajo and not con_molestias)
  // Normalize slow pace. Suave style / suave intensity lean here more often.
  if (effectiveRitmo === 'abajo' || (coachStyle === 'suave' && ritmo_vs_promedio === 'arriba')) {
    const messages = [
      "Bajá el ritmo todo lo que necesites. Caminar despacio también suma kilómetros.",
      "No te compares con tu mejor día. Compárate con quedarte en el sillón: ya ganaste.",
      "Un ritmo más tranquilo también es parte del camino. Lo importante es que seguís en movimiento.",
      "Día más lento y está bien. Seguir en movimiento ya suma.",
      "Aflojá sin culpa. Hoy el objetivo es estar afuera, no volar.",
      "Ritmo tranquilo también entrena. Bancá el día como venga.",
    ];
    return finish(getRandomElement(messages));
  }

  // Rule 8: Base por ánimo
  const baseMessages: Record<CoachInput['estado_animo'], Record<CoachInput['momento'], string[]>> = {
    con_energia: {
      inicio: [
        "Qué lindo arrancar con esta fuerza. Aprovechá todo el envión de hoy.",
        "Se nota que hoy viniste con todo. El ritmo de hoy lo marcás vos.",
        "Hoy hay envión. Usalo a tu ritmo.",
        "Arrancás con fuerza. Que dure el gusto de moverte.",
      ],
      durante: [
        "Sostené esa marcha firme. Tenés una energía bárbara y se nota en cada pisada.",
        "Aprovechá ese envión para mover las piernas. Sólido y con ganas.",
        "Esa energía se nota. Sostené la marcha sin apuro.",
        "Vas con garra. El ritmo lo marcás vos.",
      ],
      cierre: [
        "Terminaste con una fuerza tremenda. Qué gran sesión metiste hoy.",
        "Entrenamiento guardado. Otro día que le ganaste a la excusa y con energía de sobra.",
        "Cerraste con fuerza. Sesión redonda.",
        "Guardado. Otro día con envión de verdad.",
      ],
    },
    normal: {
      inicio: [
        "Un día para entrenar. Paso a paso, buscando la constancia.",
        "Acá estamos. No hace falta que sea perfecto, solo hace falta arrancar.",
        "Alcanza con empezar. El resto se arma con el tiempo.",
        "Paso a paso, sin épica. Hoy el objetivo es salir.",
      ],
      durante: [
        "Un día más que cumplís. Así se construye el hábito: sin épica, con constancia.",
        "Un pasito atrás del otro. Disfrutá el paisaje, venís bárbaro.",
        "Constancia quieta. Venís cumpliendo el día.",
        "Sin drama: un paso y después el otro.",
      ],
      cierre: [
        "No hace falta que sea el mejor entrenamiento de tu vida, hace falta que exista. Y acá estás.",
        "Sesión completa. Así se ve alguien que eligió salir.",
        "Sesión hecha. Así se arma el hábito.",
        "Existió y se guardó. Eso alcanza.",
      ],
    },
    sin_pilas: {
      inicio: [
        "Saliste sin ganas y eso vale un montón. Hoy vamos bien tranqui, sin presiones.",
        "Cuesta un montón arrancar sin batería, lo sé. Pero ya estar acá vale oro.",
        "Sin pilas y saliste. Hoy vamos suave.",
        "Sin pilas y igual saliste. Ya estar acá vale.",
      ],
      durante: [
        "Cuesta arrancar sin batería, lo sé. Pero cada paso que das vale doble hoy.",
        "Bajá el ritmo todo lo que necesites. Caminar despacio también suma kilómetros.",
        "Sin exigir. Cada paso cuenta doble hoy.",
        "Sin apuro. Hoy sostener es ganar.",
      ],
      cierre: [
        "Terminaste un entrenamiento que casi no empieza. De estos días se acuerda uno después.",
        "Con el día pesado que traías, esto vale doble. Descansá tranquilo.",
        "Terminaste con el día pesado. Orgullo sano.",
        "Lo difícil era salir. Lo hiciste.",
      ],
    },
    con_ansiedad: {
      inicio: [
        "Dejá las corridas del día afuera. Ahora es tu momento para respirar y mover el cuerpo.",
        "No tenés que resolver nada ahora. Solo seguí moviéndote, el resto se acomoda.",
        "Solo movimiento y aire. El resto espera.",
        "Ahora es cuerpo y pasos, nada más.",
      ],
      durante: [
        "Respirá al ritmo de tus pasos. Un pie, después el otro. Lo demás puede esperar.",
        "Cada minuto que caminás, la cabeza afloja un poco. Dale tiempo.",
        "Un pie, después el otro. La cabeza afloja.",
        "Anclate en la pisada. No hace falta resolver.",
      ],
      cierre: [
        "Con el día pesado que traías, esto vale doble. Ahora a descansar y bajar un cambio.",
        "Mente más liviana y pecho libre. Orgullo total por haber salido hoy.",
        "Saliste igual. Ahora bajá un cambio.",
        "Movimiento hecho. Dejá que baje la carga.",
      ],
    },
    feliz: {
      inicio: [
        "Qué lindo arrancar así. A disfrutar del movimiento y de la buena vibra.",
        "Qué lindo arrancar así. Guardate esta sensación para los días que cueste más.",
        "Buena vibra para arrancar. Disfrutala.",
        "Qué lindo día para moverte.",
      ],
      durante: [
        "Se te nota el buen día en el ritmo. Disfrutalo, que para eso también se entrena.",
        "Qué lindo verte meterle pata con esa buena energía. Se re contagia.",
        "Se te nota el buen humor en el ritmo.",
        "Disfrutá este tramo: también es entrenar.",
      ],
      cierre: [
        "Qué hermoso entrenamiento. Guardate esta sensación de alegría para cuando cueste más.",
        "Sesión completa. Disfrutaste a pleno cada paso.",
        "Sesión con alegría. Guardate esa sensación.",
        "Cerraste con alegría. Eso también es hábito.",
      ],
    },
    con_molestias: {
      inicio: [
        "Paso muy suave, escuchando cada señal. Si duele, paramos sin dudar.",
        "Suave y con atención. Si duele, paramos.",
        "Paso corto. El cuerpo manda hoy.",
      ],
      durante: [
        "Sin forzar. Si sentís alguna molestia o pinchazo, bajá el ritmo de inmediato.",
        "Ritmo suave y atención a cómo te sentís. No hay récord que valga una lesión.",
        "Sin forzar. Cualquier señal rara, bajá.",
        "Cuidado primero. Frenar está permitido.",
      ],
      cierre: [
        "Muy inteligente. Escuchaste al cuerpo y terminaste con cuidado. A descansar.",
        "Cuidarte hoy es entrenar mañana. Descansá bien y recuperate.",
        "Terminaste cuidándote. Buena decisión.",
        "Escuchaste al cuerpo. Ahora a recuperar.",
      ],
    },
  };

  const pool = baseMessages[estado_animo][momento];
  return finish(getRandomElement(pool));
}

function getRandomElement<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export interface CoachSummaryPrefs {
  weeklyGoal: number;
  plannedDurationMin: number;
  activityType: 'correr' | 'caminar';
  intensity: 'suave' | 'moderada' | 'intensa';
  coachStyle: 'suave' | 'equilibrado' | 'directo';
}

/**
 * Standard summary generator used at completion screen.
 * Resolves the 8-priority coach logic internally.
 */
export function generateCoachSummary(
  mood: MoodType,
  durationMinutes: number,
  distanceKm: number,
  summaryPrefs?: CoachSummaryPrefs,
  averagePaceMinKm?: string
): string {
  const animo = MOOD_TYPE_TO_COACH_STATE[mood] || 'normal';
  const planned = summaryPrefs?.plannedDurationMin ?? 20;
  const duracion_vs_plan = durationMinutes < planned * 0.5 ? 'corta' : 'completa';

  const sessions = loadStoredSessions();
  const sesiones_semana = countSessionsThisWeek(sessions) + 1; // include current
  const dias_desde_ultima_sesion = daysSinceLastSession(sessions);
  const pace = averagePaceMinKm || '5:45';
  const record_personal = isPersonalRecordPace(pace, sessions);

  const coachInput: CoachInput = {
    estado_animo: animo,
    momento: 'cierre',
    rendimiento: {
      ritmo_vs_promedio: mood === 'energia' ? 'arriba' : 'igual',
      record_personal,
      sesiones_semana,
      meta_semanal: summaryPrefs?.weeklyGoal ?? 3,
      dias_desde_ultima_sesion,
      duracion_vs_plan,
    },
    prefs: summaryPrefs
      ? {
          activityType: summaryPrefs.activityType,
          intensity: summaryPrefs.intensity,
          coachStyle: summaryPrefs.coachStyle,
        }
      : undefined,
  };

  void distanceKm;

  return getAdaptiveCoachMessage(coachInput);
}
