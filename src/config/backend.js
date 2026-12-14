// Configuración del backend. Sale de las variables de entorno de Vite (.env.local), con los
// valores que entrega el despliegue del backend: UrlApi, UserPoolId, ClienteWebId y RegionAws.
// Sin esos datos la aplicación sigue funcionando con los datos de ejemplo.
const env = import.meta.env ?? {};

function clean(value) {
  return typeof value === 'string' && value.trim() ? value.trim().replace(/\/+$/, '') : '';
}

export const apiUrl = clean(env.VITE_API_URL);
export const awsRegion = clean(env.VITE_AWS_REGION) || 'us-east-2';
export const userPoolId = clean(env.VITE_COGNITO_USER_POOL_ID);
export const userPoolClientId = clean(env.VITE_COGNITO_CLIENT_ID);

// Con el usuario y el cliente del User Pool ya se puede entrar; además hace falta la URL para llamar.
export const authReady = Boolean(userPoolId && userPoolClientId);
export const backendReady = Boolean(apiUrl && authReady);
