import { Component, EventEmitter, OnDestroy, Output } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { SessionService } from '../services/session.service';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnDestroy {
  @Output() toggleSidebarForMe: EventEmitter<void> = new EventEmitter<void>();

  title = '';
  private readonly sub: Subscription;

  constructor(public session: SessionService, private auth: AuthService, private router: Router, private route: ActivatedRoute) {
    this.title = this.currentTitle();
    this.sub = this.router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => (this.title = this.currentTitle()));
  }

  toggleSidebar(): void {
    this.toggleSidebarForMe.emit();
  }

  logout(): void {
    this.auth.logout().subscribe(() => this.router.navigate(['/login']));
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  /** Titre de la page affichée : data.title de la route active la plus profonde. */
  private currentTitle(): string {
    let r = this.route.snapshot.root;
    while (r.firstChild) { r = r.firstChild; }
    return (r.data['title'] as string) || '';
  }
}
