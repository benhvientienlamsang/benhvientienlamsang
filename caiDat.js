// Màn hình đầu tiên: dùng trực tiếp, hoặc tải về cài (có mật khẩu).
// Mật khẩu chỉ lưu dạng băm SHA-256. Trang là trang tĩnh công khai nên đây là rào nhẹ, không phải khóa bảo mật.
const BAM = 'c1c493cdac8edc1931ae19c889350d1d047d60fdd8a99c9456b559780c93322b', KHO = 'bvtls-1', $ = i => document.getElementById(i), cua = $('cua');
let moiCai = window.moiCai || null; const daCai = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || new URLSearchParams(location.search).has('app');
const nho = k => { try { return sessionStorage.getItem(k); } catch { return null; } }, ghi = (k, v) => { try { sessionStorage.setItem(k, v); } catch { } };
addEventListener('coMoiCai', () => { moiCai = window.moiCai; if (!$('buocCai').hidden) hienCai(); }); // lời mời cài được bắt sớm ở đầu index.html
addEventListener('appinstalled', () => { moiCai = null; $('caiNgay').hidden = true; $('caiBuoc').hidden = true; $('caiTen').textContent = 'Đã cài xong'; $('caiTin').textContent = 'Mở Thư viện của kính, tìm "VR BVTLS".'; });
const mo = i => { for (const b of ['buocChon', 'buocMk', 'buocCai']) $(b).hidden = b !== i; };
const dong = () => { cua.hidden = true; ghi('daChon', '1'); document.querySelector('[data-nhom][aria-pressed=true]').focus({ preventScroll: true }); };
if (daCai || nho('daChon')) cua.hidden = true;
if (daCai && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
$('trucTiep').onclick = dong; $('vaoLuon').onclick = dong; $('taiVe').onclick = () => { mo('buocMk'); $('mk').focus(); }; $('mkLui').onclick = () => mo('buocChon'); $('moCua').onclick = () => { mo('buocChon'); cua.hidden = false; $('taiVe').focus(); };
$('buocMk').onsubmit = async e => { e.preventDefault(); const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode($('mk').value.trim())))].map(x => x.toString(16).padStart(2, '0')).join(''); if (h !== BAM) { $('mkLoi').textContent = 'Mật khẩu chưa đúng. Kiểm tra chữ hoa và số.'; $('mk').select(); return; } $('mkLoi').textContent = ''; $('mk').value = ''; mo('buocCai'); taiDu(); };
let dang = false;
async function taiDu() { if (dang) return; dang = true; const tin = $('caiTin'), th = $('caiThanh'); $('caiLai').hidden = $('caiNgay').hidden = $('caiBuoc').hidden = true; th.hidden = false; th.value = 0; $('caiTen').textContent = 'Đang tải ứng dụng'; tin.textContent = 'Đang chuẩn bị.'; let xong = 0;
  try { if (!('serviceWorker' in navigator) || !window.caches) throw new Error('Trình duyệt này không cho cài ứng dụng web'); await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; navigator.storage?.persist?.().catch(() => { });
    const ds = await fetch('taiVe.json', { cache: 'no-cache' }).then(r => r.json()), tong = ds.reduce((a, x) => a + x[1], 0), kho = await caches.open(KHO), hang = [...ds];
    const chay = async () => { while (hang.length) { const [f, n] = hang.shift(), u = new URL(f, location.href).href; let p = null; for (let i = 0; i < 3 && !p; i++) { try { const r = await fetch(u); if (r.ok) p = r; } catch { } } if (!p) throw new Error('Không tải được ' + f); await kho.put(u, p); xong += n; th.value = xong / tong; tin.textContent = `Đang tải ${(xong / 1048576).toFixed(0)} / ${(tong / 1048576).toFixed(0)} MB. Giữ màn hình này mở.`; } };
    await Promise.all([1, 2, 3, 4].map(chay)); th.hidden = true; hienCai();
  } catch (e) { th.hidden = true; $('caiTen').textContent = 'Chưa tải xong'; tin.textContent = `${e.message}. Kiểm tra kết nối internet rồi thử lại, hoặc dùng trực tiếp.`; $('caiLai').hidden = false; } dang = false; }
function hienCai() { if (dang && $('caiThanh').hidden === false) return; $('caiNgay').hidden = !moiCai; $('caiBuoc').hidden = false; $('caiCoNut').hidden = !moiCai; $('caiTay').hidden = !!moiCai; $('caiTen').textContent = 'Đã tải xong, còn một bước'; $('caiTin').textContent = 'Ứng dụng chưa nằm trong Thư viện.'; }
// Nút hình ống nghe: lấy bản mới rồi mở lại. Bản đã cài: hỏi lại máy chủ từng tệp và cất vào kho. Trên trình duyệt: chỉ lấy lại trang và mã, tệp lớn dùng bộ nhớ đệm.
// Vòng xanh chạy quanh nút là tiến độ, vòng đỏ là chưa lấy được.
const nutCN = $('capNhat'), dau = r => r ? (r.headers.get('etag') || r.headers.get('last-modified') || r.headers.get('content-length')) : null;
if (daCai) $('moCua').hidden = true;
nutCN.onclick = async () => { if (dang) return; dang = true; nutCN.disabled = true; nutCN.classList.remove('loi'); let xong = 0; const tien = v => nutCN.style.setProperty('--tien', v); tien(.03);
  try { if (!navigator.onLine) throw new Error('đang mất kết nối'); const reg = await navigator.serviceWorker?.getRegistration().catch(() => null); await reg?.update().catch(() => { });
    const ds = (await fetch('taiVe.json', { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error('không đọc được danh sách tệp'); return r.json(); })).map(x => x[0]), kho = daCai && window.caches ? await caches.open(KHO) : null, hang = kho ? ds : ds.filter(f => /\.(html|js|css|json)$/.test(f)), tong = hang.length;
    const chay = async () => { while (hang.length) { const f = hang.shift(), u = new URL(f, location.href).href, p = await fetch(u, { cache: 'no-cache' }); if (!p.ok) throw new Error('không tải được ' + f); if (kho) { if (dau(await kho.match(u)) !== dau(p)) await kho.put(u, p); else p.body?.cancel(); } else await p.arrayBuffer(); tien(++xong / tong); } };
    await Promise.all([1, 2, 3, 4].map(chay)); setTimeout(() => location.reload(), 500);
  } catch (e) { nutCN.classList.add('loi'); console.warn('Chưa lấy được bản mới:', e.message); } dang = false; nutCN.disabled = false; };
$('caiLai').onclick = taiDu; $('caiNgay').onclick = async () => { if (!moiCai) return hienCai(); const m = moiCai; moiCai = null; m.prompt(); const r = await m.userChoice; if (r.outcome !== 'accepted') hienCai(); };
