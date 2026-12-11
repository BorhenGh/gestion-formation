import { Role } from './role';

/**
 * Utilisateur tel que renvoyé par le backend (entités Utilisateur, Collaborateur, Responsable).
 * Les noms de champs sont ceux du JSON de l'API.
 */
export interface Utilisateur {
  id_user: number;
  nom: string;
  prenom: string;
  age?: number;
  naissance?: string | null;
  email: string;
  telephone?: number;
  pays?: string | null;
  pseudo?: string | null;
  /** Envoyé uniquement à la création ou à la modification, jamais affiché. */
  password?: string;
  role: Role;
  // Collaborateur
  diplome?: string | null;
  niveau?: string | null;
  // Responsable
  grade?: string | null;
  specialite?: string | null;
}
