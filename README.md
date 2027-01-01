# LifeOS — Organiza tu presente. Construye tu progreso.

<p align="center">
  <strong>Un sistema personal para gestionar tus metas, construir hábitos y desarrollar una vida con propósito.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React_Native-Expo_58-61DAFB?style=for-the-badge&logo=react&logoColor=white" alt="React Native" />
  <img src="https://img.shields.io/badge/Expo-SDK_58-000020?style=for-the-badge&logo=expo&logoColor=white" alt="Expo" />
  <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/SQLite-Offline--First-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Status-Active_Development-orange?style=for-the-badge" alt="En desarrollo" />
</p>

---

## Sobre el proyecto

**LifeOS** es una aplicación móvil de productividad y desarrollo personal diseñada para centralizar la planificación, el seguimiento y la gestión de diferentes áreas de la vida cotidiana.

Su propósito es ofrecer un entorno donde sea posible establecer objetivos, construir hábitos, registrar avances y reflexionar sobre el propio crecimiento.

A diferencia de una aplicación convencional de tareas, LifeOS busca conectar los objetivos personales con las acciones diarias, permitiendo comprender no solamente qué se quiere conseguir, sino también qué se está haciendo para lograrlo.

La aplicación sigue un enfoque **Offline First**, utilizando SQLite como sistema de persistencia local para mantener la información disponible sin depender de una conexión a Internet.

## Objetivos del proyecto

- Centralizar la organización y el seguimiento del desarrollo personal.
- Definir objetivos a corto, mediano y largo plazo.
- Dividir las metas en hitos y registrar sus avances.
- Construir hábitos mediante un sistema de seguimiento flexible.
- Facilitar la constancia mediante versiones mínimas de los hábitos.
- Relacionar los hábitos con objetivos personales.
- Incorporar un acompañante personal basado en el contexto de la aplicación.
- Registrar reflexiones y consultar información personal.
- Ofrecer una experiencia adaptable mediante temas claro, oscuro y automático.
- Mantener la información disponible localmente y sin conexión.

## Módulos principales

| Módulo | Descripción |
|---|---|
| 🏠 **Inicio** | Dashboard personal con saludo, progreso diario, hábitos, metas activas, prioridades y reflexión del día. |
| 🎯 **Metas** | Gestión de objetivos personales por plazos y áreas de vida, con prioridades, fechas, hitos y seguimiento del progreso. |
| ✅ **Hábitos** | Creación y seguimiento de hábitos, recordatorios configurables, estadísticas, rachas y versiones mínimas. |
| 🤖 **Acompañante IA** | Espacio de acompañamiento personal con conversaciones contextuales, reflexiones, historial y memoria local. |
| 👤 **Perfil** | Configuración personal, preferencias, estadísticas, temas, notificaciones y controles de privacidad. |

Los módulos de Proyectos y Fitness se mantienen fuera de la navegación principal actual. Sus archivos y rutas anteriores se conservan para evitar eliminar funcionalidades o información de etapas previas.

## Características principales

### 1. Dashboard personal

La pantalla de inicio presenta información relevante para orientar las actividades diarias:

- Saludo personalizado según la hora y el nombre configurado.
- Fecha local en español.
- Porcentaje de cumplimiento de hábitos.
- Accesos rápidos a hábitos y metas.
- Prioridades y próximos hitos.
- Resumen de metas activas.
- Reflexión y enfoque personal del día.

### 2. Gestión de metas

Permite establecer objetivos personales y organizar su seguimiento.

**Organización por plazos:**
- Corto plazo.
- Mediano plazo.
- Largo plazo.

**Áreas de vida:**
- Profesional.
- Educación y aprendizaje.
- Salud y bienestar.
- Fe y espiritualidad.
- Desarrollo personal.
- Vida social.
- Finanzas.
- Experiencias personales.

