# ADA — Aplicación Didáctica de Aprendizaje

<p align="center">
  Plataforma educativa web gamificada para el aprendizaje de
  <strong>Derechos y Dignidad de las Mujeres</strong>.
</p>

https://github.com/user-attachments/assets/2e0d2892-24a9-4bde-b13f-502e83e3fbc7


## 📌 Índice

1. [Sobre ADA](#-sobre-ada)
2. [Usuarios de la plataforma](#-usuarios-de-la-plataforma)
3. [Estado actual del proyecto](#-estado-actual-del-proyecto)
4. [Funcionalidades principales](#-funcionalidades-principales)
5. [Tecnologías utilizadas](#-tecnologías-utilizadas)
6. [Requisitos](#-requisitos)
7. [Instalación y ejecución local](#-instalación-y-ejecución-local)
8. [Compilar para producción](#-compilar-para-producción)
9. [Arquitectura general](#-arquitectura-general)
10. [Flujo principal del estudiante](#-flujo-principal-del-estudiante)
11. [Roles y control de acceso](#-roles-y-control-de-acceso)
12. [Diseño e identidad visual](#-diseño-e-identidad-visual)
13. [Gamificación y progreso](#-gamificación-y-progreso)
14. [Alcance del MVP](#-alcance-del-mvp)
15. [Problema abordado](#-problema-abordado)
16. [Propuesta de valor](#-propuesta-de-valor)
17. [Objetivos del proyecto](#-objetivos-del-proyecto)
18. [Equipo E'404](#-equipo-e404)

---

# 🌟 Sobre ADA

**ADA (Aplicación Didáctica de Aprendizaje)** es una plataforma educativa web gamificada desarrollada por el equipo **E'404** en el marco del **Hackathon Nicaragua 2026**, Categoría Aficionado.

Su propósito es transformar los contenidos de la asignatura **Derechos y Dignidad de las Mujeres** en experiencias educativas digitales mediante:

- contenidos guiados;
- actividades interactivas;
- minijuegos;
- retroalimentación inmediata;
- puntuaciones;
- insignias;
- seguimiento del progreso.

ADA busca complementar el proceso de enseñanza tradicional mediante una experiencia más interactiva, visual y participativa.

El nombre **ADA** también hace referencia a **Ada Lovelace**, pionera de la programación, relacionando su legado con los principios de innovación, educación e igualdad que orientan el proyecto.

---

# 👥 Usuarios de la plataforma

ADA contempla cuatro perfiles principales.

## 👧 Estudiante

Puede:

- iniciar sesión con una cuenta institucional;
- seleccionar su grado;
- consultar contenidos educativos;
- acceder a las unidades correspondientes a su grado;
- realizar actividades y minijuegos;
- recibir retroalimentación inmediata;
- acumular puntos;
- obtener insignias;
- consultar su progreso;
- configurar aspectos básicos de su perfil.

---

## 👩‍🏫 Docente

Puede:

- acceder a su panel docente;
- consultar los grupos que tiene asignados;
- visualizar estudiantes pertenecientes a sus grupos;
- consultar el progreso de sus estudiantes;
- revisar actividades realizadas;
- consultar resultados de minijuegos;
- identificar avances generales del grupo.

---

## 🛠️ Administrador

Puede:

- revisar solicitudes de nuevas cuentas;
- aprobar o rechazar usuarios;
- gestionar estudiantes y docentes;
- crear grupos;
- asignar docentes a grupos;
- asociar estudiantes con sus grupos correspondientes;
- consultar información institucional de la plataforma.

---

## 🔎 Auditor

Dispone de un módulo institucional de **solo lectura**.

Puede:

- consultar eventos del sistema;
- revisar actividad institucional;
- visualizar solicitudes pendientes;
- filtrar registros;
- consultar detalles de eventos;
- exportar registros de auditoría.

El auditor **no puede modificar, aprobar, eliminar ni editar información del sistema**.

---

# 🚧 Estado actual del proyecto

El MVP funcional de ADA se concentra actualmente en los siguientes grados:

- **4.º grado**
- **5.º grado**
- **6.º grado**

La arquitectura de la plataforma contempla posteriormente la ampliación de contenidos hasta:

- 7.º grado
- 8.º grado
- 9.º grado
- 10.º grado
- 11.º grado

> Los grados que todavía no poseen contenido educativo implementado permanecen bloqueados dentro de la interfaz.

---

# ✨ Funcionalidades principales

## 🎓 Experiencia del estudiante

- Autenticación mediante Supabase.
- Selección de grado.
- Navegación curricular.
- Contenidos organizados por unidades.
- Contenidos organizados por competencias.
- Actividades interactivas.
- Minijuegos educativos.
- Retroalimentación inmediata.
- Resultados de actividades.
- Registro de progreso.
- Sistema de puntos.
- Sistema de insignias.
- Perfil de progreso.
- Navegación responsiva.
- Acompañamiento mediante la mascota **Adi**.

---

## 🎮 Minijuegos

ADA utiliza diferentes mecánicas de juego según el contenido educativo.

Entre las dinámicas implementadas o contempladas se encuentran:

- selección de respuestas;
- resolución de situaciones;
- trivia contextualizada;
- completar frases;
- actividades de asociación;
- actividades de decisión;
- juegos de lógica;
- coloreado interactivo;
- actividades de arrastrar y soltar;
- desafíos relacionados con derechos, respeto, convivencia y cultura de paz.

Los minijuegos se organizan según:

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
| Build | Vite |
| Estilos | Tailwind CSS v3 |
| Enrutamiento | React Router |
| Tipo de Router | HashRouter |
| Backend | Supabase |
| Base de datos | PostgreSQL mediante Supabase |
| Autenticación | Supabase Auth |
| Seguridad | Row Level Security (RLS) |
| Hosting | Hostinger |
| Control de versiones | Git |
| Repositorio | GitHub |
| Diseño UI/UX | Figma |
| Gestión del proyecto | Trello |

---

# ⚙️ Requisitos

Antes de ejecutar el proyecto localmente debes tener instalado:

- Node.js
- npm
- Git

Puedes verificarlo desde la terminal con:

```bash
node -v
npm -v
git --version
```

También necesitas acceso a un proyecto de **Supabase** configurado para ADA.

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

Las dependencias declaradas en `package.json` se instalarán automáticamente.

---

## 4. Configurar variables de entorno

Crea un archivo:

```text
.env
```

en la raíz del proyecto.

Agrega las variables correspondientes a Supabase:

```env
VITE_SUPABASE_URL=TU_URL_DE_SUPABASE
VITE_SUPABASE_ANON_KEY=TU_CLAVE_PUBLICA_DE_SUPABASE
```

> ⚠️ No publiques claves privadas, contraseñas ni archivos `.env` dentro del repositorio.

El archivo `.env` debe permanecer incluido en `.gitignore`.

---

## 5. Iniciar el servidor de desarrollo

Ejecuta:

```bash
npm run dev
```

Vite mostrará una dirección similar a:

```text
http://localhost:5173/
```

Abre esa dirección desde tu navegador.

---

# 🏗️ Compilar para producción

Para generar la versión de producción:

```bash
npm run build
```

Vite generará la carpeta:

```text
dist/
```

---

## Probar la compilación localmente

```bash
npm run preview
```

---

# 🗂️ Arquitectura general

La estructura principal del proyecto sigue aproximadamente la siguiente organización:

```text
ProyectoADA/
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
│   │   └── recursos visuales
│   │
│   ├── components/
│   │   └── layout/
│   │       └── GameLayout.jsx
│   │
│   ├── features/
│   │   ├── auth/
│   │   ├── admin/
│   │   ├── catalog/
│   │   ├── games/
│   │   └── progreso/
│   │
│   ├── lib/
│   │   └── supabaseClient.js
│   │
│   └── utils/
│       ├── grados.js
│       └── progresoLocal.js
│
├── docs/
│
├── .env
├── .gitignore
├── package.json
├── tailwind.config.js
├── vite.config.js
└── README.md
```

> La estructura puede cambiar conforme evolucione el MVP.

---

# 🧭 Flujo principal del estudiante

El flujo principal de navegación del estudiante es:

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
Unidades del grado
        ↓
Contenido educativo
        ↓
Actividad / Minijuego
        ↓
Resultado
        ↓
Registro del progreso
        ↓
Puntos e insignias
        ↓
Mis logros
```

---

# 🔐 Roles y control de acceso

ADA utiliza autenticación mediante **Supabase Auth**.

Después de iniciar sesión, la plataforma consulta el perfil asociado al usuario y valida su tipo.

Los principales roles son:

```text
ESTUDIANTE
DOCENTE
ADMINISTRADOR
AUDITOR
```

Cada rol dispone de rutas y funcionalidades diferentes.

Ejemplo:

```text
ESTUDIANTE
   ↓
/seleccionGrado
   ↓
/contenido
   ↓
/juegos
   ↓
/logros
```

```text
DOCENTE
   ↓
/panelDocente
```

```text
ADMINISTRADOR
   ↓
/panelAdmin
```

```text
AUDITOR
   ↓
/auditoria
```

La base de datos utiliza políticas **Row Level Security (RLS)** para limitar el acceso a la información según el usuario autenticado.

---

# 🎨 Diseño e identidad visual

ADA cuenta con un sistema de identidad propio diseñado para mantener una experiencia:

- educativa;
- amigable;
- accesible;
- moderna;
- consistente;
- orientada a estudiantes.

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

### Corrección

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

ADA utiliza principalmente:

### Poppins

Utilizada para:

- títulos;
- encabezados;
- botones;
- acciones;
- elementos destacados.

### Atkinson Hyperlegible

Utilizada para:

- contenidos;
- instrucciones;
- lectura;
- mensajes;
- retroalimentación.

---

# 🤖 Adi — Guía virtual de ADA

**Adi** es la mascota y acompañante virtual de ADA.

Su función dentro de la experiencia no es únicamente decorativa.

Adi proporciona:

- mensajes de bienvenida;
- orientación;
- pistas;
- recordatorios;
- retroalimentación positiva;
- acompañamiento durante actividades;
- motivación para continuar aprendiendo.

Ejemplo:

> **Adi te acompaña:**  
> “Lee con calma, piensa en lo que aprendiste y después elige una actividad para practicar.”

---

# 🏆 Gamificación y progreso

ADA incorpora un sistema básico de gamificación para aumentar la participación del estudiante.

Incluye:

- actividades completadas;
- minijuegos;
- puntos;
- insignias;
- progreso por unidad;
- progreso por grado;
- retroalimentación inmediata.

El progreso se relaciona con el estudiante autenticado.

---

## Flujo de progreso

```text
Estudiante realiza actividad
            ↓
Se evalúa el resultado
            ↓
Se registra progreso
            ↓
Se actualiza puntuación
            ↓
Puede obtener una insignia
            ↓
Se actualiza "Mi aprendizaje"
            ↓
Se actualiza "Mis logros"
```

---

# 🏅 Insignias

Las insignias representan logros obtenidos durante el aprendizaje.

Algunos ejemplos contemplados dentro de la plataforma son:

- Escudo Digital
- Guardián de mi Cuerpo
- Detective del Buen Trato
- Campeón del Respeto
- Estrella de la Igualdad
- Escudo de la Verdad
- Corazón Empático

Las insignias obtenidas se almacenan y posteriormente pueden visualizarse desde **Mis logros**.

---

# 📊 Panel docente

El docente cuenta con un panel independiente para realizar seguimiento de sus grupos.

Puede consultar:

- estudiantes registrados;
- grupo asignado;
- progreso general;
- minijuegos realizados;
- actividades finalizadas;
- última actividad registrada.

La información mostrada depende de los grupos asignados al docente autenticado.

---

# 🛠️ Panel administrativo

El administrador gestiona el funcionamiento institucional básico de ADA.

Entre sus funciones se encuentran:

- aprobar cuentas;
- rechazar solicitudes;
- consultar usuarios pendientes;
- crear grupos;
- asociar grados;
- asignar docentes;
- consultar códigos de acceso;
- gestionar relaciones entre estudiantes, docentes y grupos.

---

# 🔎 Auditoría

ADA dispone de un módulo de auditoría institucional.

El módulo permite consultar:

- eventos registrados;
- usuarios relacionados con los eventos;
- acciones realizadas;
- fecha y hora;
- módulo asociado;
- solicitudes pendientes.

El auditor puede aplicar filtros y exportar registros.

> El módulo de auditoría funciona exclusivamente en modo de **solo lectura**.

---

# 🚀 Alcance del MVP

## ✅ Incluido actualmente

- 🌐 Plataforma web responsiva.
- 🔐 Autenticación.
- 👥 Control de acceso por roles.
- 📚 Navegación por grados y unidades.
- 📖 Contenido educativo.
- 🎮 Minijuegos.
- 📝 Actividades interactivas.
- 💬 Retroalimentación inmediata.
- ⭐ Sistema de puntos.
- 🏅 Sistema de insignias.
- 📊 Registro de progreso.
- 👧 Perfil del estudiante.
- 👩‍🏫 Panel docente.
- 🛠️ Panel administrativo.
- 🔎 Auditoría.
- 🗃️ Integración con Supabase.
- 🛡️ Políticas RLS.
- 🎨 Sistema visual ADA.
- 🤖 Mascota educativa Adi.

---

## 🚫 Fuera del alcance actual

El MVP no contempla actualmente:

- aplicación móvil nativa Android;
- aplicación móvil nativa iOS;
- integración directa con sistemas administrativos del MINED;
- personalización educativa mediante inteligencia artificial;
- analítica educativa avanzada;
- cobertura completa de todos los contenidos de 4.º a 11.º grado;
- funcionamiento completamente offline.

---

# 🎯 Problema abordado

La incorporación de contenidos relacionados con los **Derechos y Dignidad de las Mujeres** genera la oportunidad de disponer de herramientas digitales que complementen los métodos tradicionales de enseñanza.

Entre las situaciones identificadas se encuentran:

- recursos interactivos especializados limitados;
- predominio de metodologías basadas en lectura;
- menor participación ante contenidos teóricos extensos;
- necesidad de recursos digitales complementarios;
- necesidad de seguimiento del aprendizaje;
- necesidad de retroalimentación inmediata.

ADA busca contribuir mediante una experiencia educativa digital más participativa.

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
Retroalimentación
        +
Seguimiento del progreso
        +
Acceso web
```

para ofrecer una herramienta complementaria destinada tanto a estudiantes como a docentes.

---

## Para estudiantes

> Aprende sobre tus derechos mediante contenidos, actividades y minijuegos mientras avanzas a tu propio ritmo.

---

## Para docentes

> Utiliza ADA como recurso digital complementario para acompañar el aprendizaje y consultar el progreso de tus estudiantes.

---

## Para instituciones

> Plataforma web centralizada con autenticación, gestión de grupos, seguimiento y auditoría institucional.

---

# 🎯 Objetivos del proyecto

## Objetivo general

Desarrollar una plataforma educativa web gamificada que facilite el aprendizaje de contenidos relacionados con los **Derechos y Dignidad de las Mujeres** mediante experiencias interactivas adaptadas al nivel educativo de los estudiantes.

---

## Objetivos específicos

1. Diseñar una experiencia de usuario clara, accesible y coherente para estudiantes y docentes.

2. Organizar contenidos educativos según grado, unidad y competencia.

3. Incorporar actividades y minijuegos como mecanismos de práctica y refuerzo.

4. Implementar un sistema de progreso, puntuación e insignias.

5. Facilitar al docente la consulta del avance de sus estudiantes.

6. Implementar controles de acceso diferenciados según el rol del usuario.

7. Mantener un registro institucional mediante un módulo de auditoría de solo lectura.

---

# 🧠 Ejes estratégicos de desarrollo

## 🎨 1. Usabilidad y UX/UI

Diseñar una interfaz:

- limpia;
- intuitiva;
- accesible;
- responsiva;
- coherente con la identidad ADA.

---

## 💻 2. Ingeniería de Software

Construir una arquitectura web funcional que permita:

- autenticación;
- persistencia de información;
- gestión de roles;
- progreso;
- actividades;
- minijuegos;
- administración institucional.

---

## 📖 3. Impacto didáctico

Transformar contenidos educativos en:

- situaciones;
- retos;
- actividades;
- juegos;
- reflexión;
- retroalimentación.

---

# 🗃️ Documentación adicional

La documentación estratégica y de investigación del proyecto puede mantenerse separada del README principal.

Se recomienda utilizar:

```text
docs/
├── planteamiento-problema.md
├── propuesta-valor.md
├── buyer-personas.md
├── objetivos-smart.md
├── matriz-competitiva.md
├── arquitectura.md
└── manual-marca.md
```

Esto permite mantener el README enfocado principalmente en el producto y su funcionamiento.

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



<p align="center">
  <strong>ADA — Aprender también significa conocer y ejercer nuestros derechos.</strong>
</p>
