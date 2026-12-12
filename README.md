# React + Vite

## MediAI Senior

Interfaz adaptable a escritorio y móvil. Las imágenes y recursos de marca están organizados en `src/assets`.

```sh
npm install
npm run dev
```

Las rutas disponibles son `/` (presentación), `/inicio`, `/iniciar-sesion`, `/medicamentos`, `/ahora`, `/tomas`, `/perfil` y `/leer-formula`. La presentación da paso al acceso. La navegación también funciona con los botones de atrás y adelante del navegador.

El acceso por celular es una demostración: acepta números colombianos de 10 dígitos que comiencen por 3 y verifica automáticamente el código **123456**, sin enviar SMS. Tanto en escritorio como en móvil se muestra un paso a la vez: primero el celular y, después de enviar, el código. La flecha permite volver para cambiar el número. Los medicamentos son datos de ejemplo. Las tomas se conservan en `localStorage` en este navegador. El historial está disponible desde Inicio, Perfil y cada medicamento. `/tomas?vista=historial` abre el historial completo; agregar `&medicamento=omeprazol` lo filtra por medicamento. Las notificaciones y recordatorios quedan fuera de esta versión.

El historial incluye 105 registros sintéticos de los 35 días anteriores, con tomas registradas y omitidas. Los filtros de **7 días**, **14 días** y **1 mes (30 días)** incluyen el día actual; `periodo=7`, `14` o `30` conserva el rango en la URL. Los resultados se agrupan por fecha y permiten cargar más días. Los registros del usuario tienen prioridad sobre un ejemplo del mismo medicamento y fecha.

El perfil reproduce las tarjetas de información personal, historial, celular y contacto de emergencia. Permite editar y guardar los datos y una foto de hasta 2 MB en `localStorage` (`mediai-perfil`). Los datos iniciales son ficticios. Los tamaños principales de tipografía se redujeron 2 pt; los campos de formulario en móvil mantienen al menos 16 px para evitar que el navegador amplíe la pantalla al escribir.

La captura tiene una vista de cámara con encuadre, galería, disparador y flash cuando el dispositivo lo permite. Usa `getUserMedia` en HTTPS o localhost y libera la cámara al salir. Si la cámara no está disponible, muestra una fórmula claramente identificada como ejemplo. También admite seleccionar o arrastrar imágenes JPG, PNG y WebP de hasta 10 MB. Las imágenes se muestran mediante una URL local temporal, que se libera al salir de la revisión; no se envían ni se guardan. La lectura automática requiere conectar un servicio del backend. El botón **Probar con una fórmula de ejemplo** recorre lectura, confirmación y eliminación sin atribuir datos simulados a una foto seleccionada. Las fotos reales llevan a la pantalla de error mientras no exista ese servicio.

Verificación: `npm run lint` y `npm run build`. El hosting de producción debe reenviar las rutas de la aplicación a `index.html`.

## Estructura del frontend

```text
src/
  assets/          # Imágenes de marca, medicamentos, ilustraciones e iconos
    archive/       # Recortes originales y recursos de la plantilla conservados
  components/
    layout/        # Navbar, Sidebar, Header, AccountMenu y AppLayout
    ui/            # Botones e iconos compartidos
    feedback/      # Avisos y modales
    medicines/     # Imagen y fila de medicamento
    prescription/  # Cámara y tarjeta de confirmación
    history/       # Historial, filtros, resumen y paginación
    profile/       # Campos reutilizables del perfil
    illustrations/ # Ondas e ilustraciones vectoriales
  pages/           # Las ocho pantallas de la aplicación
  styles/          # Estilos globales, de componentes, de layout y de cada página
  hooks/           # Estado compartido y acciones de la aplicación
  data/            # Medicamentos, perfil inicial e historial de prueba
  services/        # Lectura y escritura de datos locales
  utils/           # Fechas, formatos, filtros y parámetros de navegación
  config/          # Rutas y opciones de navegación
  App.jsx          # Selección y composición de páginas
  main.jsx         # Arranque de React y carga de estilos
```

`styles/index.css` carga los estilos de forma centralizada. Las páginas comparten la navegación, cabeceras, controles y elementos de dominio desde `components`; `useAppState` conserva los flujos y los datos durante la navegación. Los archivos binarios originales están preservados en `assets/archive/original-crops`.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
