// Màn hình đầu tiên: dùng trực tiếp, hoặc tải về cài (có mật khẩu).
// Mật khẩu chỉ lưu dạng băm SHA-256. Trang là trang tĩnh công khai nên đây là rào nhẹ, không phải khóa bảo mật.
const BAM = 'c1c493cdac8edc1931ae19c889350d1d047d60fdd8a99c9456b559780c93322b', KHO = 'bvtls-1', $ = i => document.getElementById(i), cua = $('cua');
let moiCai = null; const daCai = matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || new URLSearchParams(location.search).has('app');
const nho = k => { try { return sessionStorage.getItem(k); } catch { return null; } }, ghi = (k, v) => { try { sessionStorage.setItem(k, v); } catch { } };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); moiCai = e; if ($('buocCai') && !$('buocCai').hidden) hienCai(); });
addEventListener('appinstalled', () => { moiCai = null; $('caiNgay').hidden = true; $('caiTin').textContent = 'Đã cài xong. Mở ứng dụng "Tiền Lâm Sàng" trong Thư viện của kính.'; });
const mo = i => { for (const b of ['buocChon', 'buocMk', 'buocCai']) $(b).hidden = b !== i; };
const dong = () => { cua.hidden = true; ghi('daChon', '1'); $('vr').focus({ preventScroll: true }); };
if (daCai || nho('daChon')) cua.hidden = true;
if (daCai && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
$('trucTiep').onclick = dong; $('vaoLuon').onclick = dong; $('taiVe').onclick = () => { mo('buocMk'); $('mk').focus(); }; $('mkLui').onclick = () => mo('buocChon'); $('moCua').onclick = () => { mo('buocChon'); cua.hidden = false; $('taiVe').focus(); };
$('buocMk').onsubmit = async e => { e.preventDefault(); const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode($('mk').value.trim())))].map(x => x.toString(16).padStart(2, '0')).join(''); if (h !== BAM) { $('mkLoi').textContent = 'Mật khẩu chưa đúng. Kiểm tra chữ hoa và số.'; $('mk').select(); return; } $('mkLoi').textContent = ''; $('mk').value = ''; mo('buocCai'); taiDu(); };
let dang = false;
async function taiDu() { if (dang) return; dang = true; const tin = $('caiTin'), th = $('caiThanh'); $('caiLai').hidden = $('caiNgay').hidden = true; th.hidden = false; th.value = 0; let xong = 0;
  try { if (!('serviceWorker' in navigator) || !window.caches) throw new Error('Trình duyệt này không cho cài ứng dụng web'); await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; navigator.storage?.persist?.().catch(() => { });
    const ds = await fetch('taiVe.json', { cache: 'no-cache' }).then(r => r.json()), tong = ds.reduce((a, x) => a + x[1], 0), kho = await caches.open(KHO), hang = [...ds];
    const chay = async () => { while (hang.length) { const [f, n] = hang.shift(), u = new URL(f, location.href).href; let p = null; for (let i = 0; i < 3 && !p; i++) { try { const r = await fetch(u); if (r.ok) p = r; } catch { } } if (!p) throw new Error('Không tải được ' + f); await kho.put(u, p); xong += n; th.value = xong / tong; tin.textContent = `Đang tải ${(xong / 1048576).toFixed(0)} / ${(tong / 1048576).toFixed(0)} MB. Giữ màn hình này mở.`; } };
    await Promise.all([1, 2, 3, 4].map(chay)); th.hidden = true; hienCai();
  } catch (e) { th.hidden = true; tin.textContent = `Chưa tải xong: ${e.message}. Kiểm tra mạng rồi thử lại, hoặc dùng trực tiếp.`; $('caiLai').hidden = false; } dang = false; }
function hienCai() { if (dang && $('caiThanh').hidden === false) return; const n = $('caiNgay'); if (moiCai) { n.hidden = false; $('caiTin').textContent = 'Đã tải đủ dữ liệu, dùng được cả khi mất mạng. Bấm nút dưới để đưa ứng dụng vào Thư viện.'; } else { n.hidden = true; $('caiTin').textContent = 'Đã tải đủ dữ liệu, dùng được cả khi mất mạng. Để có biểu tượng trong Thư viện: mở menu của trình duyệt (dấu ba chấm cạnh thanh địa chỉ) rồi chọn mục cài đặt ứng dụng (Install).'; } }
$('caiLai').onclick = taiDu; $('caiNgay').onclick = async () => { if (!moiCai) return hienCai(); const m = moiCai; moiCai = null; m.prompt(); const r = await m.userChoice; if (r.outcome !== 'accepted') hienCai(); };
