// src/features/ai/services/companionEngine.js
// Motor local del Acompañante IA de LifeOS.
// Personalidad: BALANCED (cercano, honesto, directo, reflexivo, realista).
// Motivación: BOTH (desarrollo personal + fe y espiritualidad, configurable).
// Memoria: PERSONAL (usa datos reales de SQLite cuando la memoria está activa).
//
// Diseñado detrás de una interfaz limpia para que en el futuro pueda conectarse
// fácilmente a un modelo remoto si el usuario decide activarlo.

import { getDailyInspiration } from '../constants/aiConstants';
import { formatShortDate } from '../../../utils/dateUtils';

function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function getMotivationStyle(profile) {
  if (profile?.ai_motivation_style === 'personal_growth') return 'personal_growth';
  if (profile?.ai_motivation_style === 'faith') return 'faith';
  if (profile?.ai_faith_reflections === 0) return 'personal_growth';
  return 'both';
}

function buildFaithBlock(date, customVerse = null) {
  const insp = getDailyInspiration(date);
  const v = customVerse || insp.faith;
  return (
    `\n\n✨ Perspectiva de fe (${v.reference}):\n` +
    `${v.verse}\n` +
    `Para aplicar hoy: ${v.question}`
  );
}

function buildContextHeader(snapshot) {
  const activeGoals = snapshot.goals.filter(g => g.status === 'active');
  const habits = snapshot.habits;
  const doneToday = habits.filter(h => h.completedToday).length;
  const pendingToday = habits.length - doneToday;
  return {
    activeGoals,
    habits,
    doneToday,
    pendingToday,
    stalledHabits: habits.filter(h => !h.completedToday && (h.streak || 0) === 0),
    strongHabits: habits.filter(h => (h.streak || 0) >= 3),
    pendingMilestones: snapshot.pendingMilestones || [],
    memories: snapshot.memories || [],
  };
}

function formatMemoryNote(memories) {
  if (!memories || memories.length === 0) return '';
  const latest = memories[0];
  return `\n\nTengo presente en tu memoria personal: “${latest.content}”.`;
}

