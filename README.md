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
| 🗂️ **Menú lateral** | Acceso a Mi planificador, Mi día, Calendario, Todas mis tareas y Personalizar mi espacio |
| 💬 **Frase del planificador** | Frase propia o aleatoria, con visibilidad configurable por pestaña |
| 📅 **Calendario** | Vista mensual con indicadores de prioridad y lista de tareas del día seleccionado en la pestaña Calendario |
| ✅ **To-do-list del día** | Tareas de hoy con hora, prioridad, categoría y progreso de las completadas |
| ➕ **Agregar y editar tareas** | Formulario compartido para título, notas, fecha, hora, categoría y prioridad |
| 📋 **Lista de tareas** | Tareas ordenadas por fecha y hora, con filtros y acciones de edición y eliminación |
| 🎨 **Personalización** | Nombre de usuario, foto, frase, selección de tema, apariencia y orden de las secciones |

### Implementadas

- Creación de tareas desde el formulario principal o desde un diálogo en las pestañas de tareas. El formulario de edición reutiliza los mismos campos, límites y validaciones.
- Al programar una tarea, la fecha debe ser de hoy o posterior. Si se introduce una hora para hoy, debe ser la actual o una posterior. Una tarea pasada puede conservar su programación al editar los demás campos.
- Edición, confirmación de eliminación y cambio de estado sincronizado entre las listas, el calendario y el progreso del día.
- Calendario mensual navegable en la pantalla principal y en su propia pestaña. Desde la pestaña Calendario se pueden consultar las tareas de un día y usar esa fecha al agregar una tarea.
- Filtros por estado en la pantalla principal. **Todas mis tareas** permite buscar por título, filtrar por estado, categoría y prioridad, cambiar el orden por fecha y restablecer los filtros.
- Persistencia local de tareas, pestaña activa, filtros y ajustes de personalización. Las tareas de ejemplo se cargan en el primer uso. Al detectar datos de tareas ilegibles, se muestran los registros válidos y se conservan los originales.
- Perfil visual con nombre de hasta 20 caracteres y foto PNG o JPG de hasta 5 MB. Los cambios del perfil se reflejan en el encabezado.
- Frase escrita por la persona o aleatoria mediante Positive API. Su visibilidad se controla desde **Personalizar mi espacio**.
- Diseño adaptable en las cinco pestañas, con cinco paletas de color y apariencia clara, oscura o automática. El tema y la apariencia se guardan en el navegador.
- Modo de organización para mover las secciones del inicio mediante arrastre o flechas. Si hay un orden pendiente al salir, se puede guardar, descartar o seguir organizando.

### Organización de las tareas

- **Categorías:** Trabajo, Personal, Estudio, Salud y Ocio.
- **Prioridades:** Alta, Media y Baja.
- **Estados:** Pendiente y Completada.

### Funcionalidades previstas

- Desarrollo del backend y conexión con una base de datos SQL.

## 💻 Tecnologías

Las tecnologías se incorporarán según los objetivos de cada sprint.

| Tecnología | Uso previsto |
|---|---|
| HTML5 | Estructura de la interfaz |
| CSS3 | Estilos y presentación visual |
| Bootstrap 5.3 | Diseño y componentes de interfaz |
| JavaScript | Interactividad y manipulación del DOM |
| localStorage | Persistencia de tareas y preferencias en el navegador |
| SweetAlert2 | Alertas y mensajes de interacción |
| Positive API | Obtención de frases aleatorias en español |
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
│   ├── frase.js
│   ├── index.js
│   ├── organizacion.js
│   ├── perfil.js
│   ├── personalizacion.js
│   └── taskManager.js
├── index.html
└── README.md
```

## 🚀 Instalación y ejecución

1. Clona el repositorio con este comando.

   ```bash
   git clone https://github.com/alexandradelvalle/mi-planificador-de-tareas.git
   ```

2. Abre la carpeta del proyecto en Visual Studio Code.

3. Abre `index.html` en el navegador para visualizar la aplicación.

Bootstrap, Bootstrap Icons, SweetAlert2 y la tipografía Inter se cargan desde servicios externos. La opción de obtener una frase aleatoria también requiere conexión a internet.

## 📌 Estado del proyecto

El planificador incluye la gestión de tareas, las vistas de calendario y día y la personalización local. La interfaz se adapta a pantallas de escritorio y móviles y aplica el tema y la apariencia elegidos en todas las vistas.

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
| 🚀 Planificador web | [Ver demo](https://mi-planificador-de-tareas.vercel.app) |

---


<p align="center">Diseño regido por el principio de: <em>Mi espacio, mis reglas. Una forma de organizar el mundo a mi manera. ✿</em></p>
