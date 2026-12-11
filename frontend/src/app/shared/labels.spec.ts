import { HttpErrorResponse } from '@angular/common/http';
import {
  ETATS, NIVEAUX, ROLES, SPECIALITES, ageFrom, apiError, formatDate, formatDateTime, formatHeure,
  initials, labelOf, parseDate, timeToIso, toDateInput, toTimeInput,
} from './labels';

describe('labels (libellés, dates et erreurs)', () => {
  it('garde les valeurs des enums du backend', () => {
    expect(NIVEAUX.map((o) => o.value)).toEqual(['Licence', 'Master', 'Cycle']);
    expect(ETATS.map((o) => o.value).sort()).toEqual(['Annuler', 'En_cours', 'Valider']);
    expect(ROLES.map((o) => o.value).sort()).toEqual(['Admin', 'Collaborateur', 'Responsable']);
    expect(SPECIALITES.length).toBe(10);
    expect(SPECIALITES.map((o) => o.value)).toContain('informatique_mutimedia');
  });

  it('traduit une valeur d’enum en libellé français', () => {
    expect(labelOf('etat', 'En_cours')).toBe('En attente');
    expect(labelOf('etat', 'Valider')).toBe('Validée');
    expect(labelOf('niveau', 'Cycle')).toBe("Cycle d'ingénieur");
    expect(labelOf('role', 'Admin')).toBe('Administrateur');
  });

  it('affiche une valeur inconnue sans tiret bas et un tiret pour une valeur vide', () => {
    expect(labelOf('specialite', 'Autre_Valeur')).toBe('Autre Valeur');
    expect(labelOf('etat', null)).toBe('—');
    expect(labelOf('etat', '')).toBe('—');
  });

  it('lit une date « yyyy-MM-dd » comme une date locale', () => {
    const d = parseDate('2027-03-12');
    expect(d?.getFullYear()).toBe(2027);
    expect(d?.getMonth()).toBe(2);
    expect(d?.getDate()).toBe(12);
    expect(parseDate('pas une date')).toBeNull();
    expect(parseDate(null)).toBeNull();
  });

  it('formate les dates en jj/mm/aaaa', () => {
    expect(formatDate('2027-03-02')).toBe('02/03/2027');
    expect(formatDate(undefined)).toBe('—');
    expect(formatDateTime(new Date(2027, 2, 2, 9, 5))).toBe('02/03/2027 à 09:05');
    expect(toDateInput(new Date(2027, 0, 9))).toBe('2027-01-09');
    expect(toDateInput('')).toBe('');
  });

  it('formate les heures', () => {
    expect(toTimeInput('09:30:00')).toBe('09:30');
    expect(toTimeInput('14:05')).toBe('14:05');
    expect(toTimeInput(null)).toBe('');
    expect(formatHeure('09:30:00')).toBe('09 h 30');
    expect(formatHeure('')).toBe('—');
  });

  it('convertit une heure « HH:mm » en date ISO pour l’API', () => {
    const iso = timeToIso('14:30');
    expect(iso).not.toBeNull();
    const d = new Date(iso as string);
    expect(d.getHours()).toBe(14);
    expect(d.getMinutes()).toBe(30);
    expect(timeToIso('')).toBeNull();
  });

  it('calcule l’âge en années révolues', () => {
    const now = new Date();
    const hier = new Date(now.getFullYear() - 30, now.getMonth(), now.getDate() - 1);
    const demain = new Date(now.getFullYear() - 30, now.getMonth(), now.getDate() + 1);
    expect(ageFrom(hier)).toBe(30);
    expect(ageFrom(demain)).toBe(29);
    expect(ageFrom(null)).toBeNull();
    expect(ageFrom(new Date(now.getFullYear() + 2, 0, 1))).toBeNull();
  });

  it('calcule les initiales de l’avatar', () => {
    expect(initials('leila', 'haddad')).toBe('LH');
    expect(initials(' Yasmine ', null)).toBe('Y');
    expect(initials(null, null)).toBe('?');
  });

  it('tire un message lisible d’une erreur HTTP', () => {
    expect(apiError(new HttpErrorResponse({ status: 0 }))).toContain('Serveur injoignable');
    expect(apiError(new HttpErrorResponse({ status: 400, error: { message: 'Quota atteint' } }))).toBe('Quota atteint');
    expect(apiError(new HttpErrorResponse({ status: 500, error: '<html>Erreur</html>' }), 'Message par défaut')).toBe('Message par défaut');
    expect(apiError(new Error('x'), 'Message par défaut')).toBe('Message par défaut');
  });
});
