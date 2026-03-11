# Guía de Inicio: RELÁMPAGO ASP

He construido la arquitectura completa de la plataforma **RELÁMPAGO ASP** utilizando **Next.js**, **Tailwind CSS** y **Supabase** directamente en tus archivos locales. 

Debido a que tu entorno actual no tiene **Node.js** instalado, no pude iniciar el servidor de desarrollo automáticamente. Sin embargo, todo el código fuente ya está escrito y listo para funcionar.

Sigue estos pasos para ver tu plataforma en vivo:

## Paso 1: Instalar Node.js
1. Ve a [https://nodejs.org/](https://nodejs.org/) y descarga la versión LTS (Recomendado).
2. Instálalo en tu computadora (asegúrate de marcar la opción "Add to PATH").
3. Una vez instalado, reinicia tu editor de código o terminal para que los comandos `npm` y `npx` sean reconocidos.

## Paso 2: Instalar Dependencias
Abre la terminal en la carpeta de este proyecto (`c:\Users\Mathias\Desktop\aspwebrela`) y ejecuta:
```bash
npm install
```
Esto instalará Next.js, React, Tailwind, Framer Motion y Lucide (íconos).

## Paso 3: Configurar Supabase (Base de datos en tiempo real)
1. Crea un proyecto gratuito en [Supabase](https://supabase.com/).
2. Ve al editor SQL en tu panel de Supabase y copia/pega el contenido del archivo `supabase/schema.sql` (que acabo de generar en esta carpeta) y ejecútalo. Esto creará todas las tablas, asignará la seguridad (RLS) y activará el *Realtime*.
3. En Supabase, ve a **Settings > API** y copia tu `Project URL` y tu `anon public key`.
4. Abre el archivo `.env.local` en tu proyecto y reemplaza los valores de ejemplo con tus nuevas claves.
5. Crea un usuario desde el panel de Authentication de Supabase (este será tu único usuario Administrador).

## Paso 4: Iniciar la Plataforma
En tu terminal, ejecuta:
```bash
npm run dev
```
Abre tu navegador en `http://localhost:3000`.

* Todo el diseño espacial, oscuro y con neón, está implementado.
* Las páginas públicas reaccionarán en tiempo real sin recargar cuando el administrador haga cambios.
* Accede al panel en `http://localhost:3000/admin/login` con tus credenciales de Supabase creadas en el paso 3.
