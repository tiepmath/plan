/* Giao diện: vẽ thước điểm, bàn số câu, ma trận kéo thả, bản xem trước và các nút tải tệp. */
'use strict';
const $ = id => document.getElementById(id), E = thoat, KHOA_LUU = 'ma-tran-de-v1';
const KI = ['Giữa học kì I', 'Cuối học kì I', 'Giữa học kì II', 'Cuối học kì II'];
const cs = m => `--c:var(--m${m})${m === 4 ? ';--ct:#fff' : ''}`;
let S, but = 'I', dangSua = null, moYC = new Set(), lui = [], toi = [], cauMoi = new Set(), TRANG = [];

/* ---------- trạng thái ---------- */
const chup = () => JSON.stringify(S);
const luuMay = () => { try { localStorage.setItem(KHOA_LUU, chup()); } catch {} };
function doi(f, { giuThe } = {}) {
  const t = chup(), cu = new Set(S.q.map(x => x.id)); f();
  if (chup() !== t) { lui.push(t); if (lui.length > 80) lui.shift(); toi = []; }
  cauMoi = new Set(S.q.filter(x => !cu.has(x.id)).map(x => x.id));
  if (!giuThe) dongThe();
  ve();
}
function datDe(moi) { doi(() => { S = moi; moYC.clear(); }); }
function buoc(tu, den) { if (!tu.length) return; den.push(chup()); S = JSON.parse(tu.pop()); cauMoi.clear(); dongThe(); ve(); }
const bao = s => { const b = $('bao'); b.textContent = s; b.classList.add('hien'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.remove('hien'), 3200); };
const cau = id => S.q.find(x => x.id === id), nhom = x => x.g && x.d === 'II' ? S.q.filter(y => y.g === x.g) : [x];
const dangDung = () => S.kieu === 'van' ? ['TL'] : DANG;

