# 🚗 AutoGest - Sistema de Gestión de Mantenimiento Vehicular

<p align="center">
  <strong>Plataforma integral para el seguimiento, control y gestión del mantenimiento de tu flota vehicular.</strong>
</p>

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Tecnologías](#-tecnologías)
- [Requisitos Previos](#-requisitos-previos)
- [Instalación](#-instalación)
- [Configuración de Base de Datos](#-configuración-de-base-de-datos)
- [Ejecución del Proyecto](#-ejecución-del-proyecto)
- [Módulos del Sistema](#-módulos-del-sistema)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Configuración de Emails (Opcional)](#-configuración-de-emails-opcional)
- [Usuarios de Prueba](#-usuarios-de-prueba)

---

## 📖 Descripción

**AutoGest** es un sistema web diseñado para gestionar de forma integral el mantenimiento vehicular. Permite a los usuarios registrar vehículos, llevar un historial detallado de mantenimientos, recibir alertas automáticas preventivas y visualizar reportes estadísticos sobre los gastos y servicios realizados.

### Características principales

- ✅ **Autenticación segura** con Better Auth (registro, login, sesiones)
- 🚗 **Gestión de vehículos** – CRUD completo de flota vehicular
- 🔧 **Historial de mantenimientos** – Registro detallado de cada servicio
- 🔔 **Alertas automáticas** – Notificaciones preventivas basadas en km y fechas
- 📧 **Notificaciones por email** – Alertas enviadas al correo del usuario
- 📊 **Dashboard con métricas** – Visualización de datos en tiempo real
- 📈 **Reportes y gráficos** – Estadísticas de gastos con Recharts
- 📅 **Calendario** – Vista de alertas y mantenimientos en calendario interactivo
- 👤 **Panel de Administración** – Gestión de usuarios (solo rol ADMIN)
- 🌙 **Modo oscuro** – Interfaz adaptable

---

## 🛠 Tecnologías

| Tecnología | Versión | Uso |
|---|---|---|
| [Next.js](https://nextjs.org/) | 16.x | Framework principal (App Router) |
| [React](https://react.dev/) | 19.x | Biblioteca de UI |
| [TypeScript](https://www.typescriptlang.org/) | 5.x | Tipado estático |
| [Tailwind CSS](https://tailwindcss.com/) | 4.x | Estilos |
| [Prisma](https://www.prisma.io/) | 7.x | ORM para base de datos |
| [PostgreSQL](https://www.postgresql.org/) | 14+ | Base de datos relacional |
| [Better Auth](https://www.better-auth.com/) | 1.x | Autenticación |
| [Shadcn/ui](https://ui.shadcn.com/) | Última | Componentes de UI |
| [Recharts](https://recharts.org/) | 3.x | Gráficos estadísticos |
| [React Big Calendar](https://jquense.github.io/react-big-calendar/) | 1.x | Calendario interactivo |
| [Resend](https://resend.com/) | 6.x | Envío de correos electrónicos |
| [Tanstack Query](https://tanstack.com/query/) | 5.x | Manejo de estado del servidor |
| [Zod](https://zod.dev/) | 4.x | Validación de esquemas |

---

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

1. **Node.js** (v18 o superior) → [Descargar Node.js](https://nodejs.org/)
2. **pnpm** (gestor de paquetes) → Instalar con:
   ```bash
   npm install -g pnpm
   ```
3. **PostgreSQL** (v14 o superior) → [Descargar PostgreSQL](https://www.postgresql.org/download/)
4. **Git** → [Descargar Git](https://git-scm.com/downloads)

---

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/TU_USUARIO/autogest.git
cd autogest
```

### 2. Instalar dependencias

```bash
pnpm install
```

### 3. Configurar variables de entorno

Copia el archivo de ejemplo y edítalo con tus datos:

```bash
# Windows
copy .env.example .env

# Linux / Mac
cp .env.example .env
```

Abre `.env` y configura tus valores:

```env
# Base de datos PostgreSQL
DATABASE_URL="postgresql://postgres:TU_CONTRASEÑA@localhost:5432/autogest"

# Autenticación (genera un string secreto largo y aleatorio)
BETTER_AUTH_SECRET="tu-secret-key-super-segura-aqui"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:3000"

# Email (opcional - ver sección de Emails)
RESEND_API_KEY=""
```

---

## 🗄 Configuración de Base de Datos

### 1. Crear la base de datos en PostgreSQL

Abre una terminal de PostgreSQL (`psql`) o usa pgAdmin y ejecuta:

```sql
CREATE DATABASE autogest;
```

### 2. Sincronizar el esquema con Prisma

```bash
npx prisma db push
```

### 3. Generar el cliente de Prisma

```bash
npx prisma generate
```

### 4. (Opcional) Cargar datos de prueba

```bash
npx prisma db seed
```

> ⚠️ **Nota:** Los usuarios creados por el seed tienen contraseñas placeholder y NO funcionan para login. Siempre crea tu usuario desde la interfaz de registro.

---

## ▶️ Ejecución del Proyecto

### Modo desarrollo

```bash
pnpm dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Modo producción

```bash
pnpm build
pnpm start
```

---

## 📂 Módulos del Sistema

| Módulo | Ruta | Descripción |
|---|---|---|
| 🏠 Landing | `/` | Página de inicio pública |
| 🔐 Login | `/login` | Inicio de sesión |
| 📝 Registro | `/registro` | Crear nueva cuenta |
| 📊 Dashboard | `/dashboard` | Panel principal con métricas |
| 🚗 Vehículos | `/vehiculos` | CRUD de vehículos |
| 🔧 Mantenimiento | `/mantenimiento` | Historial de servicios |
| 🔔 Alertas | `/alertas` | Centro de alertas preventivas |
| 📅 Calendario | `/calendario` | Vista calendario |
| 📈 Reportes | `/reportes` | Gráficos y estadísticas |

---

## 🗂 Estructura del Proyecto

```
autogest/
├── prisma/
│   ├── schema.prisma          # Esquema de base de datos
│   └── seed.ts                # Script de datos de prueba
├── src/
│   ├── app/
│   │   ├── (app)/             # Rutas protegidas (requieren login)
│   │   │   ├── dashboard/
│   │   │   ├── vehiculos/
│   │   │   ├── mantenimiento/
│   │   │   ├── alertas/
│   │   │   ├── calendario/
│   │   │   └── reportes/
│   │   ├── (auth)/            # Rutas de autenticación
│   │   │   ├── login/
│   │   │   └── registro/
│   │   ├── api/               # Endpoints de API REST
│   │   │   ├── auth/
│   │   │   ├── vehiculos/
│   │   │   ├── mantenimiento/
│   │   │   └── alertas/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx           # Landing page
│   ├── components/
│   │   ├── shared/            # Componentes reutilizables
│   │   │   ├── sidebar.tsx
│   │   │   ├── header.tsx
│   │   │   ├── vehicle-form.tsx
│   │   │   └── maintenance-form.tsx
│   │   └── ui/                # Componentes shadcn/ui
│   ├── lib/
│   │   ├── auth.ts            # Configuración de Better Auth (servidor)
│   │   ├── auth-client.ts     # Cliente de autenticación
│   │   ├── prisma.ts          # Cliente de Prisma
│   │   ├── email.ts           # Servicio de envío de correos
│   │   ├── utils.ts           # Utilidades (cn)
│   │   └── validators.ts      # Esquemas de validación (Zod)
│   └── types/
│       └── index.ts           # Tipos TypeScript compartidos
├── .env.example               # Plantilla de variables de entorno
├── package.json
└── README.md
```

---

## 📧 Configuración de Emails (Opcional)

El sistema puede enviar alertas automáticas por correo cada vez que se registra un mantenimiento. Para activar esta función:

1. **Regístrate gratis** en [resend.com](https://resend.com)
2. Ve a **API Keys** → **Create API Key**
3. Copia la key (empieza con `re_...`)
4. Pégala en tu archivo `.env`:
   ```
   RESEND_API_KEY="re_tu_api_key_aqui"
   ```
5. Reinicia el servidor (`pnpm dev`)

> **Nota:** Con la cuenta gratuita de Resend, solo puedes enviar correos a la dirección con la que te registraste. Para enviar a cualquier dirección necesitas agregar tu propio dominio.

> Si dejas `RESEND_API_KEY` vacío, la app funciona normalmente pero sin enviar correos.

---

## 👥 Usuarios de Prueba

Para probar el sistema, **crea tu propia cuenta** desde la página de registro:

1. Accede a [http://localhost:3000](http://localhost:3000)
2. Haz clic en **"Crea tu cuenta"**
3. Ingresa tu nombre, correo y una contraseña (mínimo 6 caracteres)

### Flujo de prueba recomendado

1. **Registrarte** → Crear tu cuenta
2. **Agregar vehículo** → Ir a Vehículos → Nuevo Vehículo
3. **Registrar mantenimiento** → Ir a Mantenimiento → Registrar
4. **Ver alerta generada** → Ir a Alertas (se crea automáticamente)
5. **Consultar dashboard** → Ver métricas y gastos
6. **Revisar reportes** → Gráficos de inversión por tipo de servicio

---

## ⚠️ Solución de Problemas Comunes

### "pnpm no se reconoce como comando"
```bash
npm install -g pnpm
```

### Error de conexión a PostgreSQL
- Verifica que PostgreSQL esté corriendo
- Revisa el usuario y contraseña en `DATABASE_URL` de tu `.env`
- Asegúrate de que la base de datos `autogest` exista

### "Module not found" después de clonar
```bash
pnpm install
npx prisma generate
```

### Error al hacer push del esquema
```bash
npx prisma db push --force-reset
```
> ⚠️ Esto borra todos los datos de la BD. Úsalo solo en desarrollo.

---

## 📄 Licencia

Este proyecto fue desarrollado como parte de un trabajo académico universitario.

---

<p align="center">
  Hecho con ❤️ por el equipo de AutoGest
</p>
