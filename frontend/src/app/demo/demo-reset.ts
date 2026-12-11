import { InjectionToken } from '@angular/core';

/**
 * Remise à zéro des données fictives. Le jeton n'est fourni que par le build « demo » (voir app.module.ts) :
 * dans les autres builds il est absent, et le faux backend n'est pas embarqué.
 */
export const DEMO_RESET = new InjectionToken<() => void>('DEMO_RESET');
