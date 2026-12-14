# MediAI Senior — frontend

Interfaz web de MediAI Senior: la persona le toma una foto a su fórmula médica, confirma lo que la app leyó y desde ahí ve qué medicamento le toca, con letra grande y voz. Está pensada para adultos mayores y para quien lee con dificultad o tiene baja visión.

- **Demo en línea:** https://mediai-senior-frontend.amplify.app
- **Backend (API en Java):** https://github.com/brittanypallasco2003/MediAI_Senior_Backend
- **Repositorio padre:** https://github.com/brittanypallasco2003/MediAI_Senior

## Qué hace

1. La persona entra con su correo y su contraseña.
2. Toma o sube la foto de la fórmula. La imagen se convierte a JPEG de menos de 3,5 MB y se sube directo a S3 con una URL firmada.
3. La app muestra lo que se leyó —medicamento y dosis— y pregunta si está bien.
4. Si la fórmula trae frecuencia, pregunta cuándo es la primera toma.
5. Ya confirmada, la lista muestra un medicamento por pantalla con la hora de la próxima toma, y lo lee en voz alta.
6. La persona marca "Ya me la tomé" y puede consultar el historial de tomas de los últimos 30 días.

## Servicios de AWS que usa

| Servicio | Para qué |
|---|---|
| **AWS Amplify Hosting** | Publica esta interfaz: compila la rama `dev` y sirve la URL del demo |
| **Amazon Cognito** | Inicio de sesión con correo y contraseña, a través de la librería `aws-amplify`; entrega el token que pide la API |
| **Amazon S3** | Guarda la foto de la fórmula, que se sube directo con una URL prefirmada |
| **API Gateway + Lambda** | La API que consume el front; su definición está en el repositorio del backend |

DynamoDB, Bedrock y Polly los usa el **backend**, no este repositorio: guardar medicamentos y tomas, leer la foto y generar el audio.

## Cómo correr en local

```sh
npm install
npm run dev          # http://localhost:5173
```

Sin configuración extra la app funciona con datos de ejemplo: usuario `carmen` y contraseña `Mediai123`, o el botón **Usar datos de prueba**.

Para conectarla al backend desplegado, copia `.env.example` como `.env.local` y completa cada valor con las salidas del despliegue (la tabla está en "Conectar con el backend").

Verificación: `npm run lint` y `npm run build`.

## Pantallas

`/` (presentación), `/inicio`, `/iniciar-sesion`, `/registrarse`, `/olvide-contrasena`, `/medicamentos`, `/ahora`, `/tomas`, `/perfil` y `/leer-formula`. La presentación da paso al acceso y la navegación funciona también con los botones de atrás y adelante del navegador.

## Conectar con el backend

Con los datos de ejemplo la aplicación funciona sola. Cuando se completa `.env.local`, el acceso y los medicamentos vienen del backend (Java, AWS SAM y Cognito).

1. Copia `.env.example` como `.env.local` y completa cada valor con las salidas del despliegue del backend:

| Variable | Salida del despliegue |
|---|---|
| `VITE_API_URL` | `UrlApi` |
| `VITE_AWS_REGION` | `RegionAws` |
| `VITE_COGNITO_USER_POOL_ID` | `UserPoolId` |
| `VITE_COGNITO_CLIENT_ID` | `ClienteWebId` |

2. Despliega el backend con `--parameter-overrides OrigenPWA=http://localhost:5173`. Así el navegador puede llamar la API desde el servidor de desarrollo sin proxy, porque CORS ya permite ese origen.

3. `npm run dev` y abre `http://localhost:5173`.

Rutas que usa el frontend: `GET /medicines`, `GET /doses/current`, `POST /doses`, `GET /doses?days=`, `GET /prescriptions/upload-url`, `POST /prescriptions/{id}/reading` y `POST /prescriptions/{id}/confirmation`. Todas llevan `Authorization: Bearer` y `X-Time-Zone` con la zona horaria del navegador.

Con el backend conectado:

