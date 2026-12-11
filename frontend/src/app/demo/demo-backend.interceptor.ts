/**
 * DÉMO UNIQUEMENT : faux backend pour montrer le front en ligne sans l'API Spring Boot.
 * Chaque appel à environment.apiUrl (/api/v1/auth/** et /gestionformation/v1/**) reçoit une réponse
 * calculée à partir de données fictives gardées dans le localStorage. Les routes, les noms de champs,
 * les valeurs d'enum et les règles (quota, doublon de demande…) suivent les contrôleurs Spring.
 * Comme le backend, les routes métier ne vérifient pas le rôle : ce sont les menus et les gardes du
 * front qui séparent les rôles. Actif seulement dans le build « demo » (environment.demo = true).
 *
 * Deux règles n'existent que dans la démo, pour qu'un visiteur ne la casse pas pour les suivants sur
 * le même navigateur : les comptes des boutons de la page de connexion (demoAccounts) ne
 * peuvent être ni supprimés ni changer d'email ou de mot de passe, et les dates des formations et des
 * demandes avancent quand le visiteur revient plus d'une semaine après (voir keepUpcoming).
 */
import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Observable, delay, of, throwError } from 'rxjs';
import { demoAccounts, demoPassword, environment } from 'src/environments/environment';
import { Competence } from '../models/competence';
import { EtatDemande } from '../models/demande-formation';
import { Formation } from '../models/Formation';
import { PlanFormation } from '../models/plan-formation';
import { Role } from '../models/role';
import { Utilisateur } from '../models/utilisateur';
import { NIVEAUX, SPECIALITES, parseDate, toDateInput, toTimeInput } from '../shared/labels';

const AUTH = '/api/v1/auth';
const ROOT = '/gestionformation/v1';
/** Clé versionnée : changer le suffixe quand la forme des données change, les anciennes sont alors ignorées. */
const KEY = 'demo-db.v1';
const DEMO_PASSWORD = demoPassword;
/** Visiteur qui revient : à partir de ce nombre de jours, les dates des formations et des demandes sont avancées. */
const SHIFT_AFTER_DAYS = 7;

type DemoUser = Utilisateur & { password: string };
interface DemoDemande { iddemande: number; etat: EtatDemande; formation: number; collaborateur: number; heureFormation: string; }
interface DemoLink { collaborateur: number; competence: number; }
interface DemoDb {
  /** Jour (« yyyy-MM-dd ») auquel les dates relatives des formations et des demandes ont été calculées. */
  jour?: string;
  utilisateurs: DemoUser[];
  formations: Formation[];
  competences: Competence[];
  liens: DemoLink[];
  demandes: DemoDemande[];
  plans: PlanFormation[];
}

