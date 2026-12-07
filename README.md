<div align="center">

<sub>· · · PLANIFICADOR DE TAREAS · · ·</sub>

### MI ESPACIO, MIS REGLAS ᝰ.ᐟ

### Organiza tu vida a tu manera.

*Un espacio que se adapta a ti, no tú a él.*

</div>

---

## 💡 Sobre el proyecto

**Planificador de Tareas** es una aplicación web que busca ofrecer un espacio personal para organizar actividades, gestionar pendientes y adaptar la planificación a las necesidades de cada usuario.

La idea parte de una premisa: cada persona tiene sus propios gustos, prioridades y maneras de organizarse. Por eso, el objetivo es construir una herramienta funcional, intuitiva y personalizable, donde cada usuario pueda trasladar su mundo a la organización de su día a día.

> Organiza tu vida a tu manera. Haz de este espacio algo tuyo.

## ⭐ Objetivos

- Crear una aplicación web para planificar y gestionar tareas.
- Facilitar el registro y la organización de actividades.
- Diseñar una interfaz intuitiva, agradable y adaptable a diferentes usuarios.
- Incorporar progresivamente opciones de personalización.
- Aplicar los conocimientos adquiridos durante el bootcamp de desarrollo Full Stack.

## 🔎 Funcionalidades

### Idea general

| Sección | Descripción |
|---|---|
| 🗂️ **Menú lateral** | Menú colapsable que funciona como filtro de vistas: Mi planificador, Mi día, Calendario, Todas mis tareas y Personalizar mi espacio |
| 💬 **Frase del planificador** | Frase motivacional propia o aleatoria, configurable desde el menú |
| 📅 **Calendario** | Resumen mensual de tareas con indicadores de prioridad |
| ✅ **To-do-list del día** | Checklist de las tareas de hoy con hora, prioridad y categoría |
| ➕ **Agregar tarea** | Título, notas, fecha, hora, categoría y prioridad |
| 📋 **Lista de tareas** | Todas las tareas con filtros (todas, pendientes y completadas), edición y eliminación |
| 🎨 **Personalización** | Temas y colores, nombre de usuario, avatar y orden de las secciones |

### Implementadas

- Registro de tareas con título, notas, fecha, hora, categoría y prioridad.
- Visualización dinámica de las tareas.
- Edición y eliminación de tareas.
- Confirmación antes de eliminar una tarea.
- Validación de los campos del formulario.
- Validación para evitar seleccionar fechas anteriores al día actual y horas pasadas cuando la tarea corresponde al día actual.
- Cambio del estado de las tareas mediante un checkbox.
- Sincronización del estado entre la lista general y la To-do-list del día.
- Filtros para visualizar todas las tareas, las pendientes y las completadas.
- Persistencia de las tareas en el navegador mediante `localStorage`.
- Recuperación de la información guardada al volver a abrir la aplicación.
- Carga de tareas de ejemplo cuando no existen datos guardados.

### Organización de las tareas

- **Categorías:** Trabajo, Personal, Estudio, Salud y Ocio.
- **Prioridades:** Alta, Media y Baja.
- **Estados:** Pendiente y Completada.

### Funcionalidades previstas

- Calendario mensual con las tareas programadas.
- Opciones de personalización del espacio.
- Integración con servicios externos mediante APIs.
- Desarrollo del backend y conexión con una base de datos SQL.

## 💻 Tecnologías

Las tecnologías se incorporarán según los objetivos de cada sprint.

| Tecnología | Uso previsto |
|---|---|
| HTML5 | Estructura de la interfaz |
| CSS3 | Estilos y presentación visual |
| Bootstrap 5.3 | Diseño y componentes de interfaz |
| JavaScript | Interactividad y manipulación del DOM |
| localStorage | Persistencia de tareas en el navegador |
| SweetAlert2 | Alertas y mensajes de interacción |
| Java | Desarrollo del backend |
| Spring Boot | Construcción de la aplicación del servidor |
| SQL | Gestión y persistencia de datos |
| Git y GitHub | Control de versiones y alojamiento del repositorio |

## 📁 Estructura del proyecto

```text
mi-planificador-de-tareas/
├── css/
│   └── styles.css
├── img/
├── js/
│   ├── index.js
│   └── taskManager.js
├── index.html
└── README.md
```

## 🚀 Instalación y ejecución

1. Clona el repositorio:

   ```bash
   git clone https://github.com/alexandradelvalle/mi-planificador-de-tareas.git
   ```

2. Abre la carpeta del proyecto en Visual Studio Code.

3. Abre `index.html` en el navegador para visualizar la aplicación.

## 📌 Estado del proyecto

**Estado actual:** Sprint 3 — desarrollo de funcionalidades y persistencia de tareas.

Durante el desarrollo se han incorporado operaciones para registrar, consultar, actualizar y eliminar tareas, gestionar sus estados, validar los datos y conservar la información mediante `localStorage`.

Proyecto académico en desarrollo progresivo durante un bootcamp Full Stack.

## 👩🏻‍💻 Autora

**Alexandra Del Valle**  
Estudiante de desarrollo Junior Full Stack.

Proyecto desarrollado como parte del proceso de aprendizaje y aplicación de conocimientos en desarrollo web.

---

## 🔗 Enlaces

| Recurso | Enlace |
|---|---|
| 🎨 Wireframe en Figma | [Ver diseño](https://www.figma.com/design/NBAKDwSuG5ZOcDr4xcTF5g/Planificador-de-tareas?m=auto&t=jQvvDn0rsY7660Cd-1) |
| 📌 Tablero en Trello | [Ver tablero](https://trello.com/b/oPjosCUa/planificador-de-tareas-%F0%96%B9%AD) |
| 🚀 Planificador web | [Ver demo](https://alexandradelvalle.github.io/mi-planificador-de-tareas/) |

---


<p align="center">Diseño regido por el principio de: <em>Mi espacio, mis reglas. Una forma de organizar el mundo a mi manera. ✿</em></p>