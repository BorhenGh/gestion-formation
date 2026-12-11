import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

if (environment.demo) {
  // Espace de noms du localStorage : les démos partagent le même domaine, donc les clés
  // (« access_token », « current_user »…) sont préfixées ; clear() ne vide que cette démo.
  const ns = 'gestion-formation:';
  const proto = Storage.prototype;
  const get = proto.getItem, set = proto.setItem, del = proto.removeItem;
  proto.getItem = function (this: Storage, k: string) { return get.call(this, ns + k); };
  proto.setItem = function (this: Storage, k: string, v: string) { set.call(this, ns + k, v); };
  proto.removeItem = function (this: Storage, k: string) { del.call(this, ns + k); };
  proto.clear = function (this: Storage) {
    for (let i = this.length - 1; i >= 0; i--) { const k = this.key(i); if (k?.startsWith(ns)) del.call(this, k); }
  };
  const badge = document.createElement('div');
  badge.id = 'demo-badge';
  badge.textContent = 'Démo · projet 2023 · données fictives';
  badge.setAttribute('style', 'position:fixed;right:12px;bottom:12px;z-index:9999;font:600 12px system-ui,sans-serif;padding:6px 10px;border-radius:999px;background:#1f2937;color:#fff;opacity:.85;pointer-events:none');
  document.body.appendChild(badge);
  // Marge en bas des pages pour que la pastille ne recouvre pas les derniers boutons (voir styles.scss).
  document.body.classList.add('demo-mode');
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.error(err));