// ---------------------------------------------------------------- données de départ (fictives)
function seed(): DemoDb {
  const day = (offset: number) => { const d = new Date(); d.setDate(d.getDate() + offset); return toDateInput(d); };
  const stamp = (offset: number, hour: number) => { const d = new Date(); d.setDate(d.getDate() + offset); d.setHours(hour, 15, 0, 0); return d.toISOString(); };

  const user = (id: number, prenom: string, nom: string, email: string, role: Role, naissance: string, telephone: number, extra: Partial<Utilisateur>): DemoUser => ({
    id_user: id, prenom, nom, email, role, naissance, age: new Date().getFullYear() - +naissance.slice(0, 4), telephone,
    pays: 'Tunisie', pseudo: (prenom.charAt(0) + nom).toLowerCase().replace(/[^a-z]/g, ''), password: DEMO_PASSWORD, ...extra,
  });
  const collab = (id: number, prenom: string, nom: string, email: string, naissance: string, telephone: number, diplome: string, niveau: string) =>
    user(id, prenom, nom, email, Role.Collaborateur, naissance, telephone, { diplome, niveau });

  const utilisateurs: DemoUser[] = [
    user(1, 'Mourad', 'Ferchichi', 'admin@demo.tn', Role.Admin, '1984-03-12', 20000001, {}),
    user(2, 'Leila', 'Haddad', 'responsable@demo.tn', Role.Responsable, '1986-09-25', 20000002, { grade: 'Responsable pédagogique', specialite: 'Génie_Logiciel' }),
    user(3, 'Hatem', 'Bouzid', 'hatem.bouzid@demo.tn', Role.Responsable, '1981-01-30', 20000003, { grade: 'Chef de département', specialite: 'Management' }),
    collab(4, 'Yasmine', 'Ben Salah', 'collaborateur@demo.tn', '1999-06-14', 20000004, 'Licence en informatique', 'Licence'),
    collab(5, 'Karim', 'Jaziri', 'karim.jaziri@demo.tn', '1997-11-02', 20000005, 'Master en génie logiciel', 'Master'),
    collab(6, 'Ines', 'Mabrouk', 'ines.mabrouk@demo.tn', '2000-02-19', 20000006, 'Licence en informatique de gestion', 'Licence'),
    collab(7, 'Mehdi', 'Chaabane', 'mehdi.chaabane@demo.tn', '1996-08-07', 20000007, 'Diplôme d’ingénieur en informatique', 'Cycle'),
    collab(8, 'Salma', 'Gharbi', 'salma.gharbi@demo.tn', '1998-04-23', 20000008, 'Master en data science', 'Master'),
    collab(9, 'Anis', 'Belhadj', 'anis.belhadj@demo.tn', '1995-12-11', 20000009, 'Licence en marketing', 'Licence'),
    collab(10, 'Rania', 'Khemiri', 'rania.khemiri@demo.tn', '2001-07-03', 20000010, 'Licence en multimédia', 'Licence'),
    collab(11, 'Walid', 'Hamdi', 'walid.hamdi@demo.tn', '1994-05-28', 20000011, 'Diplôme d’ingénieur réseaux', 'Cycle'),
    collab(12, 'Nour', 'Ben Amor', 'nour.benamor@demo.tn', '1999-10-16', 20000012, 'Master en management', 'Master'),
    collab(13, 'Fares', 'Zidi', 'fares.zidi@demo.tn', '2000-01-09', 20000013, 'Licence en logistique', 'Licence'),
  ];

  const f = (id: number, titre: string, description: string, niveau: string, specialite: string, offset: number, heure: string, cout: number, quota: number): Formation => ({
    idformation: id, titre, description, niveau, specialite, date_formation: day(offset), heure_formation: `${heure}:00`, lien: null, cout, quota_max: quota, nbre_places: 0,
  });
  const formations: Formation[] = [
    f(1, 'Angular : développer une application web', 'Composants, formulaires réactifs, routage et appels HTTP sur un cas pratique.', 'Licence', 'Génie_Logiciel', 10, '09:00', 450, 12),
    f(2, 'Spring Boot et API REST sécurisées', 'Créer une API REST avec Spring Boot, JPA et une authentification par jeton JWT.', 'Master', 'Génie_Logiciel', 17, '09:30', 520, 10),
    f(3, 'Introduction à la data science avec Python', 'Nettoyer, explorer et visualiser des données avec pandas et matplotlib.', 'Licence', 'Data_Science', 24, '14:00', 380, 15),
    f(4, 'Machine learning : les bases', 'Régression, classification et évaluation d’un modèle avec scikit-learn.', 'Master', 'Data_Science', 38, '09:00', 600, 8),
    f(5, 'Docker et Kubernetes pour les développeurs', 'Conteneuriser une application et la déployer sur un cluster.', 'Cycle', 'Cloud', 31, '10:00', 650, 10),
    f(6, 'Cybersécurité : les bonnes pratiques', 'Mots de passe, hameçonnage, mises à jour : les réflexes à adopter au quotidien.', 'Licence', 'Cloud', 45, '14:30', 300, 20),
    f(7, 'Réalité virtuelle : prototyper avec Unity', 'Construire une première scène interactive en réalité virtuelle.', 'Master', 'RealiteV', 52, '09:00', 480, 8),
    f(8, 'Design d’interfaces et multimédia', 'Maquettes, couleurs, typographie et accessibilité d’une interface.', 'Licence', 'informatique_mutimedia', 14, '13:30', 250, 12),
    f(9, 'Gestion de projet agile avec Scrum', 'Rôles, cérémonies et outils pour mener un projet en équipe.', 'Cycle', 'Management', 7, '09:00', 350, 3),
    f(10, 'Supply chain : piloter les flux', 'Prévisions, stocks et indicateurs de la chaîne logistique.', 'Master', 'Supply_Chain_Management', 60, '10:00', 420, 12),
    f(11, 'Réussir la transformation digitale', 'Cartographier les processus et conduire le changement.', 'Cycle', 'Transformation_Digitale', 66, '14:00', 400, 15),
    f(12, 'Marketing digital et data analytics', 'Mesurer une campagne et lire un tableau de bord d’audience.', 'Licence', 'Marketing_Digitale', -12, '09:30', 280, 15),
  ];

  const d = (id: number, collaborateur: number, formation: number, etat: EtatDemande, offset: number): DemoDemande =>
    ({ iddemande: id, collaborateur, formation, etat, heureFormation: stamp(offset, 8 + (id % 9)) });
  const demandes: DemoDemande[] = [
    d(1, 4, 1, 'Valider', -9), d(2, 4, 3, 'En_cours', -2), d(3, 4, 12, 'Valider', -30), d(4, 4, 6, 'Annuler', -6),
    d(5, 5, 1, 'Valider', -8), d(6, 5, 2, 'En_cours', -1),
    d(7, 6, 1, 'En_cours', -3), d(8, 6, 9, 'Valider', -12),
    d(9, 7, 9, 'Valider', -11), d(10, 7, 5, 'En_cours', -4),
    d(11, 8, 9, 'Valider', -10), d(12, 8, 2, 'Valider', -7),
    d(13, 9, 3, 'Valider', -5), d(14, 9, 8, 'En_cours', -1),
    d(15, 10, 4, 'Annuler', -14),
  ];
  // Comme dans le backend, nbre_places compte les demandes validées.
  demandes.filter((x) => x.etat === 'Valider').forEach((x) => { formations.find((y) => y.idformation === x.formation)!.nbre_places++; });

  const c = (id: number, nom: string, score: number, lien: string): Competence => ({ id, nom, score, lien });
  const competences: Competence[] = [
    c(1, 'Angular', 80, 'https://angular.io/docs'),
    c(2, 'Spring Boot', 85, 'https://spring.io/projects/spring-boot'),
    c(3, 'Java', 80, 'https://dev.java/learn/'),
    c(4, 'Python', 75, 'https://docs.python.org/fr/3/tutorial/'),
    c(5, 'SQL', 70, 'https://developer.mozilla.org/fr/docs/Glossary/SQL'),
    c(6, 'Docker', 65, 'https://docs.docker.com/get-started/'),
    c(7, 'Git', 60, 'https://git-scm.com/book/fr/v2'),
    c(8, 'Gestion de projet agile', 70, 'https://scrumguides.org/'),
    c(9, 'Communication', 55, ''),
    c(10, 'Anglais professionnel', 60, ''),
    c(11, 'Analyse de données', 75, 'https://pandas.pydata.org/docs/'),
    c(12, 'Cybersécurité', 70, 'https://owasp.org/www-project-top-ten/'),
  ];
  const liens: DemoLink[] = ([[4, 1], [4, 2], [4, 7], [5, 3], [5, 5], [6, 1], [6, 7], [6, 8], [7, 4], [7, 11], [8, 2], [8, 3], [8, 6],
    [9, 9], [9, 10], [10, 4], [11, 12], [11, 6], [13, 7]] as [number, number][]).map(([collaborateur, competence]) => ({ collaborateur, competence }));

  const mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const history: [number, number, number, number][] = [[9, 14, 3810, 5460], [8, 11, 3290, 4180], [8, 17, 3350, 6730], [7, 9, 2940, 3420], [6, 12, 2480, 4350], [6, 8, 2390, 2960], [5, 6, 1980, 2210]];
  const plans: PlanFormation[] = history.map(([nombre_formations, nombre_participants, cout, budget_total], i) => {
    const date = new Date(); date.setDate(date.getDate() - 45 * (i + 1));
    return { id: history.length - i, titre: `Plan de formation ${mois[date.getMonth()]} ${date.getFullYear()}`, date_debut: toDateInput(date), date_fin: null, nombre_formations, nombre_participants, cout, budget_total, formation: [] };
  });
  plans.unshift({ ...globalPlan(formations), id: history.length + 1, titre: 'Plan global en cours', date_debut: day(-3) });

  return { jour: day(0), utilisateurs, formations, competences, liens, demandes, plans };
}

