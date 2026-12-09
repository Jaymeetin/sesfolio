'use strict';

const scope = self.registration.scope;
const prefix = 'sesfolio-' + new URL(scope).pathname + '-';
const name = prefix + '20261209-pad-paper-sheet';
const files = [
  'style.css', 'school.css', 'theme.css', 'manifest.webmanifest',
  'sheets.js', 'grades.js', 'app.js', 'records.js', 'scanner.js', 'start.js',
  'print-heading.js', 'school-form.js', 'sheet-styles.js', 'school-tools.js', 'school-crest.js', 'xlsx-template.js',
  'form-maps.js', 'attendance.js', 'form-export.js', 'embedded-workbooks.js', 'forms.js',
  'icon.svg', 'app-192.png', 'app-512.png', 'maskable.png'
];
const urls = [scope, ...files.map(file => new URL(file, scope).href)];
const indexURL = new URL('index.html', scope).href;

self.addEventListener('install', event => event.waitUntil(
  caches.open(name)
    .then(cache => cache.addAll(urls.map(url => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting())
));

self.addEventListener('activate', event => event.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== name).map(key => caches.delete(key))))
    .then(() => self.clients.claim())
));

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (event.data !== 'check-offline-assets' || !port) return;
  event.waitUntil(caches.open(name)
    .then(cache => Promise.all(urls.map(url => cache.match(url))))
    .then(assets => port.postMessage(assets.every(Boolean)), () => port.postMessage(false)));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  const home = event.request.mode === 'navigate' && (url.href === scope || url.href === indexURL);
  if (!home && !urls.includes(url.href)) return;
  event.respondWith(caches.open(name).then(async cache =>
    (await cache.match(home ? scope : url.href)) || fetch(event.request)));
});
