import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { PlanFormation } from '../models/plan-formation';
import { API_URL } from './api';

/** Plans de formation (PlanFormationController). */
@Injectable({ providedIn: 'root' })
export class PlanService {
  constructor(private http: HttpClient) {}

  getAll(): Observable<PlanFormation[]> {
    return this.http.get<PlanFormation[]>(`${API_URL}/plan/All`);
  }

  /**
   * Génère le plan global à partir de toutes les formations.
   * Le backend lit le corps comme une chaîne brute (@RequestBody String) : le titre est envoyé en texte.
   */
  genererGlobal(titre: string): Observable<PlanFormation> {
    return this.http.post<PlanFormation>(`${API_URL}/genererplanglobal`, titre, {
      headers: new HttpHeaders({ 'Content-Type': 'text/plain; charset=utf-8' }),
    });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/planformation/${id}`);
  }
}
