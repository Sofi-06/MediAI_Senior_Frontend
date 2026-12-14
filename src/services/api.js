import { apiUrl } from '../config/backend';
import { getAccessToken } from './auth';

/** Error con el código que manda la API ("PRESCRIPTION_NOT_FOUND", "INVALID_PHOTO", …). */
export class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

// El backend calcula "ahora" con la zona del celular. Sin este encabezado usa la hora de Colombia.
export function deviceTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Bogota';
  } catch {
    return 'America/Bogota';
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'X-Time-Zone': deviceTimeZone() };
  const accessToken = token === undefined ? await getAccessToken() : token;
  if (accessToken) headers.Authorization = `Bearer ${accessToken}`;
  const payload = body === undefined ? undefined : JSON.stringify(body);
  if (payload !== undefined) headers['Content-Type'] = 'application/json; charset=utf-8';

  let response;
  try {
    response = await fetch(`${apiUrl}${path}`, { method, headers, body: payload });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'No pudimos comunicarnos con el servidor. Revisa tu conexión.');
  }
  if (response.status === 204) return null;

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      // La respuesta no es JSON: se usa el mensaje de siempre.
    }
  }
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data?.error || (response.status === 401 ? 'UNAUTHORIZED' : 'INTERNAL_ERROR'),
      data?.message || 'No pudimos completar la solicitud. Inténtalo de nuevo.'
    );
  }
  return data;
}

export const api = {
  get: path => request(path),
  post: (path, body) => request(path, { method: 'POST', body: body ?? {} })
};

// La foto va directo a S3 con la URL firmada: sin Authorization y con el Content-Type exacto
// que se firmó, porque va dentro de la firma.
export async function uploadToS3(uploadUrl, blob) {
  let response;
  try {
    response = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Type': 'image/jpeg' }, body: blob });
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'No pudimos subir la foto. Revisa tu conexión.');
  }
  if (!response.ok) {
    throw new ApiError(response.status, 'UPLOAD_FAILED', 'No pudimos subir la foto. Intenta otra vez.');
  }
}
