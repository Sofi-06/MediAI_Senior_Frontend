import { capsule, tablet } from '../assets';
import { imageKind } from '../services/mappers';

/** La imagen que le corresponde a la forma que manda la API. */
export function pictureFor(form) {
  return imageKind(form) === 'capsule' ? capsule : tablet;
}
