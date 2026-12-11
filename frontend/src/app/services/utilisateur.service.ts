import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Role } from '../models/role';
import { Utilisateur } from '../models/utilisateur';
import { API_URL } from './api';

/** Utilisateurs, collaborateurs et responsables (UtilisateurController, CollaborateuController, ResponsableController). */
@Injectable({ providedIn: 'root' })
export class UtilisateurService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(`${API_URL}/utilisateurs/All`);
  }

  /** GET /user/email/{email} : sert à retrouver l'identifiant d'un compte qui vient d'être créé par /register. */
  getByEmail(email: string): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${API_URL}/user/email/${encodeURIComponent(email)}`);
  }

  getCollaborateurs(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(`${API_URL}/collaborateur/All`);
  }

  countCollaborateurs(): Observable<number> {
    return this.http.get<number>(`${API_URL}/total`);
  }

  /** Le backend ne propose la modification que pour les collaborateurs et les responsables. */
  update(user: Utilisateur, changes: Partial<Utilisateur>): Observable<Utilisateur> {
    const url = user.role === Role.Responsable
      ? `${API_URL}/responsable/update/${user.id_user}`
      : `${API_URL}/collaborateur/${user.id_user}`;
    return this.http.put<Utilisateur>(url, changes);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/utilisateurs/delete/${id}`);
  }
}
