import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { DemandeFormation, EtatDemande } from '../models/demande-formation';
import { API_URL } from './api';

/** Demandes de formation (DemandeFormationController). */
@Injectable({ providedIn: 'root' })
export class DemandeService {
  constructor(private http: HttpClient) {}

  /** Toutes les demandes, ou celles d'un état donné. */
  getAll(etat?: EtatDemande): Observable<DemandeFormation[]> {
    const paths: Record<EtatDemande, string> = { En_cours: 'encours', Valider: 'valider', Annuler: 'annuler' };
    return this.http.get<DemandeFormation[]>(etat ? `${API_URL}/demandeformation/${paths[etat]}/All` : `${API_URL}/demandeformation/All`);
  }

  getByCollaborateur(idCollaborateur: number): Observable<DemandeFormation[]> {
    return this.http.get<DemandeFormation[]>(`${API_URL}/demandeformation/collaborateur/${idCollaborateur}`);
  }

  /** Demandes validées d'un collaborateur. */
  getValideesByCollaborateur(idCollaborateur: number): Observable<DemandeFormation[]> {
    return this.http.get<DemandeFormation[]>(`${API_URL}/demandeformation/valider/${idCollaborateur}`);
  }

  /** Le backend attend les identifiants imbriqués ; il fixe lui-même l'état (En_cours) et la date. */
  create(idFormation: number, idCollaborateur: number): Observable<DemandeFormation> {
    return this.http.post<DemandeFormation>(`${API_URL}/dmandeformation`, {
      formation: { idformation: idFormation },
      collaborateur: { id_user: idCollaborateur },
    });
  }

  valider(id: number): Observable<DemandeFormation> {
    return this.http.put<DemandeFormation>(`${API_URL}/valider/${id}`, null);
  }

  annuler(id: number): Observable<DemandeFormation> {
    return this.http.put<DemandeFormation>(`${API_URL}/annuler/${id}`, null);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/demandeformations/delete/${id}`);
  }

  countEnCours(): Observable<number> { return this.http.get<number>(`${API_URL}/nombreencours`); }
  countValidees(): Observable<number> { return this.http.get<number>(`${API_URL}/nombrevalides`); }
  countAnnulees(): Observable<number> { return this.http.get<number>(`${API_URL}/nombreannulees`); }
}