/* ---------- vẽ ---------- */
function ve() {
  veDau(); veThuoc(); veBan(); veCo(); veBang(); veKiem(); henGiay(); luuMay();
}
function veDau() {
  const ds = [...new Set([...Object.keys(NANG_LUC), S.mon])], mau = Object.keys(MAU_MON);
  $('chonDe').innerHTML = `<label>Môn <select data-de="mon">${ds.map(x => `<option${x === S.mon ? ' selected' : ''}>${E(x)}</option>`).join('')}</select></label>
<label>Lớp <select data-de="lop">${[6, 7, 8, 9, 10, 11, 12].map(x => `<option${String(x) === S.lop ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
<label>Kì <select data-de="ky">${[...new Set([...KI, S.ky])].map(x => `<option${x === S.ky ? ' selected' : ''}>${E(x)}</option>`).join('')}</select></label>
<label>Phút <input data-de="tg" inputmode="numeric" value="${E(S.tg)}"></label>
<label>Mẫu <select data-de="mau"><option value="">Chọn mẫu có sẵn</option>${mau.map(x => `<option>${E(x)}</option>`).join('')}</select></label>`;
  $('lui').disabled = !lui.length; $('toi').disabled = !toi.length;
}
function veThuoc() {
  const tong = cong(S.q, x => x.p), ma = danhMa(S), max = Math.max(10, tong), tl = tiLe(S);
  $('soDiem').className = 'so-diem' + (tong === 10 ? '' : ' lech');
  $('soDiem').innerHTML = `${vn(tong)}<small>/ 10 điểm</small>`;
  $('thanh').innerHTML = [...S.q].sort((a, b) => a.m - b.m || DANG.indexOf(a.d) - DANG.indexOf(b.d)).map(x => `<button data-toi="${x.id}" class="${x.id === dangSua ? 'chon' : ''}" style="${cs(x.m)};flex-basis:${x.p / max * 100}%" tabindex="-1" title="${ma.get(x.id)}: ${TEN_MUC4[x.m]}, ${vn(x.p)} điểm" aria-label="${ma.get(x.id)}"></button>`).join('');
  $('vach').innerHTML = Array.from({ length: 11 }, (_, i) => `<span>${vn(tron(max / 10 * i))}</span>`).join('');
  $('tiLe').innerHTML = ['Biết', 'Hiểu', 'Vận dụng'].map((t, i) => `<label class="${Math.abs(tl[i] * 10 - S.mt[i]) > 2.5 ? 'lech' : ''}" style="${cs(i + 1)}"><i></i>${t} <b>${vn(tl[i])} điểm, ${vn(tl[i] * 10)}%</b> mục tiêu <input data-mt="${i}" inputmode="decimal" value="${vn(S.mt[i])}" aria-label="Mục tiêu ${t}, phần trăm">%</label>`).join('');
}
function veBan() {
  const dem = demCau(S), sc = S.kieu === 'bon';
  $('oMau').hidden = !sc; $('chia').textContent = sc ? 'Chia lại theo số tiết' : 'Dựng lại theo khung mặc định';
  $('ct').innerHTML = '<option value="">Tự chỉnh</option>' + Object.entries(CAU_TRUC).map(([k, c]) => `<option value="${k}"${S.ct === k ? ' selected' : ''}>${c.ten}</option>`).join('');
  $('ban').innerHTML = dangDung().map(d => {
    const n = dem[d].reduce((a, b) => a + b), p = cong(S.q.filter(x => x.d === d), x => x.p), g = d === 'II' ? new Set(S.q.filter(x => x.d === 'II').map(x => x.g)).size : 0;
    return `<div class="dang"><header><i class="hinh d-${d}"></i><h3>${TEN_DANG[d]}</h3>${d === 'II'
      ? `<span class="nac-ngang"><button class="nut-nho" data-ds="-1" aria-label="Bớt một câu Đúng – Sai"${g ? '' : ' disabled'}>−</button><b>${g} câu</b><button class="nut-nho" data-ds="1" aria-label="Thêm một câu Đúng – Sai">+</button></span>`
      : `<span><b>${n} câu</b> × <input data-p="${d}" inputmode="decimal" value="${S.q.some(x => x.d === d && x.p !== S.diem[d]) ? '' : vn(S.diem[d])}" placeholder="khác" title="Để trống nghĩa là các câu có điểm khác nhau. Gõ số để đặt lại cho mọi câu." aria-label="Điểm mỗi câu ${TEN_DANG[d]}"></span>`}<span>${vn(p)}đ</span></header>
<div class="cot4">${[1, 2, 3, 4].map(m => `<div class="nac${dem[d][m - 1] ? '' : ' khong'}" style="${cs(m)}"><button data-nac="${d},${m},1" aria-label="Thêm: ${TEN_DANG[d]}, ${TEN_MUC4[m]}" title="${d === 'II' ? 'Đổi một ý sang mức này' : 'Thêm một câu'}"${d === 'II' && !g ? ' disabled' : ''}>+</button><b>${dem[d][m - 1]}</b><button data-nac="${d},${m},-1" aria-label="Bớt: ${TEN_DANG[d]}, ${TEN_MUC4[m]}" title="${d === 'II' ? 'Đổi một ý sang mức liền kề' : 'Bớt một câu'}"${dem[d][m - 1] ? '' : ' disabled'}>−</button></div>`).join('')}</div>
<div class="ten4"><span>Biết</span><span>Hiểu</span><span>Vận dụng</span><span>VD cao</span></div></div>`;
  }).join('');
}
function veCo() {
  if (!dangDung().includes(but)) but = dangDung()[0];
  $('co').innerHTML = dangDung().map(d => `<button role="radio" aria-checked="${d === but}" data-but="${d}"><i class="hinh d-${d}"></i>${TEN_DANG[d]}</button>`).join('');
}
function veBang() {
  const ma = danhMa(S), dm = dinhMuc(S), cot = S.nl.flatMap((n, i) => [1, 2, 3].map(m => [i, m])), so = S.nl.length;
  const rong = 222 + cot.length * 53 + 70, sx = a => a.sort((x, y) => ma.get(x.id).localeCompare(ma.get(y.id), 'vi', { numeric: true }));
  let h = `<colgroup><col style="width:222px">${cot.map(() => '<col>').join('')}<col style="width:70px"></colgroup><thead><tr><th class="cn" rowspan="2" scope="col">Đơn vị kiến thức</th>${S.nl.map(n => `<th class="nl" colspan="3" scope="colgroup">${E(n.ten)} (${E(n.ma)})</th>`).join('')}<th class="dg" rowspan="2" scope="col">Điểm</th></tr><tr>${cot.map(([, m]) => `<th class="mc" style="${cs(m)}" scope="col">${rong > 900 || m < 3 ? ['Biết', 'Hiểu', 'VD'][m - 1] : 'VD'}</th>`).join('')}</tr></thead><tbody>`;
  S.cd.forEach((c, i) => {
    h += `<tr class="cd"><td colspan="${so * 3 + 2}"><div class="o-cd"><textarea class="o-chu" rows="1" data-cd="${i}" placeholder="Tên chủ đề" aria-label="Tên chủ đề ${i + 1}">${E(c.ten)}</textarea><button class="nut-nho" data-lam="themDV,${i}">Thêm đơn vị</button><button class="nut-nho" data-lam="lenCD,${i}" aria-label="Đưa chủ đề lên"${i ? '' : ' disabled'}>↑</button><button class="nut-nho" data-lam="xoaCD,${i}" aria-label="Xóa chủ đề" title="Xóa chủ đề">✕</button></div></td></tr>`;
    c.dv.forEach((v, j) => {
      const qs = S.q.filter(x => x.dv === v.id), p = cong(qs, x => x.p), nen = dm.get(v.id), lech = Math.abs(p - nen) > .5 + 1e-9;
      const yc = [1, 2, 3].map(m => { const co = v.yc[m - 1].trim(), can = qs.some(x => Math.min(x.m, 3) === m); return `<i class="${co ? 'co' : can ? 'thieu' : ''}" style="${cs(m)}"></i>`; }).join('');
      h += `<tr class="dv" data-dv="${v.id}"><th class="cn" scope="row"><textarea class="o-chu" rows="1" data-ten="${v.id}" placeholder="Tên đơn vị kiến thức" aria-label="Tên đơn vị kiến thức">${E(v.ten)}</textarea>
<div class="phu-dv"><label><input data-tiet="${v.id}" inputmode="decimal" value="${E(vn(v.tiet))}"> tiết</label><button class="nut-nho yc-nut" data-lam="yc,${v.id}" aria-expanded="${moYC.has(v.id)}">Yêu cầu ${yc}</button>${j ? `<button class="nut-nho" data-lam="lenDV,${v.id}" aria-label="Đưa đơn vị lên">↑</button>` : ''}<button class="nut-nho" data-lam="xoaDV,${v.id}" aria-label="Xóa đơn vị" title="Xóa đơn vị">✕</button></div></th>
${cot.map(([n, m]) => { const o = sx(qs.filter(x => x.nl === n && Math.min(x.m, 3) === m)); return `<td class="o" style="--n:var(--n${m})" data-o="${v.id},${n},${m}"><button class="o-trong${o.length ? '' : ' rong'}" aria-label="Thêm câu mức ${TEN_MUC4[m]}, ${E(S.nl[n].ten)}">+</button><div class="xep">${o.map(x => `<button class="cau${S.kieu === 'bon' ? '' : ' so'} d-${x.d} m${x.m}${x.id === dangSua ? ' chon' : ''}${cauMoi.has(x.id) ? ' moi' : ''}" style="${cs(x.m)}" draggable="true" data-cau="${x.id}" aria-label="${ma.get(x.id)}, ${TEN_DANG[x.d]}, ${TEN_MUC4[x.m]}, ${vn(x.p)} điểm">${ma.get(x.id)}</button>`).join('')}</div></td>`; }).join('')}
<td class="dg${lech ? ' lech' : ''}"><b>${vn(p)}</b><small>theo tiết ${vn(Math.round(nen * 4) / 4)}</small><div class="do"><i style="width:${Math.min(100, nen ? p / nen * 100 : 0)}%"></i></div></td></tr>`;
      if (moYC.has(v.id)) h += `<tr class="yc"><td colspan="${so * 3 + 2}"><div class="ba">${['Biết', 'Hiểu', 'Vận dụng'].map((t, m) => `<label style="${cs(m + 1)}">Yêu cầu cần đạt mức ${t}<textarea data-yc="${v.id},${m}" placeholder="Mỗi dòng một yêu cầu, chép từ chương trình môn học">${E(v.yc[m])}</textarea></label>`).join('')}</div></td></tr>`;
    });
  });
  const loc = ([n, m]) => S.q.filter(x => x.nl === n && Math.min(x.m, 3) === m);
  h += `<tr class="tong"><td class="cn">Tổng lệnh hỏi</td>${cot.map(k => `<td>${loc(k).length}</td>`).join('')}<td>${S.q.length}</td></tr><tr class="tong"><td class="cn">Tổng điểm</td>${cot.map(k => `<td>${vn(cong(loc(k), x => x.p))}</td>`).join('')}<td>${vn(cong(S.q, x => x.p))}</td></tr></tbody>`;
  $('bang').style.minWidth = rong + 'px'; $('bang').innerHTML = h;
}
function veKiem() {
  const { loi, nhac } = kiemTra(S), d = (x, c) => `<li><button data-den="${x.dv || ''}" data-yc1="${x.yc || ''}" class="${c}">${E(x.t)}</button></li>`;
  $('kiem').innerHTML = !loi.length && !nhac.length ? '<p class="dat">Đủ 10 điểm, khớp số tiết và tỉ lệ mức độ.</p>'
    : `<details${loi.length ? ' open' : ''}><summary class="${loi.length ? 'can' : ''}">${loi.length ? `${loi.length} chỗ cần sửa trước khi xuất` : 'Xuất được.'}${nhac.length ? `${loi.length ? ', ' : ' '}${nhac.length} chỗ nên xem lại` : ''}</summary><ul>${loi.map(x => d(x, 'can')).join('')}${nhac.map(x => d(x, '')).join('')}</ul></details>`;
}
/* ---------- xem trước ---------- */
const chuSan = Promise.all(['', 'bold ', 'italic ', 'italic bold '].map(k => document.fonts.load(k + '20px HoSo', 'Aấ')).concat(document.fonts.load('20px HoSoKH', '⊂')));
const dung = async () => { await chuSan; return danTrang(dungHoSo(sangSkill(S))); };
function henGiay() { clearTimeout(henGiay.t); henGiay.t = setTimeout(veGiay, 160); }
async function veGiay() {
  if (!S.q.length) { $('giay').innerHTML = '<p>Thêm câu hỏi vào ma trận, bản chính thức sẽ hiện ở đây.</p>'; return; }
  TRANG = await dung();
  const g = $('giay'), y = g.scrollTop;
  g.innerHTML = TRANG.map((p, i) => `<figure><figcaption>Trang ${i + 1} / ${TRANG.length}</figcaption>${trangSVG(p)}</figure>`).join(''); g.scrollTop = y;
}
/* ---------- thẻ sửa câu ---------- */
function moThe(id) {
  dangSua = id; const x = cau(id), t = $('the'); if (!x) return dongThe();
  const ma = danhMa(S).get(id), nut = (a, o, nd, c = '', st = '') => `<button class="chon-nut ${c}" style="${st}" aria-pressed="${o}" data-sua="${a}">${nd}</button>`;
  t.innerHTML = `<div class="dt"><h3>${ma}</h3><button class="nut-nho" data-sua="dong" aria-label="Đóng">✕</button></div>
<fieldset><legend>Mức độ tư duy</legend><div class="luoi2">${[1, 2, 3, 4].map(m => nut('m,' + m, x.m === m, TEN_MUC4[m], 'mau m' + m, cs(m))).join('')}</div></fieldset>
<fieldset><legend>Năng lực</legend><div class="luoi1">${S.nl.map((n, i) => nut('nl,' + i, x.nl === i, E(n.ten))).join('')}</div></fieldset>
<fieldset><legend>Dạng câu</legend><div class="luoi2">${dangDung().map(d => nut('d,' + d, x.d === d, `<i class="hinh d-${d}"></i>${TEN_DANG[d]}`)).join('')}</div></fieldset>
<fieldset><legend>Điểm${x.d === 'II' ? ' của ý này' : ''}</legend><div class="nac-ngang"><button data-sua="p,-0.25" aria-label="Bớt 0,25 điểm"${x.p <= .25 ? ' disabled' : ''}>−</button><output>${vn(x.p)} điểm</output><button data-sua="p,0.25" aria-label="Thêm 0,25 điểm">+</button></div></fieldset>
<div class="cuoi"><button class="nut" data-sua="doi">Nhân đôi${x.d === 'II' ? ' cả câu' : ''}</button><button class="nut xoa" data-sua="xoa">Xóa${x.d === 'II' ? ' cả câu' : ''}</button></div>`;
  t.hidden = false;
  document.querySelectorAll('.cau.chon,#thanh .chon').forEach(e => e.classList.remove('chon'));
  const c = document.querySelector(`[data-cau="${id}"]`); if (!c) return;
  c.classList.add('chon'); document.querySelector(`[data-toi="${id}"]`)?.classList.add('chon');
  const r = c.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight;
  t.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.right + 10 + w > innerWidth ? r.left - w - 10 : r.right + 10)) + 'px';
  t.style.top = Math.max(8, Math.min(innerHeight - h - 8, r.top - 40)) + 'px';
}
function dongThe() { dangSua = null; $('the').hidden = true; document.querySelectorAll('.chon').forEach(e => e.classList.remove('chon')); }
function xoaCau(x) { const b = new Set(nhom(x).map(y => y.id)); S.q = S.q.filter(y => !b.has(y.id)); }
function doiDang(x, d) {
  if (x.d === d) return x.id;
  const i = S.q.indexOf(x); xoaCau(x); const n = S.q.length;
  if (d === 'II') themNhomDS(S, x.dv, [1, 1, 2, 3], undefined); else themCau(S, d, x.dv, x.nl, x.m);
  const moi = S.q.splice(n); S.q.splice(i, 0, ...moi); return moi[0].id;
}
function chuyen(x, dv, nl, m) { nhom(x).forEach(y => { y.dv = dv; }); x.nl = nl; if (Math.min(x.m, 3) !== m) x.m = m; }
$('the').addEventListener('click', e => {
  const b = e.target.closest('[data-sua]'); if (!b) return;
  const [k, v] = b.dataset.sua.split(','), x = cau(dangSua); let id = dangSua;
  if (k === 'dong' || !x) { const c = dangSua; dongThe(); document.querySelector(`[data-cau="${c}"]`)?.focus(); return; }
  if (k === 'xoa') return doi(() => xoaCau(x));
  doi(() => {
    if (k === 'm') { x.m = +v; S.ct = ''; } else if (k === 'nl') x.nl = +v; else if (k === 'p') x.p = tron(Math.max(.25, x.p + +v));
    else if (k === 'd') { id = doiDang(x, v); S.ct = ''; } else if (k === 'doi') { const g = maMoi(); nhom(x).forEach((y, i) => { const c = { ...y, id: maMoi() }; if (y.d === 'II') c.g = g; else delete c.g; S.q.push(c); if (!i) id = c.id; }); S.ct = ''; }
  }, { giuThe: true });
  moThe(id); document.querySelector(`#the [data-sua="${b.dataset.sua}"]`)?.focus();
});
document.addEventListener('pointerdown', e => { if (!$('the').hidden && !e.target.closest('#the,[data-cau],[data-toi]')) dongThe(); });