**Funcionalidades:**
- Registro de nombre y descripción.
- Definición de fechas de inicio y objetivo.
- Asignación de prioridades y estados.
- Registro de motivaciones personales.
- Creación y seguimiento de hitos.
- Actualización manual del progreso.
- Actualización automática basada en hitos.
- Historial de avances y notas personales.
- Vinculación con hábitos relacionados.

El progreso de una meta se gestiona independientemente del cumplimiento de los hábitos, permitiendo realizar un seguimiento más preciso de los resultados.

### 3. Seguimiento flexible de hábitos

LifeOS incorpora un sistema de hábitos orientado a la constancia y la adaptación a las circunstancias personales.

**Funcionalidades:**
- Creación y edición de hábitos.
- Organización por categorías.
- Configuración de frecuencia y duración.
- Definición de una versión mínima del hábito.
- Recordatorios configurables.
- Vinculación opcional con metas.
- Registro de cumplimiento habitual o mínimo.
- Seguimiento de rachas.
- Consulta de estadísticas e historial.
- Calendario visual de cumplimiento.

La versión mínima permite registrar una alternativa reducida de una actividad cuando no es posible realizarla de manera habitual. Ambos tipos de cumplimiento se distinguen en el historial y las estadísticas.

### 4. Acompañante IA

LifeOS incorpora un acompañante personal que utiliza información almacenada localmente para ofrecer orientación contextual.

**Personalidad:** equilibrada, cercana, honesta y directa.

**Enfoque de motivación:**
- Desarrollo personal y disciplina.
- Organización y seguimiento de objetivos.
- Reflexión y crecimiento espiritual.
- Referencias bíblicas y preguntas de aplicación cuando están habilitadas en las preferencias.

**Funcionalidades:**
- Conversaciones contextuales.
- Accesos rápidos para situaciones habituales.
- Consulta de metas y hábitos.
- Historial de conversaciones.
- Registro de reflexiones diarias.
- Panel de memoria personal.
- Activación y pausa de la memoria.
- Gestión del historial y recuerdos guardados.

**Nota técnica:** el motor actual del acompañante funciona localmente mediante lógica implementada en JavaScript y contexto almacenado en SQLite. No utiliza actualmente un modelo de lenguaje generativo ni requiere conexión con APIs externas. Su arquitectura permite evaluar una futura integración con servicios de inteligencia artificial.

### 5. Perfil y personalización

El módulo de perfil permite administrar las preferencias generales de la aplicación:

- Nombre y enfoque personal diario.
- Tema claro, oscuro o automático.
- Preferencias del acompañante.
- Configuración de reflexiones bíblicas.
- Gestión de memoria y privacidad.
- Gestión del historial de conversaciones.
- Preferencias de notificaciones y recordatorios.
- Consulta de estadísticas personales.

## Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| React Native | Desarrollo de la interfaz móvil. |
| Expo SDK 58 | Framework y entorno de desarrollo. |
| JavaScript ES6+ | Lenguaje principal. |
| Expo Router | Navegación y organización de pantallas. |
| Expo SQLite | Persistencia de información local. |
| SQLite | Motor de base de datos local. |
| React Hooks | Gestión de estado y lógica reutilizable. |
| Context API | Administración global del tema de la aplicación. |

## Arquitectura del proyecto

LifeOS utiliza una arquitectura modular que separa la navegación, las pantallas, los componentes reutilizables, la lógica de negocio y la persistencia de información.

```text
LifeOS/
│
├── app/
│   ├── _layout.js
│   ├── (tabs)/
│   │   ├── _layout.js
│   │   ├── index.js
│   │   ├── goals.js
│   │   ├── habits.js
│   │   ├── ai.js
│   │   └── profile.js
│   │
│   ├── projects.js       # Ruta conservada
│   └── fitness.js        # Ruta conservada
│
├── assets/
│
├── src/
│   ├── components/
│   ├── constants/
│   ├── database/
│   │   ├── db.js
│   │   └── repositories/
│   │
│   ├── features/
│   │   ├── ai/
│   │   ├── goals/
│   │   ├── habits/
│   │   └── profile/
│   │
│   ├── hooks/
│   ├── styles/
│   └── utils/
│
├── app.json
├── package.json
└── README.md
```

