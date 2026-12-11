import { Component, Input } from '@angular/core';

/** État vide d'une liste : <app-empty icon="inbox" text="Aucune demande."></app-empty> */
@Component({
  selector: 'app-empty',
  template: `
    <div class="empty">
      <mat-icon [svgIcon]="icon"></mat-icon>
      <p>{{ text }}</p>
      <ng-content></ng-content>
    </div>
  `,
})
export class EmptyComponent {
  @Input() icon = 'inbox';
  @Input() text = 'Aucun élément.';
}