/** Même calcul que PlanFormationServiceImpl.genererPlanGlobal. */
function globalPlan(formations: Formation[]): PlanFormation {
  return {
    id: null, titre: '', date_debut: null, date_fin: null,
    nombre_formations: formations.length,
    nombre_participants: formations.reduce((n, x) => n + x.nbre_places, 0),
    cout: formations.reduce((n, x) => n + x.cout, 0),
    budget_total: formations.reduce((n, x) => n + x.cout * x.nbre_places, 0),
    formation: [],
  };
}

const TABLES: (keyof DemoDb)[] = ['utilisateurs', 'formations', 'competences', 'liens', 'demandes', 'plans'];

function load(): DemoDb {
  try {
    const raw = localStorage.getItem(KEY);
    const db = raw ? (JSON.parse(raw) as DemoDb) : null;
    if (db && TABLES.every((table) => Array.isArray(db[table]))) { return keepUpcoming(db); }
  } catch { /* données illisibles : on repart du jeu de départ */ }
  const db = seed(); save(db); return db;
}
function save(db: DemoDb): void { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { /* stockage indisponible */ } }

/**
 * Les dates du jeu de départ sont relatives au jour de la première visite. Quand le visiteur revient
 * une semaine ou plus après, les formations et les demandes avancent du même nombre de jours : le
 * catalogue garde des formations à venir, et les comptes comme les modifications du visiteur sont conservés.
 */
function keepUpcoming(db: DemoDb): DemoDb {
  const today = toDateInput(new Date());
  const from = parseDate(db.jour);
  if (!from) { db.jour = today; save(db); return db; }
  const days = Math.round((parseDate(today)!.getTime() - from.getTime()) / 86_400_000);
  if (days < SHIFT_AFTER_DAYS) { return db; }
  const later = (value: unknown): Date | null => { const d = parseDate(value); if (d) { d.setDate(d.getDate() + days); } return d; };
  db.formations.forEach((f) => { f.date_formation = toDateInput(later(f.date_formation)) || f.date_formation; });
  db.demandes.forEach((dm) => { dm.heureFormation = later(dm.heureFormation)?.toISOString() ?? dm.heureFormation; });
  db.jour = today;
  save(db);
  return db;
}

