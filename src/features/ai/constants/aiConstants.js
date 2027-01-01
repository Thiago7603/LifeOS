// src/features/ai/constants/aiConstants.js

export const AI_QUICK_ACTIONS = [
  {
    id: 'organize_week',
    label: 'Ayúdame a organizar mi semana.',
    icon: 'calendar-outline',
  },
  {
    id: 'review_goals',
    label: 'Revisemos mis metas.',
    icon: 'flag-outline',
  },
  {
    id: 'reflect',
    label: 'Quiero reflexionar sobre algo.',
    icon: 'journal-outline',
  },
  {
    id: 'losing_consistency',
    label: 'Estoy perdiendo la constancia.',
    icon: 'trending-down-outline',
  },
  {
    id: 'identify_mistakes',
    label: 'Ayúdame a identificar qué estoy haciendo mal.',
    icon: 'search-outline',
  },
];

export const AI_MEMORY_CATEGORIES = [
  { value: 'reflection', label: 'Reflexión', icon: 'bulb-outline' },
  { value: 'difficulty', label: 'Dificultad', icon: 'warning-outline' },
  { value: 'decision', label: 'Decisión', icon: 'git-branch-outline' },
  { value: 'progress', label: 'Avance', icon: 'trending-up-outline' },
  { value: 'preference', label: 'Preferencia', icon: 'options-outline' },
  { value: 'note', label: 'Nota', icon: 'document-text-outline' },
];

export const MOOD_OPTIONS = [
  { value: 'focused', label: 'Enfocado', icon: 'locate-outline' },
  { value: 'grateful', label: 'Agradecido', icon: 'heart-outline' },
  { value: 'challenged', label: 'Retado', icon: 'flame-outline' },
  { value: 'peaceful', label: 'En paz', icon: 'leaf-outline' },
  { value: 'tired', label: 'Cansado', icon: 'cloudy-night-outline' },
];

export const DAILY_INSPIRATIONS = [
  {
    type: 'both',
    personal: {
      quote: 'La disciplina no consiste en no fallar nunca, sino en no dejar que un mal día se convierta en una mala semana.',
      question: '¿Qué pequeña acción real te mantendrá en movimiento hoy, aunque sea en su versión mínima?',
    },
    faith: {
      verse: '“Pon en manos del Señor todas tus obras, y tus proyectos se cumplirán.”',
      reference: 'Proverbios 16:3',
      question: '¿Qué decisión de hoy necesitas entregar con humildad antes de intentar controlarlo todo?',
    },
  },
  {
    type: 'both',
    personal: {
      quote: 'Lo que postergas con excusas razonables sigue cobrando intereses en tu paz y en tus resultados.',
      question: '¿Qué tarea importante estás evitando hoy con la excusa de esperar el momento perfecto?',
    },
    faith: {
      verse: '“No nos cansemos de hacer el bien, porque a su debido tiempo cosecharemos si no nos damos por vencidos.”',
      reference: 'Gálatas 6:9',
      question: '¿En qué área de tu vida te toca perseverar hoy aunque todavía no veas frutos visibles?',
    },
  },
  {
    type: 'both',
    personal: {
      quote: 'Las metas grandes se alcanzan con sistemas diarios modestos, honestidad contigo mismo y ajustes constantes.',
      question: '¿Cuál es el ajuste más honesto que podrías hacer en tu rutina esta semana?',
    },
    faith: {
      verse: '“Los planes bien pensados: ¡pura ganancia! Los planes apresurados: ¡puro fracaso!”',
      reference: 'Proverbios 21:5',
      question: '¿Estás actuando con claridad y orden hoy, o solo reaccionando a las urgencias?',
    },
  },
  {
    type: 'both',
    personal: {
      quote: 'No necesitas sentir motivación para empezar; necesitas claridad para dar el primer paso.',
      question: '¿Cuál es el paso de 5 minutos que puedes completar antes de que termine la mañana?',
    },
    faith: {
      verse: '“Si a alguno de ustedes le falta sabiduría, pídasela a Dios, y él se la dará.”',
      reference: 'Santiago 1:5',
      question: '¿Sobre qué situación concreta necesitas pedir discernimiento en lugar de apresurarte?',
    },
  },
  {
    type: 'both',
    personal: {
      quote: 'La constancia silenciosa supera siempre a la intensidad esporádica.',
      question: '¿Qué hábito estás descuidando por querer hacerlo perfecto en lugar de hacerlo frecuente?',
    },
    faith: {
      verse: '“Todo lo que hagan, háganlo de corazón, como para el Señor y no como para la gente.”',
      reference: 'Colosenses 3:23',
      question: '¿Cómo cambiaría la calidad de tu esfuerzo hoy si lo hicieras con propósito y gratitud?',
    },
  },
  {
    type: 'both',
    personal: {
      quote: 'Revisar tus hábitos sin juzgarte es el primer acto de madurez; cambiarlos es el segundo.',
      question: '¿Qué patrón repetido esta semana te está acercando —o alejando— de quien quieres ser?',
    },
    faith: {
      verse: '“Pues Dios no nos ha dado un espíritu de timidez, sino de poder, de amor y de dominio propio.”',
      reference: '2 Timoteo 1:7',
      question: '¿En qué momento de hoy te conviene practicar dominio propio sobre tus impulsos?',
    },
  },
  {
    type: 'both',
    personal: {
      quote: 'Cuida tus mañanas y tus prioridades; el resto del día suele seguir esa dirección.',
      question: 'Si solo pudieras avanzar en una sola prioridad hoy, ¿cuál tendría mayor impacto real?',
    },
    faith: {
      verse: '“Encomienda al Señor tu camino; confía en él, y él actuará.”',
      reference: 'Salmos 37:5',
      question: '¿Qué preocupación de mañana estás cargando hoy sin necesidad?',
    },
  },
];

export function getDailyInspiration(dateString = '') {
  if (!dateString) {
    return DAILY_INSPIRATIONS[0];
  }
  let hash = 0;
  for (let i = 0; i < dateString.length; i++) {
    hash += dateString.charCodeAt(i);
  }
  return DAILY_INSPIRATIONS[hash % DAILY_INSPIRATIONS.length];
}