*Nota: el árbol presenta la organización principal y los módulos relevantes; no pretende enumerar todos los archivos del repositorio.*

### Organización de responsabilidades

- `app/`: navegación y definición de pantallas.
- `src/features/`: funcionalidades específicas de cada módulo.
- `src/components/`: componentes reutilizables.
- `src/constants/`: constantes y configuraciones.
- `src/database/`: inicialización, conexión y repositorios de SQLite.
- `src/database/repositories/`: operaciones de lectura y escritura de datos.
- `src/styles/`: temas y estilos globales.
- `src/utils/`: funciones auxiliares y utilidades generales.
- `assets/`: imágenes y recursos gráficos.

### Persistencia local

La base de datos utiliza SQLite mediante Expo SQLite.

El archivo principal de persistencia es:

```text
lifeos.db
```

La inicialización y conexión se centralizan en `src/database/db.js`, manteniendo una única instancia de conexión.

Las migraciones utilizan modificaciones aditivas para incorporar nuevas columnas, tablas e índices, procurando conservar la información existente.

Entre las tablas principales se encuentran:

- `habits`
- `habit_completions`
- `goals`
- `goal_milestones`
- `goal_progress_logs`
- `user_profile`
- `ai_conversations`
- `ai_messages`
- `ai_memories`
- `daily_reflections`

## Instalación y ejecución

### Requisitos previos

- Node.js y npm.
- Android Studio o un dispositivo Android compatible.
- Expo Go, cuando sea compatible con las dependencias utilizadas, o un entorno de desarrollo nativo.

### 1. Clonar el repositorio

```bash
git clone URL_DEL_REPOSITORIO
```

### 2. Ingresar al proyecto

```bash
cd LifeOS
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Iniciar el entorno de desarrollo

```bash
npx expo start -c
```

Desde el entorno de Expo es posible abrir la aplicación en un dispositivo o emulador compatible.

## Estado actual del desarrollo

LifeOS se encuentra en desarrollo activo.

### Funcionalidades implementadas

- [x] Estructura del proyecto con Expo Router.
- [x] Navegación principal de cinco pestañas.
- [x] Sistema de temas claro, oscuro y automático.
- [x] Persistencia local con SQLite.
- [x] Dashboard personal.
- [x] Gestión de metas por plazos y áreas.
- [x] Seguimiento de hitos y progreso.
- [x] Gestión de hábitos.
- [x] Versiones mínimas de hábitos.
- [x] Vinculación entre metas y hábitos.
- [x] Historial y estadísticas de hábitos.
- [x] Acompañante personal con motor local.
- [x] Historial de conversaciones y memoria personal.
- [x] Reflexiones diarias.
- [x] Configuración de perfil y preferencias.

### Pendiente de validación y evolución

- [ ] Pruebas completas de interacción en dispositivos Android e iOS.
- [ ] Validación integral de persistencia y migraciones.
- [ ] Pruebas de usabilidad y accesibilidad.
- [ ] Validación del comportamiento de recordatorios y notificaciones.
- [ ] Evaluación de una futura integración con un modelo de lenguaje generativo.
- [ ] Mejoras progresivas de rendimiento y experiencia de usuario.

## Filosofía del proyecto

LifeOS parte de una idea sencilla:

**La productividad no consiste en hacer más cosas, sino en tener claridad sobre lo que importa y avanzar de manera constante.**

El proyecto busca promover una organización personal equilibrada, donde las metas, los hábitos y las reflexiones estén conectados con las prioridades de cada persona.

No pretende convertir la vida en una lista interminable de tareas, sino proporcionar herramientas para tomar mejores decisiones, desarrollar constancia y reconocer el progreso.

---

<p align="center">
  <strong>LifeOS</strong><br/>
  Organiza tu presente. Construye tu progreso.
</p>