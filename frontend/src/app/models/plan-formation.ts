import { Formation } from './Formation';

/** Plan de formation (entité PlanFormation). */
export interface PlanFormation {
  id: number | null;
  titre: string;
  date_debut: string | null;
  date_fin: string | null;
  nombre_formations: number;
  nombre_participants: number;
  budget_total: number;
  cout: number;
  formation?: Formation[] | null;
}
