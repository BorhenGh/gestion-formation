import { Pipe, PipeTransform } from '@angular/core';
import { formatDate, formatDateTime, formatHeure, labelOf } from './labels';

/** {{ formation.specialite | label:'specialite' }} */
@Pipe({ name: 'label' })
export class LabelPipe implements PipeTransform {
  transform(value: string | null | undefined, type: string): string { return labelOf(type, value); }
}

/** {{ formation.date_formation | dateFr }} -> 12/03/2027 */
@Pipe({ name: 'dateFr' })
export class DateFrPipe implements PipeTransform {
  transform(value: unknown, withTime = false): string { return withTime ? formatDateTime(value) : formatDate(value); }
}

/** {{ formation.heure_formation | heure }} -> 09 h 30 */
@Pipe({ name: 'heure' })
export class HeurePipe implements PipeTransform {
  transform(value: unknown): string { return formatHeure(value); }
}

/** {{ formation.cout | dinars }} -> 1 200 DT */
@Pipe({ name: 'dinars' })
export class DinarsPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value == null || isNaN(+value)) { return '—'; }
    return `${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(+value)} DT`;
  }
}

/** {{ utilisateur | initials }} -> « YB » (avatar sans photo) */
@Pipe({ name: 'initials' })
export class InitialsPipe implements PipeTransform {
  transform(user: { prenom?: string | null; nom?: string | null } | null | undefined): string {
    const a = (user?.prenom || '').trim().charAt(0);
    const b = (user?.nom || '').trim().charAt(0);
    return (a + b).toUpperCase() || '?';
  }
}