/* ---------- bàn số câu ---------- */
function nacSo(d, m, buocSo) {
  S.ct = '';
  if (d === 'II') {
    const y = S.q.filter(x => x.d === 'II'), gan = a => [...a].sort((p, q) => Math.abs(p.m - m) - Math.abs(q.m - m));
    if (buocSo > 0) { const x = gan(y.filter(x => x.m !== m))[0]; if (x) x.m = m; }
    else { const x = y.filter(x => x.m === m).at(-1); if (x) x.m = m === 1 ? 2 : m - 1; }
    return;
  }
  if (buocSo > 0) { const u = chonDV(S, m, S.diem[d]); if (!u) return bao('Thêm một đơn vị kiến thức trước.'); const k = S.q.filter(x => x.m === m).length; themCau(S, d, u.id, S.kieu === 'bon' ? nlGoiY(S, m, k) : S.q.find(x => x.dv === u.id)?.nl ?? 0, m); }
  else { /* bớt ở đơn vị đang thừa điểm nhiều nhất */
    const dm = dinhMuc(S), x = S.q.filter(x => x.d === d && x.m === m).sort((a, b) => (diemDV(S, b.dv) - dm.get(b.dv)) - (diemDV(S, a.dv) - dm.get(a.dv)))[0];
    if (x) S.q.splice(S.q.indexOf(x), 1);
  }
}
$('ban').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.nac) { const [d, m, k] = b.dataset.nac.split(','); doi(() => nacSo(d, +m, +k)); $('ban').querySelector(`[data-nac="${b.dataset.nac}"]`)?.focus(); }
  else if (b.dataset.ds) { doi(() => { S.ct = ''; if (+b.dataset.ds > 0) { const u = chonDV(S, [1, 2, 3], 1); if (u) themNhomDS(S, u.id); else bao('Thêm một đơn vị kiến thức trước.'); } else { const x = S.q.filter(x => x.d === 'II').at(-1); if (x) xoaCau(x); } }); $('ban').querySelector(`[data-ds="${b.dataset.ds}"]`)?.focus(); }
});
$('ban').addEventListener('change', e => { const d = e.target.dataset.p, v = so(e.target.value); if (!d) return; doi(() => { if (v > 0 && v <= 10) { S.diem[d] = v; S.q.filter(x => x.d === d).forEach(x => { x.p = v; }); S.ct = ''; } }); });
const so = s => tron(parseFloat(String(s).replace(',', '.')));

