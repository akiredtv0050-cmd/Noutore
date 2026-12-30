// ひらめき脳力テスト：一度開けば、電波がなくても遊べるようにする
const NAME = 'hirameki-nouryoku-', CACHE = NAME + 'v1.0.0';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
// 消すのは、このゲームの古いキャッシュだけ（同じアカウントの別のゲームには触らない）
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith(NAME) && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET' || new URL(q.url).origin !== location.origin) return;
  const keep = r => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(q.mode === 'navigate' ? './index.html' : q, c)); } return r; };
  // 本体は、いつも新しい版がないか確かめる。つながらなければ、前に開いたものを使う
  if (q.mode === 'navigate') { if (!/\/(index\.html)?$/.test(new URL(q.url).pathname)) return; e.respondWith(fetch(q, { cache: 'no-cache' }).then(keep).catch(() => caches.open(CACHE).then(c => c.match('./index.html')))); return; }
  e.respondWith(caches.open(CACHE).then(c => c.match(q)).then(h => h || fetch(q).then(keep)));
});