export function generateCompanionReply(userMessage, snapshot) {
  const text = normalize(userMessage);
  const profile = snapshot?.profile || {};
  const style = getMotivationStyle(profile);
  const includeFaith = style === 'both' || style === 'faith';
  const includePersonal = style === 'both' || style === 'personal_growth';
  const memoryEnabled = Number(profile.ai_memory_enabled ?? 1) === 1;
  const name = profile.display_name && profile.display_name !== 'Usuario LifeOS'
    ? profile.display_name.split(' ')[0]
    : '';
  const greeting = name ? `${name}, ` : '';

  const ctx = buildContextHeader(snapshot);
  const insp = getDailyInspiration(snapshot.today);

  // 1. Organizar la semana
  if (
    text.includes('organizar mi semana') ||
    text.includes('planificar') ||
    text.includes('semana')
  ) {
    const lines = [];
    lines.push(
      `${greeting}organicemos tu semana con los pies en la tierra. Menos ambición dispersa y más ejecución real.`
    );

    if (ctx.activeGoals.length > 0) {
      const topGoals = ctx.activeGoals.slice(0, 3);
      lines.push(
        `\nTus prioridades activas:\n` +
          topGoals
            .map(
              (g, i) =>
                `${i + 1}. ${g.title} (${g.progress}%${g.target_date ? ` · meta ${formatShortDate(g.target_date)}` : ''})`
            )
            .join('\n')
      );
    } else {
      lines.push(
        `\nTodavía no tienes metas activas registradas. Antes de llenar tu calendario de tareas, define 1 o 2 objetivos concretos en la pestaña Metas.`
      );
    }

    if (ctx.pendingMilestones.length > 0) {
      lines.push(
        `\nPróximos hitos pendientes:\n` +
          ctx.pendingMilestones
            .slice(0, 3)
            .map(m => `• ${m.title} (${m.goal_title})`)
            .join('\n')
      );
    }

    if (ctx.habits.length > 0) {
      lines.push(
        `\nBase diaria de constancia:\n` +
          `Tienes ${ctx.habits.length} hábitos activos (${ctx.doneToday} hechos hoy). En los días pesados, usa la versión mínima antes que romper la cadena.`
      );
    }

    if (includePersonal) {
      lines.push(
        `\nPlan directo de 3 pasos:\n` +
          `• Elige una sola prioridad innegociable por mañana.\n` +
          `• Protege al menos un bloque sin distracciones.\n` +
          `• Reserva 10 minutos el domingo para revisar qué sí funcionó y qué fue pura excusa.`
      );
    }

    if (includeFaith) {
      lines.push(
        buildFaithBlock(snapshot.today, {
          verse: '“Los planes bien pensados: ¡pura ganancia! Los planes apresurados: ¡puro fracaso!”',
          reference: 'Proverbios 21:5',
          question: '¿Qué compromiso secundario necesitas decir que NO esta semana para cuidar lo verdaderamente importante?',
        })
      );
    }

    if (memoryEnabled) lines.push(formatMemoryNote(ctx.memories));

    return { content: lines.join('\n'), messageType: includeFaith ? 'verse' : 'action_plan' };
  }

  // 2. Revisar metas
  if (
    text.includes('metas') ||
    text.includes('objetivo') ||
    text.includes('hito')
  ) {
    const lines = [];
    if (ctx.activeGoals.length === 0) {
      lines.push(
        `${greeting}siendo honestos: ahora mismo no tienes metas activas en LifeOS. Sin una dirección clara, es fácil mantenerse ocupado sin avanzar de verdad.`
      );
      lines.push(
        `\nTe propongo empezar simple: crea 1 meta de corto plazo (1–3 meses) que realmente te importe y escribe por qué la quieres conseguir.`
      );
    } else {
      const avg = Math.round(
        ctx.activeGoals.reduce((acc, g) => acc + (g.progress || 0), 0) / ctx.activeGoals.length
      );
      const lowest = [...ctx.activeGoals].sort((a, b) => (a.progress || 0) - (b.progress || 0))[0];

      lines.push(
        `${greeting}tienes ${ctx.activeGoals.length} meta(s) activa(s) con un progreso promedio de ${avg}%.`
      );
      lines.push(
        ctx.activeGoals
          .slice(0, 5)
          .map(g => `• ${g.title}: ${g.progress}% (${g.timeframe === 'short' ? 'corto' : g.timeframe === 'long' ? 'largo' : 'mediano'} plazo)`)
          .join('\n')
      );

      if (lowest) {
        lines.push(
          `\nObservación directa: “${lowest.title}” lleva el avance más bajo (${lowest.progress}%). ` +
            `¿Es porque realmente sigue siendo prioridad o porque no has definido un siguiente hito pequeño y concreto?`
        );
      }

      if (ctx.pendingMilestones.length > 0) {
        lines.push(
          `\nSiguiente hito sugerido: “${ctx.pendingMilestones[0].title}” de la meta “${ctx.pendingMilestones[0].goal_title}”.`
        );
      }
    }

    if (includeFaith) {
      lines.push(
        buildFaithBlock(snapshot.today, {
          verse: '“Pon en manos del Señor todas tus obras, y tus proyectos se cumplirán.”',
          reference: 'Proverbios 16:3',
          question: '¿Tu lista actual de metas refleja lo que realmente valoras o lo que crees que deberías perseguir?',
        })
      );
    }

    return { content: lines.join('\n'), messageType: 'action_plan' };
  }

  // 3. Perdiendo la constancia
  if (
    text.includes('constancia') ||
    text.includes('disciplina') ||
    text.includes('racha') ||
    text.includes('excusa') ||
    text.includes('pereza') ||
    text.includes('desmotiv')
  ) {
    const lines = [];
    lines.push(
      `${greeting}valoro que lo digas sin adornarlo. Perder constancia no significa que seas incapaz, pero tampoco se arregla esperando “sentir ganas”.`
    );

    if (ctx.stalledHabits.length > 0) {
      lines.push(
        `\nLo que veo en tus datos ahora mismo: ${ctx.stalledHabits.length} hábito(s) están en racha 0 y pendientes hoy:\n` +
          ctx.stalledHabits.slice(0, 4).map(h => `• ${h.title}${h.minimum_version ? ` → mínima: ${h.minimum_version}` : ''}`).join('\n')
      );
    }

    if (ctx.strongHabits.length > 0) {
      lines.push(
        `\nSin embargo, sí sabes sostener hábitos: llevas buena racha en “${ctx.strongHabits[0].title}” (${ctx.strongHabits[0].streak}). ¿Qué haces distinto en ese hábito que podrías replicar en los demás?`
      );
    }

    if (includePersonal) {
      lines.push(
        `\nRegla práctica para hoy:\n` +
          `1. Baja temporalmente la fricción: cumple la versión mínima.\n` +
          `2. Identifica el disparador exacto donde sueles abandonar (cansancio, móvil, falta de horario).\n` +
          `3. No negocies dos días seguidos sin cumplir.`
      );
    }

    if (includeFaith) {
      lines.push(
        buildFaithBlock(snapshot.today, {
          verse: '“No nos cansemos de hacer el bien, porque a su debido tiempo cosecharemos si no nos damos por vencidos.”',
          reference: 'Gálatas 6:9',
          question: '¿Qué parte de tu cansancio actual necesita descanso real y qué parte es simplemente postergación?',
        })
      );
    }

    return { content: lines.join('\n'), messageType: 'reflection' };
  }

  // 4. Identificar qué está haciendo mal / diagnóstico honesto
  if (
    text.includes('haciendo mal') ||
    text.includes('error') ||
    text.includes('bloqueo') ||
    text.includes('patron') ||
    text.includes('fallando')
  ) {
    const lines = [];
    lines.push(
      `${greeting}voy a ser directo contigo, con respeto: cuando uno siente que no avanza, casi nunca es falta de capacidad; suele ser fricción, dispersión o excusas repetidas.`
    );

    const observations = [];
    if (ctx.activeGoals.length >= 5) {
      observations.push(`• Dispersión: tienes ${ctx.activeGoals.length} metas activas a la vez. Demasiados frentes reducen la profundidad.`);
    }
    if (ctx.habits.some(h => !h.minimum_version)) {
      const noMin = ctx.habits.filter(h => !h.minimum_version).length;
      observations.push(`• Todo o nada: ${noMin} hábito(s) no tienen versión mínima. Eso hace que en días difíciles abandones por completo.`);
    }
    if (ctx.pendingToday > 0 && ctx.doneToday === 0 && ctx.habits.length > 0) {
      observations.push(`• Inercia de inicio: todavía no has completado ninguno de tus ${ctx.habits.length} hábitos hoy. Empieza por el más corto para romper el cero.`);
    }
    if (observations.length === 0) {
      observations.push(`• Revisa tu entorno: ¿qué distracción te está robando los primeros 30 minutos de tu día?`);
      observations.push(`• Revisa tu estándar: ¿estás confundiendo estar ocupado con avanzar en lo prioritario?`);
    }

    lines.push(`\nSeñales para revisar honestamente:\n${observations.join('\n')}`);
    lines.push(
      `\nPregunta clave: de todo lo que dijiste que ibas a hacer esta semana, ¿qué sabías desde el principio que estabas evitando?`
    );

    if (includeFaith) {
      lines.push(
        buildFaithBlock(snapshot.today, {
          verse: '“Examíname, oh Dios, y sondea mi corazón; ponme a prueba y sondea mis pensamientos.”',
          reference: 'Salmos 139:23',
          question: 'Si miras tu semana con total sinceridad, ¿qué hábito o actitud necesita un cambio hoy?',
        })
      );
    }

    if (memoryEnabled) lines.push(formatMemoryNote(ctx.memories));

    return { content: lines.join('\n'), messageType: 'reflection' };
  }

  // 5. Reflexión abierta
  if (
    text.includes('reflexionar') ||
    text.includes('pensar') ||
    text.includes('duda') ||
    text.includes('decision') ||
    text.includes('siento')
  ) {
    const lines = [];
    lines.push(
      `${greeting}hagamos una pausa real para pensar con claridad. Te escucho, pero también te haré preguntas que te ayuden a ver con más nitidez.`
    );
    lines.push(
      `\nPrueba responderme en 3 líneas:\n` +
        `1. ¿Qué pasó exactamente o qué tienes en mente?\n` +
        `2. ¿Qué parte sí está bajo tu control hoy?\n` +
        `3. ¿Qué decisión estás posponiendo por incomodidad o miedo?`
    );

    if (memoryEnabled && ctx.memories.length > 0) {
      lines.push(
        `\nSi conecta con algo que guardaste antes (“${ctx.memories[0].content}”), dime cómo ha evolucionado.`
      );
    }

    if (includeFaith) {
      lines.push(buildFaithBlock(snapshot.today, insp.faith));
    }

    return { content: lines.join('\n'), messageType: 'reflection' };
  }

  // 6. Respuesta conversacional equilibrada general
  const lines = [];
  lines.push(
    `${greeting}te leo con atención. Vamos a aterrizar esto en algo concreto para que no se quede solo en una idea.`
  );

  if (includePersonal) {
    lines.push(
      `\nAntes de darte un consejo genérico, cuéntame un poco más:\n` +
        `• ¿Cuál es el resultado real que quieres lograr con esto?\n` +
        `• ¿Qué obstáculo o excusa se ha repetido más veces?`
    );
  }

  if (ctx.activeGoals.length > 0 || ctx.habits.length > 0) {
    lines.push(
      `\nContexto actual: ${ctx.activeGoals.length} meta(s) activa(s) · ${ctx.doneToday}/${ctx.habits.length} hábitos hechos hoy.`
    );
  }

  if (includeFaith) {
    lines.push(buildFaithBlock(snapshot.today, insp.faith));
  }

  lines.push(
    `\nSi quieres, puedes guardar este tema como recuerdo en tu Memoria Personal tocando el icono de marcador en este mensaje.`
  );

  return { content: lines.join('\n'), messageType: 'chat' };
}

export function buildWelcomeMessage(snapshot) {
  const profile = snapshot?.profile || {};
  const style = getMotivationStyle(profile);
  const name = profile.display_name && profile.display_name !== 'Usuario LifeOS'
    ? profile.display_name.split(' ')[0]
    : '';
  const activeGoals = (snapshot?.goals || []).filter(g => g.status === 'active').length;
  const habits = snapshot?.habits || [];
  const doneToday = habits.filter(h => h.completedToday).length;

  let text =
    `Hola${name ? ` ${name}` : ''}. Soy tu acompañante en LifeOS.\n\n` +
    `Estoy aquí para ayudarte a pensar con claridad, sostener tu constancia y hablarte con honestidad — sin halagos vacíos ni juicios.\n\n` +
    `Hoy tienes ${activeGoals} meta(s) activa(s) y ${doneToday}/${habits.length} hábitos completados.`;

  if (style === 'both' || style === 'faith') {
    text += `\n\nPodemos combinar estrategias de desarrollo personal con reflexiones bíblicas aplicadas a tu día a día.`;
  }

  text += `\n\n¿Qué necesitas trabajar ahora?`;
  return text;
}