/* ---------- ma trận ---------- */
$('co').addEventListener('click', e => { const b = e.target.closest('[data-but]'); if (b) { but = b.dataset.but; veCo(); $('co').querySelector(`[data-but="${but}"]`).focus(); } });
$('bang').addEventListener('click', e => {
  const c = e.target.closest('[data-cau]'); if (c) return dangSua === c.dataset.cau ? dongThe() : moThe(c.dataset.cau);
  const l = e.target.closest('[data-lam]'); if (l) return lam(...l.dataset.lam.split(','));
  const o = e.target.closest('[data-o]'); if (!o) return;
  if (!$('the').hidden) return dongThe();
  const [dv, nl, m] = o.dataset.o.split(',');
  doi(() => { S.ct = ''; if (but === 'II') themNhomDS(S, dv, +m === 3 ? [1, 2, 3, 3] : +m === 2 ? [1, 2, 2, 3] : [1, 1, 2, 3], +nl); else themCau(S, but, dv, +nl, +m); });
  document.querySelector(`[data-o="${o.dataset.o}"] .o-trong`)?.focus({ preventScroll: true });
});
function lam(k, v) {
  const c = S.cd.find(c => c.dv.some(x => x.id === v)), u = c?.dv.find(x => x.id === v);
  if (k === 'yc') { moYC.has(v) ? moYC.delete(v) : moYC.add(v); veBang(); document.querySelector(moYC.has(v) ? `[data-yc="${v},0"]` : `[data-lam="yc,${v}"]`)?.focus({ preventScroll: true }); return; }
  let ten;
  doi(() => {
    if (k === 'themDV') { const n = taoDV(); S.cd[+v].dv.push(n); ten = n.id; }
    if (k === 'lenCD') S.cd.splice(+v - 1, 0, S.cd.splice(+v, 1)[0]);
    if (k === 'xoaCD') { const b = new Set(S.cd[+v].dv.map(x => x.id)); S.q = S.q.filter(x => !b.has(x.dv)); S.cd.splice(+v, 1); bao('Đã xóa chủ đề. Bấm Hoàn tác nếu cần lấy lại.'); }
    if (k === 'xoaDV') { S.q = S.q.filter(x => x.dv !== v); c.dv.splice(c.dv.indexOf(u), 1); bao('Đã xóa đơn vị. Bấm Hoàn tác nếu cần lấy lại.'); }
    if (k === 'lenDV') { const i = c.dv.indexOf(u); c.dv.splice(i - 1, 0, c.dv.splice(i, 1)[0]); }
  });
  if (ten) document.querySelector(`[data-ten="${ten}"]`)?.focus();
}
$('themCD').onclick = () => { doi(() => S.cd.push({ ten: '', dv: [taoDV()] })); [...document.querySelectorAll('[data-cd]')].at(-1).focus(); };
let truocGo = null;
$('bang').addEventListener('focusin', e => { if (e.target.matches('textarea,input')) truocGo = chup(); });
$('bang').addEventListener('input', e => {
  const t = e.target, d = t.dataset, u = id => donVi(S).find(x => x.id === id);
  if (d.cd) S.cd[+d.cd].ten = t.value.replace(/\n/g, ' '); else if (d.ten) u(d.ten).ten = t.value.replace(/\n/g, ' ');
  else if (d.yc) { const [id, m] = d.yc.split(','); u(id).yc[+m] = t.value; } else return;
  veKiem(); henGiay(); luuMay();
});
$('bang').addEventListener('change', e => {
  const t = e.target.dataset.tiet;
  if (t) { const v = so(e.target.value); if (v >= 0) donVi(S).find(x => x.id === t).tiet = v; }
  if (truocGo && truocGo !== chup()) { lui.push(truocGo); toi = []; truocGo = chup(); }
  /* vẽ lại sau khi tiêu điểm đã sang chỗ mới, để không nuốt cú bấm */
  setTimeout(() => { const a = document.activeElement, k = a?.closest?.('#bang') && Object.entries(a.dataset)[0]; cauMoi.clear(); ve(); if (k) document.querySelector(`#bang [data-${k[0]}="${k[1]}"]`)?.focus({ preventScroll: true }); }, 180);
});
$('bang').addEventListener('keydown', e => {
  const c = e.target.closest('[data-cau]');
  if (e.target.matches('[data-cd],[data-ten]') && e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
  if (!c) return; const x = cau(c.dataset.cau), dv = donVi(S), i = dv.findIndex(v => v.id === x.dv); let nl = x.nl, m = Math.min(x.m, 3), j = i;
  if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); return doi(() => { xoaCau(x); S.ct = ''; }); }
  if (e.key === 'ArrowRight') m === 3 ? (nl++, m = 1) : m++; else if (e.key === 'ArrowLeft') m === 1 ? (nl--, m = 3) : m--; else if (e.key === 'ArrowDown') j++; else if (e.key === 'ArrowUp') j--; else return;
  e.preventDefault(); if (nl < 0 || nl >= S.nl.length || !dv[j]) return;
  doi(() => chuyen(x, dv[j].id, nl, m)); document.querySelector(`[data-cau="${x.id}"]`)?.focus();
});
let keo = null;
$('bang').addEventListener('dragstart', e => { const c = e.target.closest?.('[data-cau]'); if (!c) return; dongThe(); keo = c.dataset.cau; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', keo); });
const boNhan = () => document.querySelectorAll('.nhan').forEach(x => x.classList.remove('nhan'));
$('bang').addEventListener('dragover', e => { const o = e.target.closest('[data-o]'); if (!keo || !o) return; e.preventDefault(); if (!o.classList.contains('nhan')) { boNhan(); o.classList.add('nhan'); } });
$('bang').addEventListener('drop', e => { const o = e.target.closest('[data-o]'); boNhan(); if (!keo || !o) return; e.preventDefault(); const [dv, nl, m] = o.dataset.o.split(','), x = cau(keo); keo = null; if (x) doi(() => chuyen(x, dv, +nl, +m)); });
$('bang').addEventListener('dragend', () => { keo = null; boNhan(); });

/* ---------- đầu trang ---------- */
$('chonDe').addEventListener('change', e => {
  const k = e.target.dataset.de, v = e.target.value;
  if (k === 'mau') { if (v) { datDe({ ...tuMau(MAU_MON[v]), truong: S.truong, nam: S.nam }); bao(`Đã mở mẫu ${v}. Bấm Hoàn tác để về đề cũ.`); } return; }
  if (k === 'mon') return doiMon(v);
  doi(() => { S[k] = k === 'tg' ? (parseInt(v) > 0 ? parseInt(v) : S.tg) : v; });
});
function doiMon(v) {
  doi(() => {
    const m = deTrang(v, S.lop), dv = donVi(S).length;
    Object.assign(S, { mon: v, nl: m.nl, khoa: m.khoa });
    if (S.kieu !== m.kieu) { Object.assign(S, { kieu: m.kieu, mt: m.mt, diem: m.diem, tg: m.tg, ct: '' }); S.q = []; if (dv) m.kieu === 'bon' ? tuPhanBo(S, 'mon45') : mauRieng(S); }
    else S.q.forEach(x => { x.nl = Math.min(x.nl, S.nl.length - 1); });
  });
  bao(`Đã đổi sang ${v} và bộ năng lực của môn này.`);
}
$('tiLe').addEventListener('change', e => { const i = e.target.dataset.mt, v = so(e.target.value); if (i) doi(() => { if (v >= 0 && v <= 100) S.mt[i] = v; }); });
$('thanh').addEventListener('click', e => { const b = e.target.closest('[data-toi]'); if (!b) return; document.querySelector(`[data-cau="${b.dataset.toi}"]`)?.scrollIntoView({ block: 'center', inline: 'center' }); moThe(b.dataset.toi); });
$('ct').onchange = e => { const k = e.target.value; if (!k) return doi(() => { S.ct = ''; }); if (!donVi(S).length) { bao('Thêm một đơn vị kiến thức trước.'); return ve(); } doi(() => tuPhanBo(S, k)); bao('Đã chia câu theo cấu trúc và số tiết.'); };
$('chia').onclick = () => { doi(() => tuPhanBo(S)); bao(S.kieu === 'bon' ? 'Đã chia lại câu cho các đơn vị theo số tiết.' : 'Đã dựng lại theo khung mặc định.'); };
$('lui').onclick = () => buoc(lui, toi); $('toi').onclick = () => buoc(toi, lui);
$('moi').onclick = () => { const m = deTrang(S.mon, S.lop); Object.assign(m, { truong: S.truong, khoa: S.khoa, nam: S.nam, ky: S.ky, tg: S.tg, cd: [{ ten: '', dv: [taoDV()] }] }); datDe(m); bao('Đã mở đề trống. Bấm Hoàn tác để về đề cũ.'); document.querySelector('[data-cd]').focus(); };
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !$('the').hidden) { const c = dangSua; dongThe(); document.querySelector(`[data-cau="${c}"]`)?.focus(); }
  if ((e.ctrlKey || e.metaKey) && !e.target.matches('input,textarea') && /^[zy]$/i.test(e.key)) { e.preventDefault(); e.key.toLowerCase() === 'y' || e.shiftKey ? buoc(toi, lui) : buoc(lui, toi); }
});
$('kiem').addEventListener('click', e => {
  const b = e.target.closest('[data-den]'); if (!b?.dataset.den) return;
  document.body.dataset.xem = 'dung'; veNav(); if (b.dataset.yc1) { moYC.add(b.dataset.den); veBang(); }
  document.querySelector(`tr[data-dv="${b.dataset.den}"]`)?.scrollIntoView({ block: 'center' });
});
const veNav = () => document.querySelectorAll('.doi-xem button').forEach(b => b.setAttribute('aria-pressed', b.dataset.xem === document.body.dataset.xem));
document.querySelector('.doi-xem').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { document.body.dataset.xem = b.dataset.xem; veNav(); scrollTo(0, 0); } });

