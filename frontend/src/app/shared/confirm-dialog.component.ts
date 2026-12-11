import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { Observable, map } from 'rxjs';

export interface ConfirmData {
  title: string;
  message: string;
  confirmLabel?: string;
  /** Libellé du bouton qui referme sans rien faire (« Annuler » par défaut). */
  cancelLabel?: string;
  danger?: boolean;
}

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content><p class="confirm-text">{{ data.message }}</p></mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button type="button" [mat-dialog-close]="false">{{ data.cancelLabel || 'Annuler' }}</button>
      <button mat-flat-button type="button" [color]="data.danger ? 'warn' : 'primary'" [mat-dialog-close]="true" cdkFocusInitial>
        {{ data.confirmLabel || 'Confirmer' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: ['.confirm-text { margin: 0; line-height: 1.5; overflow-wrap: anywhere; }'],
})
export class ConfirmDialogComponent {
  constructor(@Inject(MAT_DIALOG_DATA) public data: ConfirmData) {}

  /** Ouvre la boîte de confirmation et émet true si l'utilisateur confirme. */
  static open(dialog: MatDialog, data: ConfirmData): Observable<boolean> {
    return dialog
      .open(ConfirmDialogComponent, { data, width: '420px', maxWidth: '94vw', autoFocus: false })
      .afterClosed()
      .pipe(map((ok) => ok === true));
  }
}
