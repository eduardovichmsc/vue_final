import type { Role } from '../common/constants.js';

/** What guards attach to request.user */
export interface AuthUser {
  id: number;
  role: Role;
}
