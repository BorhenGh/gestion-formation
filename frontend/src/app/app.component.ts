import { Component } from '@angular/core';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { registerIcons } from './shared/icons';

const APP_TITLE = 'Gestion de formation';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent {
  constructor(registry: MatIconRegistry, sanitizer: DomSanitizer, router: Router, title: Title) {
    registerIcons(registry, sanitizer);
    // Titre de l'onglet : « <page> · Gestion de formation », d'après data.title de la route affichée.
    router.events.pipe(filter((e) => e instanceof NavigationEnd)).subscribe(() => {
      let route = router.routerState.snapshot.root;
      while (route.firstChild) { route = route.firstChild; }
      const page = route.data['title'] as string | undefined;
      title.setTitle(page ? `${page} · ${APP_TITLE}` : APP_TITLE);
    });
  }
}
