# React + Vite

## MediAI Senior

Interfaz adaptable a escritorio y móvil. Las imágenes y recursos de marca están organizados en `src/assets`.

```sh
npm install
npm run dev
```

Las rutas disponibles son `/` (presentación), `/inicio`, `/iniciar-sesion`, `/registrarse`, `/olvide-contrasena`, `/medicamentos`, `/ahora`, `/tomas`, `/perfil` y `/leer-formula`. La presentación da paso al acceso. La navegación también funciona con los botones de atrás y adelante del navegador.

El acceso usa **usuario y contraseña**. Para probarlo, usa el usuario **carmen** y la contraseña inicial **Mediai123**, o pulsa **Usar datos de prueba**. El registro permite crear una cuenta ficticia con usuario, correo y contraseña confirmada. El usuario admite de 3 a 30 letras, números, puntos, guiones o guiones bajos; la contraseña requiere al menos 8 caracteres, una letra y un número. Los campos muestran errores asociados, enfocan el primer dato por corregir y permiten mostrar u ocultar las contraseñas.

Las pantallas de acceso ajustan el logo, los espacios y las acciones según el alto disponible para evitar desplazamiento vertical en escritorio y en móviles habituales. En pantallas muy pequeñas o cuando los mensajes de validación lo requieren, el contenido puede crecer para mantener todos los controles accesibles. Las curvas menta superior e inferior usan capas y degradados exclusivos del acceso.

La recuperación acepta el correo **carmen@ejemplo.com** o el de una cuenta creada durante la demostración. No envía correos: muestra una acción explícita para probar el cambio de contraseña en la misma página. Las solicitudes de prueba vencen a los 15 minutos y se usan una sola vez. La nueva contraseña sirve para el siguiente inicio de sesión y reemplaza la anterior hasta recargar la página.

**Alcance de la demostración:** `src/services/authDemo.js` conserva las cuentas y los resúmenes SHA-256 de las contraseñas únicamente en memoria, sin escribir credenciales en `localStorage` ni `sessionStorage`. Al recargar se restablece la cuenta de ejemplo. Esta simulación no autentica contra un servidor, no protege rutas y no separa datos por cuenta: todas las cuentas abren el mismo contenido de ejemplo. Para producción hay que conectar un backend de autenticación, sesiones y recuperación por correo. La demostración requiere HTTPS o localhost para Web Crypto.

Los medicamentos son datos de ejemplo. Las tomas se conservan en `localStorage` en este navegador. El historial está disponible desde Inicio, Perfil y cada medicamento. `/tomas?vista=historial` abre el historial completo; agregar `&medicamento=omeprazol` lo filtra por medicamento. Las notificaciones y recordatorios quedan fuera de esta versión.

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
  pages/           # Pantallas de la aplicación y formularios de acceso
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

## Ajustes de accesibilidad

El icono de **Accesibilidad** aparece junto al historial en la cabecera móvil, en la barra lateral de escritorio y en la cabecera de acceso. Se desplaza con la página y no flota sobre las tarjetas. Abre un panel al costado derecho, con espacio alrededor y desplazamiento interno con tamaños de letra **100 %, 115 % y 130 %**, colores **Original, Alto contraste y Oscuro**, enlaces resaltados y reducción de movimiento. Los cambios afectan también a formularios, botones y navegación. Las preferencias y la velocidad de lectura se conservan en `localStorage` bajo `mediai-accesibilidad`; si el navegador bloquea el almacenamiento, se aplican durante la sesión y se informa de la limitación. **Restablecer ajustes** recupera el aspecto original. La preferencia de movimiento reducido del sistema también se respeta.

El panel usa un diálogo nativo, mantiene el foco dentro, admite **Escape** y devuelve el foco al botón que lo abrió. Con letra grande se permite que el contenido crezca y se desplace para mantener las acciones accesibles. El botón móvil de **Volver** incluye texto, una flecha más gruesa y una zona de al menos 48 px de alto. `main.jsx` carga `styles/accessibility.css` después de los estilos de las páginas para aplicar las preferencias.

**Leer toda la página** usa la síntesis de voz del navegador, da preferencia a una voz en español y recorre el contenido renderizado de la página actual, incluido el que está más abajo. Omite elementos ocultos, controles de accesibilidad y contraseñas incluso cuando se muestran como texto. El panel se cierra al iniciar y aparecen controles de **Pausar, Continuar y Detener** dentro del contenido, sin superponerlo. Permite velocidad **Pausada, Normal o Más rápida**; el ajuste se aplica a los siguientes fragmentos. La lectura termina al completar la página o se detiene al navegar, cambiar de vista o actualizar los datos. No inicia audio automáticamente. Si la API o la voz no están disponibles, se informa en pantalla. El botón **Escuchar** de Tomas utiliza el mismo lector de página.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
