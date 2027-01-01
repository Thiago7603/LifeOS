// src/features/goals/constants/goalConstants.js

export const GOAL_TIMEFRAME = {
  SHORT: 'short',
  MEDIUM: 'medium',
  LONG: 'long',
};

export const GOAL_TIMEFRAME_LABELS = {
  short: 'Corto plazo',
  medium: 'Mediano plazo',
  long: 'Largo plazo',
};

export const GOAL_TIMEFRAME_HINTS = {
  short: '1 – 3 meses',
  medium: '3 – 12 meses',
  long: 'Más de 1 año',
};

export const GOAL_TIMEFRAME_OPTIONS = [
  { value: 'short', label: 'Corto plazo', hint: '1–3 meses' },
  { value: 'medium', label: 'Mediano plazo', hint: '3–12 meses' },
  { value: 'long', label: 'Largo plazo', hint: '1+ año' },
];

export const GOAL_STATUS = {
  ACTIVE: 'active',
  PAUSED: 'paused',
  COMPLETED: 'completed',
  ARCHIVED: 'archived',
};

export const GOAL_STATUS_LABELS = {
  active: 'Activa',
  paused: 'Pausada',
  completed: 'Completada',
  archived: 'Archivada',
};

export const GOAL_STATUS_OPTIONS = [
  { value: 'active', label: 'Activa' },
  { value: 'paused', label: 'Pausada' },
  { value: 'completed', label: 'Completada' },
  { value: 'archived', label: 'Archivada' },
];

export const GOAL_PRIORITY_LABELS = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  urgent: 'Urgente',
};

export const GOAL_PRIORITY_OPTIONS = [
  { value: 'low', label: 'Baja' },
  { value: 'medium', label: 'Media' },
  { value: 'high', label: 'Alta' },
  { value: 'urgent', label: 'Urgente' },
];

export const LIFE_AREAS = [
  {
    value: 'professional',
    label: 'Profesional',
    shortLabel: 'Profesional',
    icon: 'briefcase-outline',
  },
  {
    value: 'education',
    label: 'Educación y aprendizaje',
    shortLabel: 'Educación',
    icon: 'school-outline',
  },
  {
    value: 'health',
    label: 'Salud y bienestar',
    shortLabel: 'Salud',
    icon: 'heart-outline',
  },
  {
    value: 'faith',
    label: 'Fe y espiritualidad',
    shortLabel: 'Fe',
    icon: 'sunny-outline',
  },
  {
    value: 'personal_growth',
    label: 'Desarrollo personal',
    shortLabel: 'Crecimiento',
    icon: 'trending-up-outline',
  },
  {
    value: 'social',
    label: 'Vida social',
    shortLabel: 'Social',
    icon: 'people-outline',
  },
  {
    value: 'finance',
    label: 'Finanzas',
    shortLabel: 'Finanzas',
    icon: 'wallet-outline',
  },
  {
    value: 'experiences',
    label: 'Experiencias personales',
    shortLabel: 'Experiencias',
    icon: 'compass-outline',
  },
];

export function getLifeAreaMeta(areaValue) {
  return (
    LIFE_AREAS.find(a => a.value === areaValue) || {
      value: 'personal_growth',
      label: 'Desarrollo personal',
      shortLabel: 'Crecimiento',
      icon: 'trending-up-outline',
    }
  );
}

export const PROGRESS_MODE_OPTIONS = [
  {
    value: 'manual',
    label: 'Avance manual',
    description: 'Registras tú el porcentaje según tu progreso real.',
  },
  {
    value: 'milestones',
    label: 'Por hitos',
    description: 'Se calcula automáticamente al completar tus hitos.',
  },
];

