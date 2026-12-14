// Sube la foto y pide la lectura: GET /prescriptions/upload-url → PUT a S3 → POST .../reading.
import { readPrescription, requestPhotoUpload, uploadToS3 } from './backend';

// El backend solo acepta JPEG de hasta 3,5 MB, y el Content-Type va dentro de la firma de la URL.
const MAX_BYTES = 3.5 * 1024 * 1024;
const MAX_SIDE = 2400;

async function drawJpeg(bitmap, scale, quality) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', quality));
}

/** Cualquier JPG, PNG o WebP entra; sale un JPEG por debajo del límite del backend. */
export async function toJpegUnderLimit(file) {
  const bitmap = await createImageBitmap(file);
  try {
    let scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    for (let attempt = 0; attempt < 8; attempt++) {
      const quality = attempt < 4 ? 0.9 - attempt * 0.1 : 0.6;
      const blob = await drawJpeg(bitmap, scale, quality);
      if (blob && blob.size <= MAX_BYTES) return blob;
      scale *= 0.75;
    }
  } finally {
    bitmap.close?.();
  }
  throw new Error('La foto pesa demasiado. Toma otra con menos detalle.');
}

/**
 * Devuelve `{ prescriptionId, reading }`. `attempt` es el número de foto que lleva la persona, desde 1.
 * `reading.outcome` es LEGIBLE, RETAKE_PHOTO o ASK_FOR_HELP.
 */
export async function readPhoto(file, attempt = 1) {
  const photo = await toJpegUnderLimit(file);
  const upload = await requestPhotoUpload();
  await uploadToS3(upload.uploadUrl, photo);
  const reading = await readPrescription(upload.prescriptionId, attempt);
  return { prescriptionId: upload.prescriptionId, reading };
}
