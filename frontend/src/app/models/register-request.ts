import { Role } from './role';

/**
 * Corps de POST /api/v1/auth/register (RegisterRequest).
 * Le backend lit : Admin -> age ; Collaborateur -> niveau, diplome, naissance ;
 * Responsable -> age, grade, specialite.
 */
export interface RegisterRequest {
  firstname: string;
  lastname: string;
  email: string;
  password: string;
  role: Role;
  age?: number;
  grade?: string;
  specialite?: string;
  diplome?: string;
  niveau?: string;
  naissance?: string | null;
}
