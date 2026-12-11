/** Formation (entité Formation du backend). */
export interface Formation {
  idformation: number;
  titre: string;
  description: string;
  /** Enum Niveau : Licence | Master | Cycle */
  niveau: string;
  /** Enum Specialitess */
  specialite: string;
  /** « yyyy-MM-dd » ou date ISO */
  date_formation: string;
  /** « HH:mm:ss » ou date ISO */
  heure_formation: string;
  lien?: string | null;
  cout: number;
  /** Capacité maximale. */
  quota_max: number;
  /** Places déjà attribuées (demandes validées). */
  nbre_places: number;
}
