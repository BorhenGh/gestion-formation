import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Formation } from '../models/Formation';
import { API_URL } from './api';

/** Formations (FormationController). Les chemins « /formtions » et « /fo » sont ceux du backend. */
@Injectable({ providedIn: 'root' })
export class FormationService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<Formation[]> {
    return this.http.get<Formation[]>(`${API_URL}/formations/All`);
  }

  getById(id: number): Observable<Formation> {
    return this.http.get<Formation>(`${API_URL}/formtions/${id}`);
  }

  create(formation: Partial<Formation>): Observable<Formation> {
    return this.http.post<Formation>(`${API_URL}/formations/create`, formation);
  }

  update(id: number, formation: Partial<Formation>): Observable<Formation> {
    return this.http.put<Formation>(`${API_URL}/fo/${id}`, formation);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/formations/${id}`);
  }

  /** Formations triées par nombre de demandes : le backend renvoie des couples [formation, nombre]. */
  getPlusDemandees(): Observable<[Formation, number][]> {
    return this.http.get<[Formation, number][]>(`${API_URL}/formations/dem`);
  }
}
