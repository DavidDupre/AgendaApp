# Configurar OAuth (Google y Apple)

Este documento explica cómo obtener y configurar los Client IDs necesarios
para que el login de la app use Google Identity Services y Sign in with Apple.

Google (web / GSI)

- Ir a Google Cloud Console > APIs & Services > Credentials.
- Crear un OAuth 2.0 Client ID (tipo: Web application).
- En `Authorized JavaScript origins` añade la URL desde la que servirás
  la app (por ejemplo `http://localhost:8100` para `ionic serve`).
- En `Authorized redirect URIs` añade cualquier callback que uses (no
  es necesario para the GSI one-tap flow but may be used in other flows).
- Copia el `Client ID` y pégalo en `src/environments/environment.ts` y
  `src/environments/environment.prod.ts` en `oauthConfig.googleClientId`.

Apple (Sign in with Apple - web)

- En Apple Developer > Identifiers crea un `Service ID` (por ejemplo
  `com.example.web`).
- Configura `Sign in with Apple` y añade la `Redirect URI` (debe ser HTTPS
  en producción). Para desarrollo puedes usar una página de callback en tu
  dominio o una herramienta que brinde HTTPS localmente.
- Copia el `Service ID` al campo `oauthConfig.appleClientId` y la
  `Redirect URI` al campo `oauthConfig.appleRedirectUri`.

Probar localmente

- Para Google: ejecutar `ionic serve` y abrir `http://localhost:8100`.
  El botón de Google renderizará el botón GSI y/o solicitará permiso.
- Para Apple: Apple exige HTTPS para redirecciones en producción; para
  desarrollo puedes probar la apertura del flujo que carga la página de
  inicio de sesión de Apple, pero el intercambio del `code` requerirá un
  backend o usar herramientas para tunelizar (ngrok) con HTTPS.

Recomendaciones

- Para una integración completa en mobile (Android/iOS), usa los
  plugins nativos (`@codetrix-studio/capacitor-google-auth` o
  `SignInWithApple` para Capacitor) y registra los `reverse client id`.
- No expongas secretos en el `environment.ts` del frontend; usa un backend
  para intercambiar `authorization code` por tokens cuando sea necesario.

Si quieres, puedo:

- Añadir un ejemplo de callback handler para intercambiar `code` en Node.js.
- Configurar `ngrok` y mostrar cómo probar Apple sign-in localmente.