/** Page de connexion de la démo (jeton DEMO_RESET) : efface les modifications du visiteur et recrée le jeu de départ. */
export function resetDemoData(): void {
  try { localStorage.removeItem(KEY); } catch { /* stockage indisponible */ }
  save(seed());
}

// ---------------------------------------------------------------- outils
const ok = (body: unknown, status = 200): Observable<HttpEvent<unknown>> => of(new HttpResponse({ status, body })).pipe(delay(150));
const fail = (status: number, message: string, url: string): Observable<HttpEvent<unknown>> =>
  throwError(() => new HttpErrorResponse({ status, url, error: { httpcode: status, code: null, message, errors: [] } })).pipe(delay(150));
const nextId = (ids: (number | null)[]): number => Math.max(0, ...ids.map((x) => x ?? 0)) + 1;
const sameMail = (a: unknown, b: unknown) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase();
const text = (v: unknown): string | null => (v == null ? null : String(v));
/** Comptes des boutons de la page de connexion : la démo les garde utilisables (ni suppression, ni changement d'email ou de mot de passe). */
const isDemoAccount = (u: DemoUser): boolean => demoAccounts.some((a) => sameMail(a.email, u.email));
const ROLES = Object.values(Role) as string[];

function b64url(o: object): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}
/** Faux JWT (alg « none ») : comme celui du backend, il ne porte que l'email (sub) et les dates. */
function fakeJwt(u: DemoUser, hours: number): string {
  const now = Math.floor(Date.now() / 1000);
  return `${b64url({ alg: 'none', typ: 'JWT' })}.${b64url({ sub: u.email, iat: now, exp: now + hours * 3600 })}.demo`;
}
function mailOfToken(header: string | null): string | null {
  try {
    const part = (header ?? '').replace(/^Bearer /, '').split('.')[1];
    const json = JSON.parse(decodeURIComponent(escape(atob(part.replace(/-/g, '+').replace(/_/g, '/')))));
    return json.exp * 1000 > Date.now() ? String(json.sub) : null;
  } catch { return null; }
}

