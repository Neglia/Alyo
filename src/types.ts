export type MoodType = 'energia' | 'normal' | 'sin_pilas' | 'ansiedad' | 'feliz' | 'molestias';

export type ActivityType = 'correr' | 'caminar';
export type WeeklyGoal = 2 | 3 | 4 | 5;
export type PlannedDurationMin = 15 | 20 | 30 | 45;
export type IntensityLevel = 'suave' | 'moderada' | 'intensa';
export type CoachStyle = 'suave' | 'equilibrado' | 'directo';

export interface UserPreferences {
  userName: string;
  activityType: ActivityType;
  weeklyGoal: WeeklyGoal;
  plannedDurationMin: PlannedDurationMin;
  intensity: IntensityLevel;
  coachStyle: CoachStyle;
  voiceEnabled: boolean;
  alertsEnabled: boolean;
  coachInterval: number;
  /** When true, workout always uses simulated metrics (class demo / projector). */
  forceDemoMetrics: boolean;
}

export interface MoodOption {
  type: MoodType;
  label: string;
  iconName: string;
  description: string; // Brief Rioplatense feedback when hovered/selected
  color: string;
}

export interface CoachRendimiento {
  ritmo_vs_promedio: 'arriba' | 'igual' | 'abajo' | null;
  record_personal: boolean;
  sesiones_semana: number;
  meta_semanal: number;
  /** Days since last saved session; `null` = no history (first session). */
  dias_desde_ultima_sesion: number | null;
  duracion_vs_plan: 'completa' | 'corta' | null;
}

export interface CoachInput {
  estado_animo: 'con_energia' | 'normal' | 'sin_pilas' | 'con_ansiedad' | 'feliz' | 'con_molestias';
  momento: 'inicio' | 'durante' | 'cierre';
  rendimiento: CoachRendimiento;
  /** Optional preference context for message bias (style, intensity, activity). */
  prefs?: {
    activityType: ActivityType;
    intensity: IntensityLevel;
    coachStyle: CoachStyle;
  };
}

export interface CoachMessage {
  text: string;
  intensity: 'baja' | 'media' | 'alta';
  context?: string;
}

export interface WorkoutSession {
  id: string;
  date: string;
  /** ISO timestamp for week/streak math (optional for legacy sessions). */
  completedAt?: string;
  moodBefore: MoodType;
  durationSeconds: number;
  distanceKm: number;
  averagePaceMinKm: string;
  coachSummary: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  date: string;
  read: boolean;
  type: 'achievement' | 'tip' | 'reminder' | 'system';
}

