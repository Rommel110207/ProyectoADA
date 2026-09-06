# ADA — Aplicación Didáctica de Aprendizaje

<p align="center">
  <strong>Plataforma educativa web gamificada para el aprendizaje de Derechos y Dignidad de las Mujeres.</strong>
</p>

<p align="center">
  Desarrollada por el equipo <strong>E'404</strong> para el Hackathon Nicaragua 2026.
</p>

---

## 🎥 Vista previa

Demostración de la plataforma ADA:

https://github.com/user-attachments/assets/2e0d2892-24a9-4bde-b13f-502e83e3fbc7

---

# 📌 Índice

1. [Sobre ADA](#-sobre-ada)
2. [Estado actual del proyecto](#-estado-actual-del-proyecto)
3. [Usuarios de la plataforma](#-usuarios-de-la-plataforma)
4. [Funcionalidades principales](#-funcionalidades-principales)
5. [Tecnologías utilizadas](#-tecnologías-utilizadas)
6. [Arquitectura general](#-arquitectura-general)
7. [Arquitectura por capas](#-arquitectura-por-capas)
8. [Sistema de minijuegos](#-sistema-de-minijuegos)
9. [Persistencia de datos](#-persistencia-de-datos)
10. [Roles y control de acceso](#-roles-y-control-de-acceso)
11. [Seguridad](#-seguridad)
12. [Instalación y ejecución local](#-instalación-y-ejecución-local)
13. [Scripts disponibles](#-scripts-disponibles)
14. [Compilación para producción](#-compilación-para-producción)
15. [Enrutamiento](#-enrutamiento)
16. [Flujo principal del estudiante](#-flujo-principal-del-estudiante)
17. [Gamificación y progreso](#-gamificación-y-progreso)
18. [Panel docente](#-panel-docente)
19. [Panel administrativo](#-panel-administrativo)
20. [Auditoría](#-auditoría)
21. [Diseño e identidad visual](#-diseño-e-identidad-visual)
22. [Adi — Guía virtual](#-adi--guía-virtual)
23. [Alcance del MVP](#-alcance-del-mvp)
24. [Documentación adicional](#-documentación-adicional)
25. [Equipo E'404](#-equipo-e404)

---

# 🌟 Sobre ADA

**ADA (Aplicación Didáctica de Aprendizaje)** es una plataforma educativa web gamificada desarrollada por el equipo **E'404** en el marco del **Hackathon Nicaragua 2026**, Categoría Aficionado.

Su propósito es transformar los contenidos de la asignatura **Derechos y Dignidad de las Mujeres** en experiencias educativas digitales, interactivas y adaptadas al nivel de los estudiantes.

ADA integra:

- contenidos educativos guiados;
- unidades organizadas por grado;
- competencias;
- actividades interactivas;
- minijuegos educativos;
- retroalimentación inmediata;
- sistema de puntuación;
- insignias;
- seguimiento del progreso;
- acompañamiento mediante la mascota **Adi**.

La plataforma busca complementar los métodos tradicionales de enseñanza mediante una experiencia más participativa, visual, accesible y gamificada.

El nombre **ADA** también hace referencia a **Ada Lovelace**, pionera de la programación, relacionando su legado con los principios de innovación, educación e igualdad presentes en el proyecto.

---

# 🚧 Estado actual del proyecto

ADA se encuentra actualmente en fase de **MVP funcional**.

Los contenidos implementados se concentran en:

- **4.º grado**
- **5.º grado**
- **6.º grado**

La arquitectura permite ampliar progresivamente la plataforma a:

- 7.º grado
- 8.º grado
- 9.º grado
- 10.º grado
- 11.º grado

Los grados todavía no implementados pueden permanecer bloqueados dentro de la interfaz hasta que sus contenidos estén disponibles.

---

# 👥 Usuarios de la plataforma

ADA contempla cuatro tipos principales de usuarios.

## 👧 Estudiante

El estudiante puede:

- iniciar sesión;
- seleccionar su grado;
- consultar su contenido educativo;
- acceder a las unidades correspondientes;
- realizar actividades;
- participar en minijuegos;
- recibir retroalimentación;
- acumular puntos;
- obtener insignias;
- consultar su progreso;
- revisar sus actividades;
- acceder a sus logros;
- configurar elementos básicos de su perfil.

---

## 👩‍🏫 Docente

El docente puede:

- iniciar sesión desde su portal;
- acceder al panel docente;
- consultar sus grupos asignados;
- visualizar a sus estudiantes;
- revisar progreso general;
- consultar actividades realizadas;
- consultar minijuegos completados;
- identificar estudiantes con menor avance;
- acompañar el proceso de aprendizaje.

---

## 🛠️ Administrador

El administrador puede:

- revisar solicitudes de usuarios;
- aprobar cuentas;
- rechazar solicitudes;
- consultar estudiantes y docentes;
- crear grupos;
- asociar grados;
- asignar docentes a grupos;
- asociar estudiantes;
- consultar códigos de acceso;
- gestionar información institucional.

---

## 🔎 Auditor

El auditor dispone de un módulo institucional de **solo lectura**.

Puede:

- consultar registros de auditoría;
- revisar acciones realizadas en el sistema;
- consultar usuarios relacionados con eventos;
- visualizar fecha y hora;
- consultar solicitudes pendientes;
- aplicar filtros;
- revisar detalles de eventos.

El auditor no puede:

- modificar registros;
- aprobar usuarios;
- eliminar información;
- editar contenido;
- alterar configuraciones administrativas.

---

# ✨ Funcionalidades principales

## 🎓 Experiencia del estudiante

- Autenticación mediante Supabase Auth.
- Selección de grado.
- Navegación por unidades.
- Contenidos organizados por competencias.
- Minijuegos educativos.
- Actividades interactivas.
- Retroalimentación inmediata.
- Registro de resultados.
- Registro del progreso.
- Sistema de puntos.
- Sistema de insignias.
- Vista de actividades.
- Vista de logros.
- Perfil del estudiante.
- Interfaz responsiva.
- Acompañamiento mediante Adi.

---

## 🎮 Mecánicas de minijuegos

Entre las mecánicas utilizadas por ADA se encuentran:

- trivia;
- verdadero o falso;
- sopa de letras;
- completar frases;
- palabra oculta;
- asociación de conceptos;
- clasificación;
- ordenamiento;
- memoria;
- laberintos;
- rompecabezas;
- coloreado interactivo;
- toma de decisiones;
- actividades de reflexión;
- actividades relacionadas con respeto, derechos, igualdad, convivencia y cultura de paz.

Los juegos se organizan curricularmente de la siguiente manera:

```text
Grado
   ↓
Unidad
   ↓
Competencia
   ↓
Contenido
   ↓
Actividad / Minijuego
```

---

# 💻 Tecnologías utilizadas

| Área | Tecnología |
|---|---|
| Lenguaje | JavaScript |
| Frontend | React |
| Entorno | Node.js |
| Build Tool | Vite |
| Estilos | Tailwind CSS v3 |
| Enrutamiento | React Router |
| Router | HashRouter |
| Backend | Supabase |
| Base de datos | PostgreSQL |
| Autenticación | Supabase Auth |
| Seguridad | Row Level Security (RLS) |
| Control de versiones | Git |
| Repositorio | GitHub |
| Diseño UI/UX | Figma |
| Gestión del proyecto | Trello |
| Despliegue previsto | Hostinger |

---

# 🗂️ Arquitectura general

La estructura principal actual del proyecto sigue aproximadamente la siguiente organización:

```text
ProyectoADA/
│
├── dist/
│
├── docs/
│
├── node_modules/
│
├── public/
│
├── src/
│   │
│   ├── app/
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   ├── seleccionAcceso.jsx
│   │   ├── login.jsx
│   │   ├── registro.jsx
│   │   ├── seleccionGrado.jsx
│   │   ├── RutaAprendizaje.jsx
│   │   ├── ContenidoEducativo.jsx
│   │   ├── resultadoActividad.jsx
│   │   ├── perfilProgreso.jsx
│   │   ├── perfilUsuario.jsx
│   │   ├── panelDocente.jsx
│   │   ├── panelAdmin.jsx
│   │   └── auditoria.jsx
│   │
│   ├── assets/
│   │   ├── logo-ada-horizontal.svg
│   │   ├── adi_saludando.svg
│   │   ├── adi_idea.svg
│   │   └── otros recursos visuales
│   │
│   ├── components/
│   │   └── layout/
│   │       └── GameLayout.jsx
│   │
│   ├── features/
│   │   │
│   │   ├── auth/
│   │   ├── admin/
│   │   ├── catalog/
│   │   │
│   │   ├── games/
│   │   │   ├── components/
│   │   │   │   ├── 4to/
│   │   │   │   ├── 5to/
│   │   │   │   ├── 6to/
│   │   │   │   ├── TriviaJuego.jsx
│   │   │   │   ├── VerdaderoFalso.jsx
│   │   │   │   ├── SopaDeLetras.jsx
│   │   │   │   ├── CompletarFrase.jsx
│   │   │   │   └── otros componentes
│   │   │   │
│   │   │   ├── gameService.js
│   │   │   ├── MisActividades.jsx
│   │   │   └── registroJuegos.js
│   │   │
│   │   ├── gamification/
│   │   ├── progress/
│   │   └── teacher/
│   │
│   ├── lib/
│   │   └── supabaseClient.js
│   │
│   ├── styles/
│   │
│   └── utils/
│       ├── grados.js
│       └── progresoLocal.js
│
├── .env
├── .gitignore
├── .oxlintrc.json
├── index.html
├── package-lock.json
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
└── README.md
```

> La estructura puede continuar evolucionando durante el desarrollo del MVP.

---

# 🧱 Arquitectura por capas

ADA separa las responsabilidades principales de la aplicación para evitar concentrar toda la lógica dentro de los componentes visuales.

El flujo general puede representarse así:

```text
Interfaz React
      ↓
Vistas y componentes
      ↓
Servicios por funcionalidad
      ↓
Supabase JavaScript Client
      ↓
Supabase Auth / RPC / PostgreSQL
      ↓
RLS y restricciones de base de datos
```

---

## Interfaz

Los componentes React se encargan principalmente de:

- mostrar información;
- capturar interacciones;
- manejar estados visuales;
- presentar errores amigables;
- ejecutar navegación;
- iniciar operaciones mediante servicios.

---

## Servicios

Las consultas y operaciones de datos se concentran en servicios organizados por funcionalidad.

Ejemplos:

```text
authService
adminService
catalogoService
gameService
servicios de progreso
servicios docentes
```

Esta separación permite mantener independencia entre:

```text
Presentación
+
Lógica de aplicación
+
Acceso a datos
```

---

# 🎮 Sistema de minijuegos

ADA utiliza un sistema centralizado para relacionar las rutas de juegos con sus componentes React.

El archivo:

```text
src/features/games/registroJuegos.js
```

contiene el registro de minijuegos disponibles.

Ejemplo conceptual:

```javascript
'4to': {
  'colorear-igualdad': ColorearIgualdad,
  'memoria-derechos': MemoriaDerechos,
  'laberinto-paz': LaberintoPaz
}
```

La aplicación utiliza una ruta general:

```text
/juegos/:grado/:juegoId
```

Por ejemplo:

```text
/juegos/4to/memoria-derechos
```

`GameLayout` identifica el grado y el identificador del juego y carga dinámicamente el componente correspondiente.

Este enfoque evita crear una ruta independiente para cada minijuego.

---

## Compatibilidad con rutas anteriores

El registro puede mantener alias temporales para evitar romper registros almacenados anteriormente.

Ejemplo:

```javascript
'memoria-derechos': MemoriaDerechos,
'memoria-leyes': MemoriaDerechos
```

De esta forma, ambos identificadores pueden cargar el mismo juego mientras se normalizan los registros existentes.

---

# 🗄️ Persistencia de datos

ADA utiliza **Supabase** como backend y **PostgreSQL** como sistema de gestión de base de datos.

De forma general, la información manejada se relaciona mediante entidades como:

```text
Usuario
   ↓
Estudiante / Docente
   ↓
Grupo
   ↓
Grado
   ↓
Unidad
   ↓
Competencia
   ↓
Contenido
   ↓
Minijuego
   ↓
Progreso del estudiante
   ↓
Insignias obtenidas
```

Supabase Auth administra la identidad del usuario autenticado.

Las tablas de negocio almacenan información relacionada con:

- usuarios;
- perfiles;
- estudiantes;
- docentes;
- grupos;
- grados;
- unidades;
- competencias;
- contenidos;
- minijuegos;
- progreso;
- insignias;
- registros institucionales.

---

# 🔐 Roles y control de acceso

ADA utiliza **Supabase Auth** para autenticar usuarios.

Después del inicio de sesión, la aplicación consulta el perfil correspondiente y determina el tipo de usuario.

Los roles principales son:

```text
ESTUDIANTE
DOCENTE
ADMINISTRADOR
AUDITOR
```

Cada tipo de usuario dispone de rutas y permisos diferentes.

---

## Estudiante

```text
Inicio de sesión
      ↓
Selección de grado
      ↓
Mi aprendizaje
      ↓
Contenido
      ↓
Minijuegos
      ↓
Mis logros
```

---

## Docente

```text
Inicio de sesión
      ↓
Panel docente
      ↓
Grupos
      ↓
Estudiantes
      ↓
Progreso
```

---

## Administrador

```text
Inicio de sesión
      ↓
Panel administrativo
      ↓
Solicitudes
      ↓
Usuarios
      ↓
Grupos
      ↓
Asignaciones
```

---

## Auditor

```text
Inicio institucional
      ↓
Auditoría
      ↓
Consulta de eventos
```

El auditor únicamente dispone de operaciones de lectura.

---

# 🛡️ Seguridad

ADA utiliza diferentes mecanismos para proteger la información y limitar las operaciones disponibles.

---

## 🔑 Autenticación

La autenticación se realiza mediante:

```text
Supabase Auth
```

Las contraseñas no son almacenadas ni procesadas manualmente por el frontend.

---

## 🧱 Row Level Security

PostgreSQL y Supabase utilizan políticas **Row Level Security (RLS)**.

Estas políticas permiten restringir el acceso a datos según el usuario autenticado.

Ejemplos:

- un estudiante consulta únicamente su propio progreso;
- un docente consulta estudiantes pertenecientes a sus grupos;
- un usuario sin permisos no puede realizar operaciones administrativas;
- el auditor dispone únicamente de funciones de lectura.

La seguridad no depende únicamente de ocultar opciones dentro de la interfaz.

---

## 🔐 Variables de entorno

Las variables necesarias para conectar el frontend con Supabase se mantienen en:

```text
.env
```

Ejemplo:

```env
VITE_SUPABASE_URL=TU_URL_DE_SUPABASE
VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA_DE_SUPABASE
```

El archivo `.env` debe estar incluido en `.gitignore`.

> Nunca se deben publicar contraseñas, claves privadas ni la clave `service_role` dentro del frontend o del repositorio.

---

## 🧹 Validación de entradas

Los datos recibidos mediante formularios deben validarse antes de ser procesados.

Entre las validaciones utilizadas o contempladas se encuentran:

- campos obligatorios;
- formatos de correo;
- longitudes máximas;
- conversión segura de identificadores numéricos;
- normalización de texto;
- restricción de caracteres según el tipo de campo.

React escapa automáticamente los valores insertados mediante JSX.

Por esta razón se evita ejecutar contenido ingresado por usuarios como HTML.

También se evita el uso innecesario de:

```text
dangerouslySetInnerHTML
innerHTML
eval()
new Function()
document.write()
```

---

## ⚠️ Manejo controlado de excepciones

Las operaciones asíncronas se manejan mediante bloques:

```javascript
try {
  // operación
} catch (error) {
  // tratamiento controlado
}
```

Los errores técnicos procedentes de:

- PostgreSQL;
- Supabase;
- RLS;
- RPC;
- servicios internos;

no deben mostrarse directamente al usuario.

En su lugar, la interfaz utiliza mensajes comprensibles como:

```text
No se pudo completar la operación.
Inténtalo nuevamente.
```

Durante el desarrollo, los detalles técnicos pueden registrarse en consola para facilitar la depuración.

---

## Consultas

El frontend utiliza el cliente oficial de Supabase.

Ejemplo:

```javascript
const { data, error } = await supabase
  .from('progresoestudiante')
  .select('*');
```

No se construyen consultas SQL concatenando directamente valores introducidos por el usuario desde los componentes React.

---

# ⚙️ Requisitos

Antes de ejecutar ADA localmente debes tener instalado:

- Node.js
- npm
- Git

Puedes verificar las versiones mediante:

```bash
node -v
npm -v
git --version
```

También necesitas acceso a un proyecto Supabase configurado para ADA.

---

# ⚡ Instalación y ejecución local

## 1. Clonar el repositorio

```bash
git clone https://github.com/Rommel110207/ProyectoADA.git
```

---

## 2. Entrar al proyecto

```bash
cd ProyectoADA
```

---

## 3. Instalar dependencias

```bash
npm install
```

Las dependencias especificadas en `package.json` se instalarán automáticamente.

---

## 4. Configurar variables de entorno

Crear un archivo:

```text
.env
```

en la raíz del proyecto.

Agregar:

```env
VITE_SUPABASE_URL=TU_URL_DE_SUPABASE
VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA_DE_SUPABASE
```

> El archivo `.env` no debe subirse al repositorio.

---

## 5. Ejecutar en modo desarrollo

```bash
npm run dev
```

Vite mostrará una URL similar a:

```text
http://localhost:5173/
```

Abre la dirección desde un navegador web.

---

# 📜 Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm install` | Instala las dependencias |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm run build` | Genera la compilación para producción |
| `npm run preview` | Previsualiza la compilación generada |

---

# 🏗️ Compilación para producción

Para generar la versión optimizada:

```bash
npm run build
```

Vite genera:

```text
dist/
```

La carpeta `dist` contiene los archivos estáticos preparados para despliegue.

---

## Previsualizar la compilación

```bash
npm run preview
```

---

# 🧭 Enrutamiento

ADA utiliza **React Router** con `HashRouter`.

Ejemplos:

```text
/#/login
/#/seleccionGrado
/#/ruta-aprendizaje/4to
/#/juegos/4to/memoria-derechos
/#/perfil
/#/panelDocente
/#/panelAdmin
/#/auditoria
```

El uso de `HashRouter` permite manejar rutas del frontend sin requerir configuraciones adicionales de reescritura del servidor para cada dirección.

---

# 🧭 Flujo principal del estudiante

El flujo general es:

```text
Selección de acceso
        ↓
Inicio de sesión
        ↓
Validación del rol
        ↓
Selección de grado
        ↓
Mi aprendizaje
        ↓
Vista general
        ↓
Unidades
        ↓
Contenido educativo
        ↓
Actividad / Minijuego
        ↓
Resultado
        ↓
Registro de progreso
        ↓
Puntos e insignias
        ↓
Mis logros
```

---

# 🏆 Gamificación y progreso

ADA incorpora elementos de gamificación para reforzar la participación del estudiante.

Incluye:

- actividades completadas;
- minijuegos;
- puntuaciones;
- intentos;
- progreso por unidad;
- progreso por grado;
- insignias;
- retroalimentación inmediata.

---

## Flujo del progreso

```text
Estudiante realiza actividad
            ↓
Se evalúa el resultado
            ↓
Se registra progreso
            ↓
Se actualiza puntuación
            ↓
Se evalúa obtención de insignia
            ↓
Se actualiza Mi aprendizaje
            ↓
Se actualiza Mis logros
```

---

## 🏅 Insignias

Las insignias representan reconocimientos obtenidos durante las actividades.

Entre las contempladas se encuentran:

- Escudo Digital
- Guardián de mi Cuerpo
- Detective del Buen Trato
- Campeón del Respeto
- Estrella de la Igualdad
- Escudo de la Verdad
- Corazón Empático

Las insignias obtenidas pueden consultarse desde:

```text
Mis logros
```

---

# 👩‍🏫 Panel docente

El docente dispone de un panel independiente para consultar el avance de los estudiantes pertenecientes a sus grupos.

Puede visualizar:

- estudiantes registrados;
- grupos asignados;
- progreso global;
- minijuegos realizados;
- actividades completadas;
- última actividad;
- estado de avance.

La información se limita a los grupos asignados al docente autenticado.

---

# 🛠️ Panel administrativo

El administrador dispone de herramientas para gestionar la estructura institucional de ADA.

Funciones principales:

- consultar solicitudes pendientes;
- aprobar usuarios;
- rechazar solicitudes;
- consultar docentes;
- consultar estudiantes;
- crear grupos;
- asociar grados;
- asignar docentes;
- consultar códigos de acceso;
- gestionar relaciones entre grupos y usuarios.

---

# 🔎 Auditoría

ADA incluye un módulo institucional de auditoría.

Permite consultar:

- eventos registrados;
- usuario relacionado;
- acción realizada;
- fecha;
- hora;
- módulo relacionado;
- solicitudes pendientes.

El módulo está diseñado como:

```text
SOLO LECTURA
```

El auditor no puede modificar los datos observados.

---

# 🎨 Diseño e identidad visual

ADA utiliza un sistema visual propio para mantener una interfaz:

- educativa;
- accesible;
- moderna;
- amigable;
- consistente;
- adecuada para estudiantes.

---

## Paleta principal

| Uso | Color |
|---|---|
| Morado principal | `#5B2DBD` |
| Morado interactivo | `#7C4FFF` |
| Turquesa | `#18AFA5` |
| Amarillo de logro | `#FFC857` |
| Azul noche | `#202033` |
| Fondo principal | `#FFFFFF` |
| Fondo general | `#F5F4FE` |
| Fondo secundario | `#ECEAFD` |
| Texto principal | `#202033` |
| Texto secundario | `#6B667A` |

---

## Retroalimentación

### Éxito

```text
#237A45
#E8F7EE
```

### Error / corrección

```text
#C9363E
#FDECEC
```

### Advertencia

```text
#FFC857
#FFF4D6
```

### Información

```text
#087A75
#E6F7F5
```

---

## Tipografías

### Poppins

Se utiliza principalmente en:

- títulos;
- botones;
- encabezados;
- navegación;
- información destacada.

### Atkinson Hyperlegible

Se utiliza principalmente en:

- contenidos;
- instrucciones;
- lectura;
- mensajes;
- retroalimentación.

---

# 🤖 Adi — Guía virtual

**Adi** es la mascota y guía virtual de ADA.

Su función no es únicamente decorativa.

Adi participa en la experiencia mediante:

- mensajes de bienvenida;
- instrucciones;
- pistas;
- consejos;
- recordatorios;
- retroalimentación;
- motivación;
- acompañamiento durante las actividades.

Ejemplo:

> **Adi te acompaña:**  
> “Lee con calma, piensa en lo que aprendiste y después elige una actividad para practicar.”

---

# 🚀 Alcance del MVP

## ✅ Incluido actualmente

- Plataforma web.
- Diseño responsivo.
- Autenticación.
- Control de acceso por roles.
- Supabase Auth.
- PostgreSQL.
- RLS.
- Navegación por grados.
- Navegación por unidades.
- Contenido educativo.
- Competencias.
- Minijuegos.
- Actividades interactivas.
- Retroalimentación.
- Sistema de puntos.
- Insignias.
- Progreso del estudiante.
- Perfil de estudiante.
- Mis actividades.
- Mis logros.
- Panel docente.
- Panel administrativo.
- Módulo de auditoría.
- Sistema visual ADA.
- Mascota Adi.

---

## 🚫 Fuera del alcance actual

Actualmente el MVP no contempla:

- aplicación móvil nativa para Android;
- aplicación móvil nativa para iOS;
- integración directa con sistemas administrativos del MINED;
- personalización educativa mediante inteligencia artificial;
- analítica educativa avanzada;
- cobertura completa de 4.º a 11.º grado;
- funcionamiento completamente offline.

---

# 🎯 Objetivo general

Desarrollar una plataforma educativa web gamificada que facilite el aprendizaje de contenidos relacionados con los **Derechos y Dignidad de las Mujeres** mediante experiencias interactivas adaptadas al nivel educativo de los estudiantes.

---

# 🎯 Objetivos específicos

1. Diseñar una experiencia clara, accesible y coherente.

2. Organizar contenidos según grado, unidad y competencia.

3. Incorporar actividades y minijuegos como mecanismos de práctica.

4. Implementar progreso, puntuación e insignias.

5. Facilitar al docente el seguimiento de sus estudiantes.

6. Implementar controles de acceso diferenciados por rol.

7. Mantener registros institucionales mediante un módulo de auditoría.

8. Diseñar una arquitectura preparada para ampliar nuevos grados y minijuegos.

---

# 💡 Propuesta de valor

ADA combina:

```text
Contenido educativo
        +
Gamificación
        +
Minijuegos
        +
Retroalimentación inmediata
        +
Seguimiento
        +
Acceso web
```

para convertir contenidos educativos en experiencias interactivas y participativas.

---

## Para estudiantes

> Aprende sobre tus derechos mediante contenidos, actividades y minijuegos mientras avanzas a tu propio ritmo.

---

## Para docentes

> Utiliza ADA como recurso digital complementario para acompañar el aprendizaje y consultar el progreso de tus estudiantes.

---

## Para instituciones

> Plataforma centralizada con autenticación, administración, grupos, seguimiento y auditoría.

---

# 🗃️ Documentación adicional

La documentación estratégica, metodológica y de diseño se mantiene separada del README técnico.

La carpeta:

```text
docs/
```

puede contener documentos como:

```text
docs/
├── planteamiento-problema.md
├── propuesta-valor.md
├── buyer-personas.md
├── objetivos-smart.md
├── matriz-competitiva.md
├── arquitectura.md
├── seguridad.md
└── manual-marca.md
```

Esto permite mantener el README enfocado en la explicación técnica y funcional del sistema.

---

# 👥 Equipo E'404

**Proyecto:** ADA — Aplicación Didáctica de Aprendizaje  
**Evento:** Hackathon Nicaragua 2026  
**Categoría:** Aficionado  
**Equipo:** E'404

| Integrante | Rol |
|---|---|
| **Verónica Alonso** | Vocera |
| **Liliana Pérez** | Mercadóloga |
| **Dannia Pérez** | Diseño y Desarrollo |
| **Willian Pérez** | Desarrollo |
| **Rommel Muñoz** | Desarrollo |

---

<p align="center">
  <strong>ADA — Aprender también significa conocer y ejercer nuestros derechos.</strong>
</p>
