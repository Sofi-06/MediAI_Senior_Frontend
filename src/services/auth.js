// Inicio de sesión contra el User Pool de Cognito del backend.
// La contraseña se comprueba con SRP: el cálculo lo hace la librería, no este código.
import { Amplify } from 'aws-amplify';
import {
  confirmResetPassword,
  confirmSignUp,
  fetchAuthSession,
  getCurrentUser,
  resetPassword,
  resendSignUpCode,
  signIn,
  signOut,
  signUp
} from 'aws-amplify/auth';
import { authReady, awsRegion, userPoolClientId, userPoolId } from '../config/backend';

let configured = false;

function configure() {
  if (!authReady) return false;
  if (!configured) {
    Amplify.configure({
      Auth: {
        Cognito: {
          userPoolId,
          userPoolClientId,
          region: awsRegion,
          // El User Pool usa el correo como nombre de usuario.
          loginWith: { email: true }
        }
      }
    });
    configured = true;
  }
  return true;
}

/** Token de acceso que pide la API en `Authorization: Bearer`. Null si no hay sesión. */
export async function getAccessToken() {
  if (!configure()) return null;
  try {
    const session = await fetchAuthSession();
    const token = session?.tokens?.accessToken;
    return token ? token.toString() : null;
  } catch {
    return null;
  }
}

export async function signedInUser() {
  if (!configure()) return null;
  try {
    return await getCurrentUser();
  } catch {
    return null;
  }
}

const messages = {
  UserNotConfirmedException: 'Falta confirmar tu correo. Revisa el código que te enviamos.',
  NotAuthorizedException: 'El correo o la contraseña no son correctos.',
  UserNotFoundException: 'El correo o la contraseña no son correctos.',
  UsernameExistsException: 'Ese correo ya tiene una cuenta. Inicia sesión o recupera la contraseña.',
  AliasExistsException: 'Ese correo ya tiene una cuenta. Inicia sesión o recupera la contraseña.',
  CodeMismatchException: 'El código no es correcto. Revísalo e inténtalo de nuevo.',
  ExpiredCodeException: 'El código venció. Pide uno nuevo.',
  InvalidPasswordException: 'La contraseña necesita al menos 10 caracteres.',
  InvalidParameterException: 'Revisa los datos e inténtalo de nuevo.',
  LimitExceededException: 'Se agotó el cupo de correos por hoy. Inténtalo más tarde.',
  TooManyRequestsException: 'Demasiados intentos seguidos. Espera un momento.',
  TooManyFailedAttemptsException: 'Demasiados intentos seguidos. Espera un momento.',
  PasswordResetRequiredException: 'Hay que cambiar la contraseña antes de entrar.'
};

/** Convierte el error de Cognito en un texto que se le pueda mostrar a la persona. */
export function authMessage(error) {
  const name = error?.name || '';
  if (messages[name]) return messages[name];
  if (name === 'AuthError' && error?.message) return error.message;
  return 'No pudimos completar la operación. Inténtalo de nuevo.';
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}

export async function login({ email, password }) {
  configure();
  return signIn({ username: normalizeEmail(email), password });
}

export async function register({ email, password }) {
  configure();
  const address = normalizeEmail(email);
  return signUp({ username: address, password, options: { userAttributes: { email: address } } });
}

export async function confirmRegistration({ email, code }) {
  configure();
  return confirmSignUp({ username: normalizeEmail(email), confirmationCode: String(code || '').trim() });
}

export async function resendRegistrationCode(email) {
  configure();
  return resendSignUpCode({ username: normalizeEmail(email) });
}

export async function requestPasswordReset(email) {
  configure();
  return resetPassword({ username: normalizeEmail(email) });
}

export async function confirmPasswordReset({ email, code, password }) {
  configure();
  return confirmResetPassword({
    username: normalizeEmail(email),
    confirmationCode: String(code || '').trim(),
    newPassword: password
  });
}

export async function logout() {
  if (!configure()) return;
  try {
    await signOut();
  } catch {
    // Sin sesión no hay nada que cerrar.
  }
}
