import { HttpErrorResponse } from '@angular/common/http';

/** Libellés français des enums du backend (les valeurs envoyées à l'API restent celles des enums). */
export interface Option { value: string; label: string; }

export const NIVEAUX: Option[] = [
  { value: 'Licence', label: 'Licence' },
  { value: 'Master', label: 'Master' },
  { value: 'Cycle', label: "Cycle d'ingénieur" },
];

export const SPECIALITES: Option[] = [
  { value: 'Génie_Logiciel', label: 'Génie logiciel' },
  { value: 'Data_Science', label: 'Data science' },
  { value: 'Cloud', label: 'IoT, cloud et cybersécurité' },
  { value: 'RealiteV', label: 'Réalité virtuelle et gaming' },
  { value: 'informatique_mutimedia', label: 'Informatique et multimédia' },
  { value: 'Management', label: 'Management' },
  { value: 'Supply_Chain_Management', label: 'Supply chain management' },
  { value: 'Transformation_Digitale', label: 'Transformation digitale' },
  { value: 'Marketing_Digitale', label: 'Marketing digital et data analytics' },
  { value: 'international_Management', label: 'Management international' },
];

export const ETATS: Option[] = [
  { value: 'En_cours', label: 'En attente' },
  { value: 'Valider', label: 'Validée' },
  { value: 'Annuler', label: 'Annulée' },
];

export const ROLES: Option[] = [
  { value: 'Admin', label: 'Administrateur' },
  { value: 'Responsable', label: 'Responsable' },
  { value: 'Collaborateur', label: 'Collaborateur' },
];

const TABLES: Record<string, Option[]> = {
  niveau: NIVEAUX,
  specialite: SPECIALITES,
  etat: ETATS,
  role: ROLES,
};

export function labelOf(type: string, value: string | null | undefined): string {
  if (value == null || value === '') { return '—'; }
  const found = TABLES[type]?.find((o) => o.value === value);
  return found ? found.label : String(value).replace(/_/g, ' ');
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Date de l'API (« yyyy-MM-dd », date ISO ou timestamp) -> objet Date local, ou null. */
export function parseDate(value: unknown): Date | null {
  if (value == null || value === '') { return null; }
  if (typeof value === 'string') {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (m) { return new Date(+m[1], +m[2] - 1, +m[3]); }
  }
  const d = new Date(value as string | number);
  return isNaN(d.getTime()) ? null : d;
}

/** « 12/03/2027 », ou « — » si la date est absente. */
export function formatDate(value: unknown): string {
  const d = parseDate(value);
  return d ? `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}` : '—';
}

/** « 12/03/2027 à 09:30 » */
export function formatDateTime(value: unknown): string {
  const d = parseDate(value);
  return d ? `${formatDate(d)} à ${pad(d.getHours())}:${pad(d.getMinutes())}` : '—';
}

/** Valeur pour un champ <input type="date"> : « yyyy-MM-dd ». */
export function toDateInput(value: unknown): string {
  const d = parseDate(value);
  return d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : '';
}

/** Heure de l'API (« HH:mm:ss » ou date ISO) -> « HH:mm » pour l'affichage et <input type="time">. */
export function toTimeInput(value: unknown): string {
  if (value == null || value === '') { return ''; }
  if (typeof value === 'string') {
    const m = /^(\d{2}):(\d{2})(:\d{2})?$/.exec(value);
    if (m) { return `${m[1]}:${m[2]}`; }
  }
  const d = new Date(value as string | number);
  return isNaN(d.getTime()) ? '' : `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function formatHeure(value: unknown): string {
  const t = toTimeInput(value);
  return t ? t.replace(':', ' h ') : '—';
}

/** « HH:mm » -> date ISO attendue par le backend pour un champ java.util.Date (TemporalType.TIME). */
export function timeToIso(time: string): string | null {
  const m = /^(\d{2}):(\d{2})/.exec(time || '');
  if (!m) { return null; }
  const d = new Date();
  d.setHours(+m[1], +m[2], 0, 0);
  return d.toISOString();
}

/** Âge en années révolues à partir d'une date de naissance. */
export function ageFrom(value: unknown): number | null {
  const d = parseDate(value);
  if (!d) { return null; }
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  if (now.getMonth() < d.getMonth() || (now.getMonth() === d.getMonth() && now.getDate() < d.getDate())) { age--; }
  return age >= 0 ? age : null;
}

export function initials(prenom?: string | null, nom?: string | null): string {
  const a = (prenom || '').trim().charAt(0);
  const b = (nom || '').trim().charAt(0);
  return (a + b).toUpperCase() || '?';
}

/** Message lisible à partir d'une erreur HTTP (le backend renvoie { message } dans ErrorDto). */
export function apiError(err: unknown, fallback = 'Une erreur est survenue. Veuillez réessayer.'): string {
  if (err instanceof HttpErrorResponse) {
    if (err.status === 0) { return 'Serveur injoignable. Vérifiez que l’API est démarrée.'; }
    const body = err.error;
    if (body && typeof body === 'object' && typeof body.message === 'string' && body.message.trim()) { return body.message; }
    if (typeof body === 'string' && body.trim() && body.length < 200 && !body.trim().startsWith('<')) { return body; }
  }
  return fallback;
}
