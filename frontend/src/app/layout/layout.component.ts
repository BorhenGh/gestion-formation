import { Component, OnDestroy } from '@angular/core';
import { BreakpointObserver } from '@angular/cdk/layout';
import { Subscription } from 'rxjs';

/** Coquille des pages connectées : menu latéral, barre du haut et contenu de la route. */
@Component({
  selector: 'app-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class LayoutComponent implements OnDestroy {
  /** Sous 960 px le menu passe au-dessus du contenu et se referme après chaque navigation. */
  isMobile = false;
  sideBarOpen = true;
  private readonly sub: Subscription;

  constructor(breakpoints: BreakpointObserver) {
    this.sub = breakpoints.observe('(max-width: 959.98px)').subscribe((state) => {
      this.isMobile = state.matches;
      this.sideBarOpen = !state.matches;
    });
  }

  sideBarToggler(): void {
    this.sideBarOpen = !this.sideBarOpen;
  }

  onNavigate(): void {
    if (this.isMobile) { this.sideBarOpen = false; }
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
