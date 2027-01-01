// src/utils/dateUtils.js
// Utilidades de fechas locales, extraídas de db.js.
// Usadas por habitsRepository.js y por cualquier módulo que necesite fechas.

export const DAY_MS = 86400000;
export const DAY_NAMES = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export const SPANISH_DAYS = [
  'DOMINGO',
  'LUNES',
  'MARTES',
  'MIÉRCOLES',
  'JUEVES',
  'VIERNES',
  'SÁBADO',
];

export const SPANISH_MONTHS = [
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
];

export const SPANISH_MONTHS_SHORT = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

/**
 * Devuelve la fecha local del dispositivo como string 'YYYY-MM-DD'.
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
export function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Convierte un string 'YYYY-MM-DD' a un objeto Date local al mediodía
 * para evitar desfases por zonas horarias.
 * @param {string} dateString
 * @returns {Date}
 */
export function parseLocalDate(dateString) {
  if (!dateString) return new Date();
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day, 12, 0, 0);
}

/**
 * Suma `amount` días a un string de fecha 'YYYY-MM-DD'.
 * @param {string} dateString
 * @param {number} amount  Puede ser negativo.
 * @returns {string}
 */
export function addDays(dateString, amount) {
  const date = parseLocalDate(dateString);
  date.setDate(date.getDate() + amount);
  return getLocalDate(date);
}

/**
 * Número de día de la semana ISO: Lunes=1 … Domingo=7.
 * @param {string} dateString
 * @returns {number}
 */
export function getDayNumber(dateString) {
  const day = parseLocalDate(dateString).getDay();
  return day === 0 ? 7 : day;
}

/**
 * Devuelve el lunes de la semana que contiene `dateString`.
 * @param {string} dateString
 * @returns {string}
 */
export function getMonday(dateString) {
  const day = getDayNumber(dateString);
  return addDays(dateString, 1 - day);
}

/**
 * Alias de getMonday — clave de semana para agrupar por semana.
 * @param {string} dateString
 * @returns {string}
 */
export function getWeekKey(dateString) {
  return getMonday(dateString);
}

/**
 * Formatea una fecha como "LUNES, 29 DE DICIEMBRE".
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
export function formatSpanishDateLong(date = new Date()) {
  const dayName = SPANISH_DAYS[date.getDay()];
  const dayNumber = date.getDate();
  const monthName = SPANISH_MONTHS[date.getMonth()];
  return `${dayName}, ${dayNumber} DE ${monthName}`;
}

/**
 * Formatea una fecha 'YYYY-MM-DD' como "29 dic 2026" o "29 dic".
 * @param {string} dateString
 * @param {boolean} [includeYear=false]
 * @returns {string}
 */
export function formatShortDate(dateString, includeYear = false) {
  if (!dateString) return '';
  const parts = String(dateString).slice(0, 10).split('-');
  if (parts.length !== 3) return dateString;
  const year = parts[0];
  const monthIdx = Math.max(0, Math.min(11, Number(parts[1]) - 1));
  const day = Number(parts[2]);
  return includeYear
    ? `${day} ${SPANISH_MONTHS_SHORT[monthIdx]} ${year}`
    : `${day} ${SPANISH_MONTHS_SHORT[monthIdx]}`;
}

/**
 * Formatea 'YYYY-MM-DD' como 'DD/MM/YYYY'.
 * @param {string} dateString
 * @returns {string}
 */
export function formatDisplayDate(dateString) {
  if (!dateString) return '';
  const parts = String(dateString).slice(0, 10).split('-');
  if (parts.length !== 3) return dateString;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

/**
 * Valida si un string tiene formato de fecha 'YYYY-MM-DD' válida.
 * @param {string} dateString
 * @returns {boolean}
 */
export function isValidDateString(dateString) {
  if (!dateString) return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return false;
  const [y, m, d] = dateString.split('-').map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  return (
    dt.getFullYear() === y &&
    dt.getMonth() === m - 1 &&
    dt.getDate() === d
  );
}

/**
 * Calcula la diferencia en días desde hoy hasta `dateString`.
 * Negativo si ya pasó, 0 si es hoy, positivo si es futuro.
 * @param {string} dateString
 * @returns {number|null}
 */
export function getDaysUntil(dateString) {
  if (!dateString || !isValidDateString(String(dateString).slice(0, 10))) {
    return null;
  }
  const today = parseLocalDate(getLocalDate());
  const target = parseLocalDate(String(dateString).slice(0, 10));
  return Math.round((target.getTime() - today.getTime()) / DAY_MS);
}

/**
 * Saludo natural según la hora del día.
 * @param {Date} [date=new Date()]
 * @returns {string}
 */
export function getGreetingByHour(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/**
 * Devuelve la grilla de los últimos `count` días (por defecto 35 días / 5 semanas)
 * terminando en hoy, con alineación de lunes a domingo si `alignToWeek` es true.
 * @param {number} [count=35]
 * @returns {Array<{ date: string, dayNumber: number, isToday: boolean, isCurrentMonth: boolean }>}
 */
export function getRecentCalendarDays(count = 35) {
  const today = getLocalDate();
  const todayMonth = today.slice(0, 7);
  const currentMonday = getMonday(today);
  const currentSunday = addDays(currentMonday, 6);
  const start = addDays(currentSunday, -(count - 1));
  const days = [];

  for (let i = 0; i < count; i++) {
    const date = addDays(start, i);
    days.push({
      date,
      dayNumber: Number(date.slice(8, 10)),
      isToday: date === today,
      isFuture: date > today,
      isCurrentMonth: date.slice(0, 7) === todayMonth,
      dayOfWeek: getDayNumber(date),
    });
  }

  return days;
}