@Injectable()
export class DemoBackendInterceptor implements HttpInterceptor {
  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    if (!environment.demo || !req.url.startsWith(environment.apiUrl)) { return next.handle(req); }
    const full = decodeURIComponent(req.url.slice(environment.apiUrl.length).split('?')[0]);
    try {
      if (full.startsWith(AUTH + '/')) { return this.auth(req, full.slice(AUTH.length)); }
      if (full.startsWith(ROOT + '/')) { return this.api(req, full.slice(ROOT.length)); }
      return fail(404, `Route de démo inconnue : ${req.method} ${full}`, req.url);
    } catch (e) {
      return fail(500, 'Erreur du faux backend de démonstration.', req.url);
    }
  }

  // -------------------------------------------------------------- /api/v1/auth
  private auth(req: HttpRequest<any>, path: string): Observable<HttpEvent<unknown>> {
    const db = load();
    const m = req.method;
    const body = req.body ?? {};
    const tokens = (u: DemoUser) => ({ access_token: fakeJwt(u, 24), refresh_token: fakeJwt(u, 24 * 7) });

    if (path === '/authenticate' && m === 'POST') {
      const u = db.utilisateurs.find((x) => sameMail(x.email, body.email) && x.password === body.password);
      // Comme AuthenticationController : 401 si l'email ou le mot de passe est faux.
      return u ? ok(tokens(u)) : fail(401, 'Email ou mot de passe incorrect.', req.url);
    }
    if (path === '/register' && m === 'POST') {
      if (!String(body.email ?? '').trim() || !String(body.password ?? '').trim()) { return fail(400, 'L\'email et le mot de passe sont obligatoires', req.url); }
      if (db.utilisateurs.some((x) => sameMail(x.email, body.email))) { return fail(409, 'Un compte existe déjà avec cet email.', req.url); }
      if (!ROLES.includes(body.role)) { return fail(400, 'Erreur ', req.url); }
      // Mêmes champs que AuthenticationService.register selon le rôle.
      const u: DemoUser = {
        id_user: nextId(db.utilisateurs.map((x) => x.id_user)), prenom: body.firstname ?? '', nom: body.lastname ?? '',
        email: String(body.email ?? '').trim(), password: String(body.password ?? ''), role: body.role as Role,
        age: 0, naissance: null, telephone: 0, pays: null, pseudo: null,
      };
      if (u.role === Role.Collaborateur) { u.niveau = text(body.niveau); u.diplome = text(body.diplome); u.naissance = toDateInput(body.naissance) || null; }
      else { u.age = Math.trunc(+body.age || 0); }
      if (u.role === Role.Responsable) { u.grade = text(body.grade); u.specialite = text(body.specialite); }
      db.utilisateurs.push(u); save(db);
      return ok(tokens(u));
    }
    if (path === '/logout') { return ok(null); }
    if (path === '/current-user' && m === 'GET') {
      const mail = mailOfToken(req.headers.get('Authorization'));
      const u = mail ? db.utilisateurs.find((x) => sameMail(x.email, mail)) : undefined;
      return u ? ok(this.pub(u)) : fail(404, 'Utilisateur introuvable.', req.url);
    }
    if (path === '/refresh-token' && m === 'POST') {
      const mail = mailOfToken(req.headers.get('Authorization'));
      const u = mail ? db.utilisateurs.find((x) => sameMail(x.email, mail)) : undefined;
      return u ? ok(tokens(u)) : ok(null);
    }
    return fail(404, `Route de démo inconnue : ${m} ${AUTH}${path}`, req.url);
  }

  // -------------------------------------------------------------- /gestionformation/v1
  private api(req: HttpRequest<any>, path: string): Observable<HttpEvent<unknown>> {
    const db = load();
    const m = req.method;
    const body = req.body ?? {};
    const url = req.url;
    let x: RegExpMatchArray | null;

    const users = db.utilisateurs;
    const collabs = () => users.filter((u) => u.role === Role.Collaborateur);
    const responsables = () => users.filter((u) => u.role === Role.Responsable);
    const formation = (id: unknown) => db.formations.find((f) => f.idformation === +(id as number));
    const demande = (dm: DemoDemande) => {
      const u = users.find((v) => v.id_user === dm.collaborateur);
      return { iddemande: dm.iddemande, etat: dm.etat, formation: formation(dm.formation) ?? null, collaborateur: u ? this.pub(u) : null, heureFormation: dm.heureFormation };
    };
    const demandes = (test: (dm: DemoDemande) => boolean = () => true) => db.demandes.filter(test).map(demande);
    const count = (etat: EtatDemande) => db.demandes.filter((dm) => dm.etat === etat).length;
    const notFound = (what: string) => fail(404, `${what} introuvable.`, url);

    // ---- utilisateurs
    if ((x = path.match(/^\/user\/email\/(.+)$/)) && m === 'GET') {
      const u = users.find((v) => sameMail(v.email, x![1]));
      return u ? ok(this.pub(u)) : notFound('Utilisateur');
    }
    if (path === '/utilisateurs/All' && m === 'GET') { return ok(users.map((u) => this.pub(u))); }
    if ((x = path.match(/^\/utilisateurs\/(\d+)$/)) && m === 'GET') { const u = users.find((v) => v.id_user === +x![1]); return ok(u ? this.pub(u) : null); }
    if ((x = path.match(/^\/(utilisateurs|collaborateur|responsable)\/delete\/(\d+)$/)) && m === 'DELETE') {
      const id = +x[2];
      const role = x[1] === 'collaborateur' ? Role.Collaborateur : x[1] === 'responsable' ? Role.Responsable : null;
      const i = users.findIndex((v) => v.id_user === id && (!role || v.role === role));
      if (i >= 0) {
        // Règle propre à la démo (le backend, lui, supprime tout compte).
        if (isDemoAccount(users[i])) { return fail(403, 'Ce compte de démonstration ne peut pas être supprimé : il sert à la connexion de la démo.', url); }
        // Comme le backend : les demandes validées du collaborateur libèrent leur place avant de disparaître.
        db.demandes.filter((dm) => dm.collaborateur === id && dm.etat === 'Valider').forEach((dm) => {
          const f = formation(dm.formation);
          if (f && f.nbre_places > 0) { f.nbre_places--; }
        });
        users.splice(i, 1);
        // Cascade JPA : les demandes et les compétences déclarées du compte disparaissent avec lui.
        db.demandes = db.demandes.filter((dm) => dm.collaborateur !== id);
        db.liens = db.liens.filter((l) => l.collaborateur !== id);
        save(db);
      }
      return ok(null);
    }
    if (path === '/utilisateurs/create' || path === '/collaborateur/create' || path === '/responsable/create') {
      if (m !== 'POST') { return fail(405, 'Méthode non autorisée.', url); }
      const role = path.startsWith('/collaborateur') ? Role.Collaborateur : path.startsWith('/responsable') ? Role.Responsable : (body.role as Role);
      const u: DemoUser = { ...this.fields(body, role), id_user: nextId(users.map((v) => v.id_user)), email: String(body.email ?? ''), role, password: String(body.password ?? '') };
      users.push(u); save(db);
      return ok(this.pub(u));
    }

    // ---- collaborateurs et responsables
    if (path === '/collaborateur/All' && m === 'GET') { return ok(collabs().map((u) => this.pub(u))); }
    if (path === '/responsable/All' && m === 'GET') { return ok(responsables().map((u) => this.pub(u))); }
    if (path === '/total' && m === 'GET') { return ok(collabs().length); }
    if ((x = path.match(/^\/(collaborateur|responsable)\/(\d+)$/)) && m === 'GET') {
      const role = x[1] === 'collaborateur' ? Role.Collaborateur : Role.Responsable;
      const u = users.find((v) => v.id_user === +x![2] && v.role === role);
      return ok(u ? this.pub(u) : null);
    }
    if ((x = path.match(/^\/collaborateur\/(\d+)$/) ?? path.match(/^\/responsable\/update\/(\d+)$/)) && m === 'PUT') {
      const role = path.startsWith('/collaborateur') ? Role.Collaborateur : Role.Responsable;
      const u = users.find((v) => v.id_user === +x![1] && v.role === role);
      if (!u) { return notFound('Compte'); }
      // Comme le backend : 400 sans message si l'email appartient déjà à un autre compte.
      if (users.some((v) => v.id_user !== u.id_user && sameMail(v.email, body.email))) {
        return throwError(() => new HttpErrorResponse({ status: 400, url, error: null })).pipe(delay(150));
      }
      const email = String(body.email ?? u.email).trim() || u.email;
      // Règle propre à la démo : les comptes des boutons de connexion gardent leur email et leur mot de passe.
      if (isDemoAccount(u) && (!sameMail(email, u.email) || (body.password && String(body.password) !== u.password))) {
        return fail(403, 'Compte de démonstration : son email et son mot de passe ne peuvent pas être modifiés.', url);
      }
      Object.assign(u, this.fields(body, role), { email });
      if (body.password) { u.password = String(body.password); }
      save(db);
      return ok(this.pub(u));
    }

    // ---- compétences d'un collaborateur
    if ((x = path.match(/^\/collaborateurs\/competences\/(\d+)\/collaborateurs$/)) && m === 'GET') {
      if (!db.competences.some((c) => c.id === +x![1])) { return notFound('Compétence'); }
      const ids = db.liens.filter((l) => l.competence === +x![1]).map((l) => l.collaborateur);
      return ok(collabs().filter((u) => ids.includes(u.id_user)).map((u) => this.pub(u)));
    }
    if ((x = path.match(/^\/collaborateurs\/(\d+)\/competences$/))) {
      const id = +x[1];
      if (!collabs().some((u) => u.id_user === id)) { return notFound('Collaborateur'); }
      if (m === 'GET') {
        const ids = db.liens.filter((l) => l.collaborateur === id).map((l) => l.competence);
        return ok(db.competences.filter((c) => ids.includes(c.id)));
      }
      if (m === 'POST') { return this.link(db, id, +body.id, url); }
    }
    if ((x = path.match(/^\/collaborateurs\/(\d+)\/competences\/(\d+)$/))) {
      const id = +x[1], cid = +x[2];
      if (m === 'POST') { return this.link(db, id, cid, url); }
      if (m === 'DELETE') {
        if (!collabs().some((u) => u.id_user === id) || !db.competences.some((c) => c.id === cid)) { return notFound('Collaborateur ou compétence'); }
        const i = db.liens.findIndex((l) => l.collaborateur === id && l.competence === cid);
        if (i < 0) { return fail(400, 'Cette compétence n’est pas dans le profil du collaborateur.', url); }
        db.liens.splice(i, 1); save(db);
        return ok(null);
      }
    }

    // ---- référentiel des compétences
    if (path === '/competence/All' && m === 'GET') { return ok(db.competences); }
    if (path === '/competence/create' && m === 'POST') {
      const c: Competence = { id: nextId(db.competences.map((v) => v.id)), nom: String(body.nom ?? ''), lien: String(body.lien ?? ''), score: +body.score || 0 };
      db.competences.push(c); save(db);
      return ok(c);
    }
    if ((x = path.match(/^\/competence\/update\/(\d+)$/)) && m === 'PUT') {
      const c = db.competences.find((v) => v.id === +x![1]);
      if (!c) { return notFound('Compétence'); }
      Object.assign(c, { nom: String(body.nom ?? ''), lien: String(body.lien ?? ''), score: +body.score || 0 }); save(db);
      return ok(c);
    }
    if ((x = path.match(/^\/competence\/delete\/(\d+)$/)) && m === 'DELETE') {
      db.competences = db.competences.filter((c) => c.id !== +x![1]);
      db.liens = db.liens.filter((l) => l.competence !== +x![1]); save(db);
      return ok(null);
    }
    if ((x = path.match(/^\/competence\/(\d+)$/)) && m === 'GET') { return ok(db.competences.find((c) => c.id === +x![1]) ?? null); }

    // ---- formations
    if (path === '/formations/All' && m === 'GET') { return ok(db.formations); }
    if (path === '/formations/dem' && m === 'GET') {
      const rows = db.formations.map((f) => [f, db.demandes.filter((dm) => dm.formation === f.idformation).length] as [Formation, number]);
      return ok(rows.sort((a, b) => b[1] - a[1]));
    }
    if (path === '/formations/create' && m === 'POST') {
      const invalid = this.formationError(body);
      if (invalid) { return fail(400, invalid, url); }
      const f: Formation = { ...this.formationFields(body), idformation: nextId(db.formations.map((v) => v.idformation)), nbre_places: Math.max(0, Math.trunc(+body.nbre_places || 0)) };
      db.formations.push(f); save(db);
      return ok(f);
    }
    if ((x = path.match(/^\/formtions\/(\d+)$/)) && m === 'GET') { return ok(formation(x[1]) ?? null); }
    if ((x = path.match(/^\/fo\/(\d+)$/)) && m === 'PUT') {
      const f = formation(x[1]);
      if (!f) { return notFound('Formation'); }
      const invalid = this.formationError(body);
      if (invalid) { return fail(400, invalid, url); }
      // Comme FormationServiceImpl.updateFormation : nbre_places n'est pas modifié.
      Object.assign(f, this.formationFields(body)); save(db);
      return ok(f);
    }
    if ((x = path.match(/^\/formations\/(\d+)$/)) && m === 'DELETE') {
      const id = +x[1];
      db.formations = db.formations.filter((f) => f.idformation !== id);
      // Cascade JPA : demandes de la formation, et plans qui la contiennent.
      db.demandes = db.demandes.filter((dm) => dm.formation !== id);
      db.plans = db.plans.filter((p) => !(p.formation ?? []).some((f) => f.idformation === id));
      save(db);
      return ok(null);
    }

    // ---- demandes de formation
    if (path === '/dmandeformation' && m === 'POST') {
      if (body.iddemande != null) { return fail(400, 'ID de demande de formation déjà défini', url); }
      const f = formation(body.formation?.idformation);
      const u = collabs().find((v) => v.id_user === +body.collaborateur?.id_user);
      if (!f || !u) { return fail(400, 'Enregistrement échoué : formation ou collaborateur non trouvé', url); }
      const exists = db.demandes.some((dm) => dm.formation === f.idformation && dm.collaborateur === u.id_user);
      if (exists || f.quota_max <= f.nbre_places) {
        return fail(400, 'Enregistrement échoué : demande de formation déjà existante ou nombre de places insuffisant', url);
      }
      const dm: DemoDemande = { iddemande: nextId(db.demandes.map((v) => v.iddemande)), etat: 'En_cours', formation: f.idformation, collaborateur: u.id_user, heureFormation: new Date().toISOString() };
      db.demandes.push(dm); save(db);
      return ok(demande(dm));
    }
    if ((x = path.match(/^\/(valider|annuler)\/(\d+)$/)) && m === 'PUT') {
      const dm = db.demandes.find((v) => v.iddemande === +x![2]);
      if (!dm) { return fail(404, `Demande de formation non trouvée avec l'ID : ${x[2]}`, url); }
      const f = formation(dm.formation);
      if (x[1] === 'valider' && dm.etat !== 'Valider') {
        if (!f || f.nbre_places >= f.quota_max) { return fail(400, 'La formation a atteint le quota maximum de participants', url); }
        f.nbre_places++; dm.etat = 'Valider';
      }
      if (x[1] === 'annuler') {
        // Une demande validée qu'on annule libère sa place.
        if (dm.etat === 'Valider' && f && f.nbre_places > 0) { f.nbre_places--; }
        dm.etat = 'Annuler';
      }
      save(db);
      return ok(demande(dm));
    }
    if (path === '/demandeformation/All' && m === 'GET') { return ok(demandes()); }
    if (path === '/nombrevalides' && m === 'GET') { return ok(count('Valider')); }
    if (path === '/nombreencours' && m === 'GET') { return ok(count('En_cours')); }
    if (path === '/nombreannulees' && m === 'GET') { return ok(count('Annuler')); }
    if (path === '/demandeformation/annuler/en_cours' && m === 'GET') { return ok(demandes((dm) => dm.etat === 'Annuler' || dm.etat === 'Valider')); }
    if ((x = path.match(/^\/demandeformation\/(encours|valider|annuler)\/(All|\d+)$/)) && m === 'GET') {
      const etat: EtatDemande = x[1] === 'encours' ? 'En_cours' : x[1] === 'valider' ? 'Valider' : 'Annuler';
      if (x[2] === 'All') { return ok(demandes((dm) => dm.etat === etat)); }
      if (!collabs().some((u) => u.id_user === +x![2])) { return notFound('Collaborateur'); }
      return ok(demandes((dm) => dm.etat === etat && dm.collaborateur === +x![2]));
    }
    if ((x = path.match(/^\/demandeformation\/collaborateur\/(\d+)$/)) && m === 'GET') {
      if (!collabs().some((u) => u.id_user === +x![1])) { return notFound('Collaborateur'); }
      return ok(demandes((dm) => dm.collaborateur === +x![1]));
    }
    if ((x = path.match(/^\/demandeformation\/valid\/(\d+)$/)) && m === 'GET') {
      // Le backend renvoie ici des tableaux : [titre, description, specialite, date, heure, etat].
      return ok(db.demandes.filter((dm) => dm.etat === 'Valider' && dm.collaborateur === +x![1]).map((dm) => {
        const f = formation(dm.formation);
        return [f?.titre, f?.description, f?.specialite, f?.date_formation, f?.heure_formation, dm.etat];
      }));
    }
    if ((x = path.match(/^\/demandeformation\/(\d+)$/)) && m === 'GET') { const dm = db.demandes.find((v) => v.iddemande === +x![1]); return ok(dm ? demande(dm) : null); }
    if ((x = path.match(/^\/demandeformations\/delete\/(\d+)$/)) && m === 'DELETE') {
      const dm = db.demandes.find((v) => v.iddemande === +x![1]);
      if (dm) {
        // Comme le backend : supprimer une demande validée libère sa place.
        const f = formation(dm.formation);
        if (dm.etat === 'Valider' && f && f.nbre_places > 0) { f.nbre_places--; }
        db.demandes = db.demandes.filter((v) => v !== dm); save(db);
      }
      return ok(null);
    }

    // ---- plans de formation
    if (path === '/plan/All' && m === 'GET') { return ok(db.plans); }
    if (path === '/genererplanglobal' && m === 'POST') {
      if (db.formations.length === 0) { return ok({ ...globalPlan([]), formation: null }); }
      const titre = String(typeof req.body === 'string' ? req.body : '').trim().replace(/^"(.*)"$/, '$1') || 'Plan de formation global';
      const plan: PlanFormation = { ...globalPlan(db.formations), id: nextId(db.plans.map((p) => p.id)), titre, date_debut: toDateInput(new Date()) };
      db.plans.push(plan); save(db);
      return ok(plan);
    }
    if (path === '/genererplanbyformation' && m === 'POST') { return ok(null); }
    if (path === '/planformation/create' && m === 'POST') {
      const plan: PlanFormation = {
        id: nextId(db.plans.map((p) => p.id)), titre: String(body.titre ?? ''), date_debut: toDateInput(body.date_debut) || null, date_fin: toDateInput(body.date_fin) || null,
        nombre_formations: Math.trunc(+body.nombre_formations || 0), nombre_participants: Math.trunc(+body.nombre_participants || 0),
        budget_total: +body.budget_total || 0, cout: +body.cout || 0,
        formation: ((body.formation ?? []) as Formation[]).map((v) => formation(v.idformation)).filter((v): v is Formation => !!v),
      };
      db.plans.push(plan); save(db);
      return ok(plan);
    }
    if ((x = path.match(/^\/planformation\/(\d+)$/))) {
      if (m === 'GET') { return ok(db.plans.find((p) => p.id === +x![1]) ?? null); }
      if (m === 'DELETE') { db.plans = db.plans.filter((p) => p.id !== +x![1]); save(db); return ok(null); }
    }

    return fail(404, `Route de démo inconnue : ${m} ${ROOT}${path}`, url);
  }

  // -------------------------------------------------------------- aides
  /** Utilisateur tel que le backend le renvoie : jamais le mot de passe. */
  private pub(u: DemoUser): Utilisateur {
    const { password: _password, ...rest } = u;
    return rest;
  }

  /** Champs modifiables d'un collaborateur ou d'un responsable (voir updateCollaborateur / updateResponsable). */
  private fields(body: any, role: Role): Omit<Utilisateur, 'id_user' | 'email' | 'role'> {
    const out: Omit<Utilisateur, 'id_user' | 'email' | 'role'> = {
      nom: String(body.nom ?? ''), prenom: String(body.prenom ?? ''), age: Math.trunc(+body.age || 0),
      naissance: toDateInput(body.naissance) || null, telephone: Math.trunc(+body.telephone || 0),
      pays: text(body.pays), pseudo: text(body.pseudo),
    };
    if (role === Role.Collaborateur) { out.diplome = text(body.diplome); out.niveau = text(body.niveau); }
    if (role === Role.Responsable) { out.grade = text(body.grade); out.specialite = text(body.specialite); }
    return out;
  }

  private formationFields(body: any): Omit<Formation, 'idformation' | 'nbre_places'> {
    const heure = toTimeInput(body.heure_formation);
    return {
      titre: String(body.titre ?? ''), description: String(body.description ?? ''), niveau: body.niveau ?? null, specialite: body.specialite ?? null,
      date_formation: toDateInput(body.date_formation), heure_formation: heure ? `${heure}:00` : '',
      lien: text(body.lien), cout: +body.cout || 0, quota_max: Math.trunc(+body.quota_max || 0),
    };
  }

  /** Le backend refuse (400) une valeur qui n'appartient pas aux enums Niveau et Specialitess. */
  private formationError(body: any): string | null {
    if (body.niveau != null && !NIVEAUX.some((n) => n.value === body.niveau)) { return 'Niveau inconnu.'; }
    if (body.specialite != null && !SPECIALITES.some((s) => s.value === body.specialite)) { return 'Spécialité inconnue.'; }
    return null;
  }

  private link(db: DemoDb, collaborateur: number, competence: number, url: string): Observable<HttpEvent<unknown>> {
    const known = db.utilisateurs.some((u) => u.id_user === collaborateur && u.role === Role.Collaborateur) && db.competences.some((c) => c.id === competence);
    if (!known) { return fail(404, 'Collaborateur ou compétence introuvable.', url); }
    if (db.liens.some((l) => l.collaborateur === collaborateur && l.competence === competence)) {
      return fail(400, 'Cette compétence est déjà dans le profil du collaborateur.', url);
    }
    db.liens.push({ collaborateur, competence }); save(db);
    return ok(null);
  }
}