function xemLon(bat) { $('giay').classList.toggle('lon', bat); $('thuNho').hidden = !bat; document.body.style.overflow = bat ? 'hidden' : ''; (bat ? $('thuNho') : $('lon')).focus(); }
$('lon').onclick = () => xemLon(true); $('thuNho').onclick = () => xemLon(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('thuNho').hidden) xemLon(false); });

/* ---------- hộp tiêu đề và năng lực ---------- */
$('hoso').onclick = () => {
  const o = (n, t, v, c = '') => `<label class="${c}">${t}<input name="${n}" value="${E(v ?? '')}"></label>`, h = $('hop');
  const dong = n => `<div class="nl-dong"><input name="ma" value="${E(n.ma)}" maxlength="4" aria-label="Mã năng lực"><input name="ten" value="${E(n.ten)}" aria-label="Tên năng lực"><button type="button" class="nut xoa" data-bo>Bỏ</button></div>`;
  h.innerHTML = `<form method="dialog"><h2>Tiêu đề và năng lực</h2><div class="luoi">${o('truong', 'Tên trường', S.truong)}${o('khoa', 'Khoa, tổ', S.khoa)}${o('mon', 'Tên môn', S.mon, 'n2')}${o('ky', 'Kì kiểm tra', S.ky, 'n2')}${o('nam', 'Năm học', S.nam, 'n2')}${o('thoidiem', 'Thời điểm, ghi trong câu Mục tiêu (để trống: tự viết theo kì kiểm tra)', S.thoidiem, 'n6')}</div>
<div><h3 style="margin-bottom:8px">Năng lực</h3><div id="dsNL">${S.nl.map(dong).join('')}</div><button type="button" class="nut" id="themNL">Thêm năng lực</button></div>
<div class="chan"><button class="nut" value="huy">Hủy</button><button class="nut chinh" value="ok">Dùng thông tin này</button></div></form>`;
  h.querySelector('#themNL').onclick = () => { h.querySelector('#dsNL').insertAdjacentHTML('beforeend', dong({ ma: '', ten: '' })); };
  h.querySelector('#dsNL').onclick = e => { if (e.target.closest('[data-bo]') && h.querySelectorAll('.nl-dong').length > 1) e.target.closest('.nl-dong').remove(); };
  h.querySelectorAll('.nl-dong').forEach((d, i) => { d.dataset.cu = i; });
  h.onclose = () => {
    if (h.returnValue !== 'ok') return; const f = h.querySelector('form'), g = n => f.elements[n].value.trim();
    const ds = [...h.querySelectorAll('.nl-dong')].map(d => ({ cu: d.dataset.cu, ma: d.querySelector('[name=ma]').value.trim(), ten: d.querySelector('[name=ten]').value.trim() })).filter(x => x.ten);
    const dung = new Set(); ds.forEach((x, i) => { if (!x.ma || dung.has(x.ma)) x.ma = 'N' + (i + 1); dung.add(x.ma); });
    doi(() => {
      Object.assign(S, { truong: g('truong'), khoa: g('khoa'), mon: g('mon') || S.mon, ky: g('ky') || S.ky, nam: g('nam') || S.nam });
      if (g('thoidiem')) S.thoidiem = g('thoidiem'); else delete S.thoidiem;
      if (ds.length) { S.q.forEach(x => { x.nl = Math.max(0, ds.findIndex(n => n.cu === String(x.nl))); }); S.nl = ds.map(({ ma, ten }) => ({ ma, ten })); }
    });
  };
  h.returnValue = ''; h.showModal();
};

