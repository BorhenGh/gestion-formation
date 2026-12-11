import { Formation } from './Formation';
import { Utilisateur } from './utilisateur';

/** Enum EtatDemande du backend. */
export type EtatDemande = 'En_cours' | 'Valider' | 'Annuler';

/** Demande de formation (entité DemandeFormation). */
export interface DemandeFormation {
  iddemande: number;
  etat: EtatDemande;
  formation: Formation;
  collaborateur: Utilisateur;
  /** Date de création de la demande (champ heureFormation côté backend). */
  heureFormation: string;
}