- El acceso es con el correo y la contraseña de Cognito. Al registrarse hay que escribir el código que llega al correo.
- Las fotos se convierten a JPEG de menos de 3,5 MB antes de subirlas: el backend solo acepta ese formato y ese tamaño.
- El historial de tomas sale de `GET /doses`: las tomas marcadas y las que quedaron sin registro. Una toma solo cuenta como sin registro cuando ya cerró su margen de una hora.
- Al confirmar una fórmula, la aplicación puede preguntar cuándo es la primera toma (`ASK_FIRST_DOSE`): **Ahora** o **Elegir otra hora**. Una hora que hoy ya pasó es la de mañana. Se envía en `firstDoseAt`, en el reloj de la persona y sin zona.
- La hora de cada medicina es su próxima toma (`nextDose`). Si no tiene, se muestra la frecuencia de la fórmula o «Sin hora fija». Con un backend que no manda `nextDose` queda la primera hora del día.
- **Tomas** muestra una fila por cada toma de hoy. Solo se puede marcar la que está abierta en el servidor (`GET /doses/current`). El último día del tratamiento no se muestran horas posteriores a la última toma (`lastDose`).
- Al abrir una medicina desde **Mis medicamentos** o desde Inicio, «¿Qué me toca ahora?» muestra esa medicina: su toma abierta, su próxima toma o, si la fórmula no trae hora («cuando haya dolor»), la indicación tal cual, sin inventar una hora.
- **Tomas** nombra aparte las medicinas que la fórmula no puso a horas fijas, para que se vea que quedaron guardadas sin crearles una toma.
- Si `GET /medicines` falla, **Mis medicamentos** lo dice en vez de mostrar la lista anterior como si estuviera al día.
- Al volver a la aplicación se recargan medicinas, tomas e historial, para que «Mañana» no quede viejo de un día para otro.
- El perfil sigue en `localStorage`, porque el backend no tiene esa ruta.

`sam local start-api` no incluye el autorizador de Cognito, así que las rutas protegidas responden 401 en local. Para desarrollo se usa la API desplegada, o se define `VITE_API_URL=/api` con `VITE_DEV_API_PROXY` para que Vite reenvíe las llamadas a otro servidor.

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

El icono de **Accesibilidad** aparece junto al menú de cuenta en la cabecera móvil, en la barra lateral de escritorio y en la cabecera de acceso. Se desplaza con la página y no flota sobre las tarjetas. Abre un panel al costado derecho, con espacio alrededor y desplazamiento interno con tamaños de letra **100 %, 115 % y 130 %**, colores **Original, Alto contraste y Oscuro**, enlaces resaltados y reducción de movimiento. Los cambios afectan también a formularios, botones y navegación. Las preferencias y la velocidad de lectura se conservan en `localStorage` bajo `mediai-accesibilidad`; si el navegador bloquea el almacenamiento, se aplican durante la sesión y se informa de la limitación. **Restablecer ajustes** recupera el aspecto original. La preferencia de movimiento reducido del sistema también se respeta.

El panel usa un diálogo nativo, mantiene el foco dentro, admite **Escape** y devuelve el foco al botón que lo abrió. Con letra grande se permite que el contenido crezca y se desplace para mantener las acciones accesibles. El botón móvil de **Volver** incluye texto, una flecha más gruesa y una zona de al menos 48 px de alto. `main.jsx` carga `styles/accessibility.css` después de los estilos de las páginas para aplicar las preferencias.

**Leer toda la página** usa la síntesis de voz del navegador, da preferencia a una voz en español y recorre el contenido renderizado de la página actual, incluido el que está más abajo. Omite elementos ocultos, controles de accesibilidad y contraseñas incluso cuando se muestran como texto. El panel se cierra al iniciar y aparecen controles de **Pausar, Continuar y Detener** dentro del contenido, sin superponerlo. Permite velocidad **Pausada, Normal o Más rápida**; el ajuste se aplica a los siguientes fragmentos. La lectura termina al completar la página o se detiene al navegar, cambiar de vista o actualizar los datos. No inicia audio automáticamente. Si la API o la voz no están disponibles, se informa en pantalla. El botón **Escuchar** de Tomas utiliza el mismo lector de página.