/* ---------- lưu, mở, xuất ---------- */
function taiVe(blob, ten) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
$('luu').onclick = () => { taiVe(new Blob([JSON.stringify(sangSkill(S), null, 1)], { type: 'application/json' }), tenTep(S) + '.json'); bao('Đã lưu. Bấm Mở để làm tiếp từ tệp này.'); };
$('mo').onclick = () => $('tep').click();
$('tep').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let d; try { d = tuSkill(JSON.parse(await f.text())); } catch { return bao('Không đọc được tệp này. Chọn tệp .json đã lưu từ công cụ.'); } datDe(d); bao('Đã mở ' + f.name); };
const xuat = (nut, duoi, tao) => { $(nut).onclick = async () => {
  if (!S.q.length) return bao('Ma trận chưa có câu hỏi nào.');
  $(nut).disabled = true;
  try { taiVe(await tao(), tenTep(S) + duoi); const n = kiemTra(S).loi.length; bao(n ? `Đã tải, nhưng còn ${n} chỗ cần sửa.` : 'Đã tải ' + tenTep(S) + duoi); }
  catch (x) { console.error(x); bao('Chưa tạo được tệp. Tải lại trang rồi thử lần nữa.'); }
  $(nut).disabled = false;
}; };
const taoWord = async () => tepWord(dungHoSo(sangSkill(S)));
const taoPDF = async () => tepPDF(await dung(), `Ma trận đề kiểm tra ${S.mon} ${S.lop}`);
xuat('docx', '.docx', taoWord); xuat('pdf', '.pdf', taoPDF);

/* ---------- mở trang ---------- */
try { const c = JSON.parse(localStorage.getItem(KHOA_LUU)); if (c?.v === 1 && c.nl?.length) S = c; } catch {}
S ||= tuMau(MAU_MON['Toán 10']);
ve();
