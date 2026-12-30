// Chạy khi đã cài về máy. Có mạng thì lấy bản mới nhất và cất lại; mất mạng thì dùng bản đã tải.
const KHO = 'bvtls-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('bvtls-') && k !== KHO) await caches.delete(k); await self.clients.claim(); })()));
// Trang và mã (html, js, json) luôn hỏi lại máy chủ để lấy bản mới; tệp lớn dùng bộ nhớ đệm thường.
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range')) return;
  const khoa = u.origin + (u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname);
  e.respondWith((async () => { const kho = await caches.open(KHO); try { const p = await (/\/$|\.(html|js|css|json)$/.test(u.pathname) ? fetch(r.url, { cache: 'no-cache' }) : fetch(r)); if (p.status === 200 && p.type === 'basic') e.waitUntil(kho.put(khoa, p.clone())); return p; } catch (loi) { const p = await kho.match(khoa); if (p) return p; throw loi; } })());
});
