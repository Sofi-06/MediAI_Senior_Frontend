// Frontend demonstration only. Accounts and reset tokens last until a reload.
// A backend must authenticate users and deliver recovery links in production.
export const DEMO_ACCOUNT = {
  username: 'carmen',
  email: 'carmen@ejemplo.com',
  password: 'Mediai123'
};

const accounts = new Map();
const resetRequests = new Map();
let initialization;

async function passwordDigest(password) {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Abre la demostración en localhost o mediante HTTPS para continuar.');
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(password));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function initialize() {
  initialization ??= passwordDigest(DEMO_ACCOUNT.password).then(digest => {
    accounts.set(DEMO_ACCOUNT.username, { email: DEMO_ACCOUNT.email, digest });
  });
  await initialization;
}

export function passwordError(password) {
  return password.length < 8 || !/[a-záéíóúñ]/i.test(password) || !/\d/.test(password)
    ? 'Usa al menos 8 caracteres, con una letra y un número.'
    : '';
}

export async function loginDemo({ username, password }) {
  await initialize();
  const account = accounts.get(username.trim().toLowerCase());
  const digest = await passwordDigest(password);
  if (!account || account.digest !== digest) {
    throw new Error('El usuario o la contraseña no son correctos. Revisa tus datos e inténtalo de nuevo.');
  }
}

export async function registerDemo({ username, email, password }) {
  await initialize();
  const key = username.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();
  if (accounts.has(key)) throw new Error('Ese usuario ya está en uso. Elige otro nombre de usuario.');
  if (Array.from(accounts.values()).some(account => account.email === normalizedEmail)) {
    throw new Error('Ese correo ya tiene una cuenta de prueba. Inicia sesión o recupera la contraseña.');
  }
  const digest = await passwordDigest(password);
  accounts.set(key, { email: normalizedEmail, digest });
}

export async function requestDemoPasswordReset(email) {
  await initialize();
  const entry = Array.from(accounts.entries()).find(([, account]) => account.email === email.trim().toLowerCase());
  if (!entry) return null;
  const [username] = entry;
  for (const [token, request] of resetRequests) {
    if (request.username === username || request.expiresAt <= Date.now()) resetRequests.delete(token);
  }
  const token = crypto.randomUUID();
  resetRequests.set(token, { username, expiresAt: Date.now() + 15 * 60 * 1000 });
  return token;
}

export async function resetDemoPassword(token, password) {
  const request = resetRequests.get(token);
  if (!request || request.expiresAt <= Date.now()) {
    resetRequests.delete(token);
    throw new Error('La solicitud de prueba venció. Vuelve a solicitar la recuperación.');
  }
  const error = passwordError(password);
  if (error) throw new Error(error);
  const digest = await passwordDigest(password);
  accounts.get(request.username).digest = digest;
  resetRequests.delete(token);
}
