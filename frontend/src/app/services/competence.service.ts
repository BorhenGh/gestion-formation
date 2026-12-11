import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Competence } from '../models/competence';
import { Utilisateur } from '../models/utilisateur';
import { API_URL } from './api';

/** Compétences (ComptenceController) et lien collaborateur-compétence (CollaborateurCompetenceController). */
@Injectable({ providedIn: 'root' })
export class CompetenceService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Competence[]> {
    return this.http.get<Competence[]>(`${API_URL}/competence/All`);
  }

  create(competence: Partial<Competence>): Observable<Competence> {
    return this.http.post<Competence>(`${API_URL}/competence/create`, competence);
  }

  update(id: number, competence: Partial<Competence>): Observable<Competence> {
    return this.http.put<Competence>(`${API_URL}/competence/update/${id}`, competence);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/competence/delete/${id}`);
  }

  getOfCollaborateur(idCollaborateur: number): Observable<Competence[]> {
    return this.http.get<Competence[]>(`${API_URL}/collaborateurs/${idCollaborateur}/competences`);
  }

  addToCollaborateur(idCollaborateur: number, idCompetence: number): Observable<void> {
    return this.http.post<void>(`${API_URL}/collaborateurs/${idCollaborateur}/competences/${idCompetence}`, null);
  }

  removeFromCollaborateur(idCollaborateur: number, idCompetence: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/collaborateurs/${idCollaborateur}/competences/${idCompetence}`);
  }

  /** Collaborateurs qui possèdent une compétence. */
  getCollaborateurs(idCompetence: number): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(`${API_URL}/collaborateurs/competences/${idCompetence}/collaborateurs`);
  }
}
