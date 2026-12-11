import { Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { SessionService } from './session.service';

const PUBLIC_AUTH = /\/api\/v1\/auth\/(authenticate|register|refresh-token)$/;

/** Ajoute « Authorization: Bearer <jeton> » aux appels de l'API et gère la session expirée (401). */
@Injectable()
export class TokenInterceptorService implements HttpInterceptor {
  constructor(private session: SessionService, private router: Router) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const token = this.session.token;
    const isApi = req.url.startsWith(environment.apiUrl);
    const isPublicAuth = PUBLIC_AUTH.test(req.url.split('?')[0]);
    // Pas d'en-tête sans jeton : « Bearer null » ferait échouer le filtre JWT du backend.
    const authReq = token && isApi && !isPublicAuth ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

    return next.handle(authReq).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401 && isApi && !isPublicAuth && this.session.token) {
          this.session.clear();
          this.router.navigate(['/login'], { queryParams: { expire: 1 } });
        }
        return throwError(() => err);
      }),
    );
  }
}
