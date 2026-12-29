/* Giao diện: bảng số câu và điểm, bảng bài học, thanh sửa câu, bản xem trước, tải tệp. */
'use strict';
const $ = id => document.getElementById(id), E = thoat, KHOA_LUU = 'ma-tran-de-v2';
const KI = ['Giữa học kì I', 'Cuối học kì I', 'Giữa học kì II', 'Cuối học kì II'], BA = ['Biết', 'Hiểu', 'Vận dụng'];
let S, dangSua = null, lui = [], toi = [];

/* ---------- trạng thái ---------- */
const chup = () => JSON.stringify(S);
const luuMay = () => { try { localStorage.setItem(KHOA_LUU, chup()); } catch {} };
function doi(f) {
  const t = chup(); f();
  if (chup() !== t) { lui.push(t); if (lui.length > 80) lui.shift(); toi = []; }
  ve();
}
function buoc(tu, den) { if (!tu.length) return; den.push(chup()); S = JSON.parse(tu.pop()); ve(); }
const bao = s => { const b = $('bao'); b.textContent = s; b.classList.add('hien'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.remove('hien'), 3200); };
const cau = id => S.q.find(x => x.id === id), nhom = x => x.g && x.d === 'II' ? S.q.filter(y => y.g === x.g) : [x];
const dangDung = () => S.kieu === 'van' ? ['TL'] : DANG;
const doc = s => tron(parseFloat(String(s).replace(',', '.')));
const lechMuc = i => Math.abs(tiLe(S)[i] * 10 - S.mt[i]) > 2.5;

/* ---------- vẽ ---------- */
function ve() {
  if (dangSua && !cau(dangSua)) dangSua = null;
  veDau(); veDiem(); veNangLuc(); veThem(); veSua(); veBai(); veKiem(); henGiay(); luuMay();
}
const chonO = (ds, dang) => ds.map(x => `<option${x === dang ? ' selected' : ''}>${E(x)}</option>`).join('');
function veDau() {
  $('chonDe').innerHTML = `<div class="lop" role="group" aria-label="Lớp">Lớp<span>${[6, 10].map(l => `<button data-lop="${l}" aria-pressed="${S.lop === String(l)}">${l}</button>`).join('')}</span></div>
<label>Môn <select data-de="mon">${chonO([...new Set([...(MON_LOP[S.lop] || []), S.mon])], S.mon)}</select></label>
<label>Kì <select data-de="ky">${chonO([...new Set([...KI, S.ky])], S.ky)}</select></label>
<label>Phút <input data-de="tg" inputmode="numeric" value="${E(S.tg)}"></label>`;
  $('lui').disabled = !lui.length; $('toi').disabled = !toi.length;
}
const oDem = (so, tru, cong_, nhan, cam, k = '') => `<span class="dem${so ? '' : ' rong'} ${k}"><button data-l="${tru}" aria-label="Bớt ${nhan}"${so ? '' : ' disabled'}>−</button><b>${so}</b><button data-l="${cong_}" aria-label="Thêm ${nhan}"${cam ? ' disabled' : ''}>+</button></span>`;
function veDiem() {
  const dem = demCau(S), ma = danhMa(S), tong = cong(S.q, x => x.p), tl = tiLe(S), bon = S.kieu === 'bon';
  $('oMau').hidden = !bon; $('chia').textContent = bon ? 'Chia câu theo số tiết' : 'Chia câu theo khung mặc định';
  $('ct').innerHTML = '<option value="">Tự chỉnh</option>' + Object.entries(CAU_TRUC).map(([k, c]) => `<option value="${k}"${S.ct === k ? ' selected' : ''}>${c.ten}</option>`).join('');
  const soCau = d => new Set(S.q.filter(x => x.d === d).map(x => d === 'II' ? x.g : ma.get(x.id))).size;
  $('bangDiem').innerHTML = `<thead><tr><th scope="col">Dạng câu</th>${[1, 2, 3, 4].map(m => `<th scope="col" class="m m${m}">${TEN_MUC4[m]}</th>`).join('')}<th scope="col">Điểm mỗi câu</th><th scope="col">Số câu</th><th scope="col">Điểm</th></tr></thead><tbody>${dangDung().map(d => {
    const g = soCau(d), khac = S.q.some(x => x.d === d && x.p !== S.diem[d]);
    return `<tr class="${d === 'II' ? 'ds' : ''}"><th scope="row">${TEN_DANG[d]}${d === 'II' ? ' (đếm theo ý)' : ''}</th>${[1, 2, 3, 4].map(m => `<td>${oDem(dem[d][m - 1], `n,${d},${m},-1`, `n,${d},${m},1`, `${d === 'II' ? 'ý ' : 'câu '}${TEN_DANG[d]}, ${TEN_MUC4[m]}`, d === 'II' && !g)}</td>`).join('')}
<td class="rong2" data-ten="Điểm mỗi câu">${d === 'II' ? `<input class="o-so" data-p="II" inputmode="decimal" value="${khac ? '' : vn(S.diem.II * 4)}" placeholder="khác" aria-label="Điểm mỗi câu Đúng – Sai (4 ý)">` : `<input class="o-so" data-p="${d}" inputmode="decimal" value="${khac ? '' : vn(S.diem[d])}" placeholder="khác" title="${khac ? 'Các câu đang có điểm khác nhau. Gõ số để đặt lại cho mọi câu.' : ''}" aria-label="Điểm mỗi câu ${TEN_DANG[d]}">`}</td>
<td class="so" data-ten="Số câu">${d === 'II' ? oDem(g, 'g,-1', 'g,1', 'câu Đúng – Sai, mỗi câu 4 ý') : g}</td><td class="diem" data-ten="Tổng điểm">${vn(cong(S.q.filter(x => x.d === d), x => x.p))}</td></tr>`; }).join('')}</tbody>
<tfoot><tr><th scope="row">Điểm theo mức độ</th>${[1, 2, 3, 4].map(m => `<td class="diem">${vn(cong(S.q.filter(x => x.m === m), x => x.p))}</td>`).join('')}<td class="trong"></td><td class="diem rong2" data-ten="Số câu">${dangDung().reduce((a, d) => a + soCau(d), 0)}</td><td class="rong2 tong${tong === 10 ? '' : ' lech'}" data-ten="Tổng điểm">${vn(tong)}</td></tr>
<tr><th scope="row">Tỉ lệ, mục tiêu</th>${BA.map((t, i) => `<td${i === 2 ? ' colspan="2"' : ''} class="${i === 2 ? 'rong2 ' : ''}${lechMuc(i) ? 'lech' : ''}"><b>${vn(tl[i] * 10)}%</b> / <input class="o-so" data-mt="${i}" inputmode="decimal" value="${vn(S.mt[i])}" aria-label="Mục tiêu ${t}, phần trăm"></td>`).join('')}<td colspan="3" class="rong4 ${tong === 10 ? '' : 'lech'}">${tong === 10 ? 'Đủ 10 điểm' : tong < 10 ? `Thiếu ${vn(10 - tong)} điểm` : `Thừa ${vn(tong - 10)} điểm`}</td></tr></tfoot>`;
}
function veNangLuc() {
  const t = cong(S.q, x => x.p) || 1;
  $('nangLuc').innerHTML = S.nl.map((n, i) => { const p = cong(S.q.filter(x => x.nl === i), x => x.p); return `<div><span>${E(n.ten)} (${E(n.ma)})</span><b>${vn(p)} điểm</b><i style="--p:${p / t * 100}%"></i></div>`; }).join('');
}
function veThem() {
  const co = new Set(donVi(S).map(v => v.ten)), ds = danhMuc(S.mon, S.lop), nh = [...new Set(ds.map(r => r[0]))];
  $('themBai').innerHTML = '<option value="">Thêm bài</option>' + nh.map(c => { const r = ds.map((x, i) => [x, i]).filter(([x]) => x[0] === c && !co.has(x[1])); return r.length ? `<optgroup label="${E(c)}">${r.map(([x, i]) => `<option value="${i}">${E(x[1])}</option>`).join('')}</optgroup>` : ''; }).join('') + '<optgroup label="Tự nhập"><option value="bai">Bài trống</option><option value="cd">Chủ đề mới</option></optgroup>';
}
function veSua() {
  const x = cau(dangSua), t = $('suaCau'); t.classList.toggle('co', !!x);
  if (!x) { t.innerHTML = S.q.length ? 'Bấm vào một câu bên dưới để đổi mức độ, năng lực, dạng câu hoặc điểm.' : 'Đề chưa có câu nào. Thêm câu ở bảng trên hoặc ngay trong từng bài.'; return; }
  const dv = donVi(S);
  t.innerHTML = `<strong>${danhMa(S).get(x.id)}</strong>
<div class="muc" role="group" aria-label="Mức độ tư duy">${[1, 2, 3, 4].map(m => `<button class="m${m}" data-s="m" data-v="${m}" aria-pressed="${x.m === m}">${TEN_MUC4[m]}</button>`).join('')}</div>
<label>Năng lực <select data-s="nl">${S.nl.map((n, i) => `<option value="${i}"${i === x.nl ? ' selected' : ''}>${E(n.ten)}</option>`).join('')}</select></label>
<label>Dạng <select data-s="d">${dangDung().map(d => `<option value="${d}"${d === x.d ? ' selected' : ''}>${TEN_DANG[d]}</option>`).join('')}</select></label>
<label>Bài <select data-s="dv">${dv.map((v, i) => `<option value="${v.id}"${v.id === x.dv ? ' selected' : ''}>${E(v.ten || `Bài ${i + 1}`)}</option>`).join('')}</select></label>
<span class="cum">Điểm <span class="dem"><button data-s="p" data-v="-0.25" aria-label="Bớt 0,25 điểm"${x.p <= .25 ? ' disabled' : ''}>−</button><b>${vn(x.p)}</b><button data-s="p" data-v="0.25" aria-label="Thêm 0,25 điểm">+</button></span></span>
<button class="xoa" data-s="xoa">Xóa${x.d === 'II' ? ' cả câu' : ''}</button><button class="xoa" data-s="xong">Xong</button>`;
}
function veBai() {
  const ma = danhMa(S), dm = dinhMuc(S), xep = a => a.sort((x, y) => ma.get(x.id).localeCompare(ma.get(y.id), 'vi', { numeric: true }));
  $('bangBai').innerHTML = `<thead><tr><th scope="col">Bài học, số tiết, điểm</th>${BA.map((t, i) => `<th scope="col" class="m${i + 1}">${t}</th>`).join('')}</tr></thead><tbody>${S.cd.map((c, i) => `<tr class="cd"><td colspan="4"><div class="o-cd"><textarea class="chu" rows="1" data-cd="${i}" placeholder="Tên chủ đề" aria-label="Tên chủ đề ${i + 1}">${E(c.ten)}</textarea>${i ? `<button class="nho" data-lam="lenCD,${i}">Lên</button>` : ''}<button class="nho" data-lam="xoaCD,${i}" aria-label="Xóa chủ đề ${E(c.ten)}">Xóa</button></div></td></tr>${c.dv.map((v, j) => {
    const qs = S.q.filter(x => x.dv === v.id), p = cong(qs, x => x.p), nen = dm.get(v.id);
    return `<tr data-dv="${v.id}"><th scope="row" class="bai"><textarea class="chu" rows="1" data-ten="${v.id}" placeholder="Tên bài" aria-label="Tên bài">${E(v.ten)}</textarea><div class="duoi"><label><input class="o-so" data-tiet="${v.id}" inputmode="decimal" value="${E(vn(v.tiet))}"> tiết</label><span class="${Math.abs(p - nen) > .5 + 1e-9 ? 'lech' : ''}"><b>${vn(p)} điểm</b>, nên có ${vn(Math.round(nen * 4) / 4)}</span></div><div class="duoi">${j ? `<button class="nho" data-lam="lenDV,${v.id}">Lên</button>` : ''}<button class="nho" data-lam="xoaDV,${v.id}" aria-label="Xóa bài ${E(v.ten)}">Xóa bài</button></div></th>${BA.map((t, k) => {
      const o = xep(qs.filter(x => Math.min(x.m, 3) === k + 1)), co = v.yc[k].trim();
      return `<td class="o" data-ten="${t}"><textarea class="chu${o.length && !co ? ' thieu' : ''}" rows="1" data-yc="${v.id},${k}" placeholder="Yêu cầu cần đạt mức ${t}" aria-label="Yêu cầu cần đạt mức ${t}">${E(v.yc[k])}</textarea><div class="cau-ds">${o.map(x => `<button class="cau m${x.m}${x.id === dangSua ? ' chon' : ''}" data-cau="${x.id}" aria-label="${ma.get(x.id)}, ${TEN_DANG[x.d]}, ${TEN_MUC4[x.m]}, ${E(S.nl[x.nl].ten)}, ${vn(x.p)} điểm">${ma.get(x.id)}<small>${E(S.nl[x.nl].ma)}</small></button>`).join('')}<select class="them-cau" data-them="${v.id},${k + 1}" aria-label="Thêm câu mức ${t}"><option value="">+ Câu</option>${dangDung().map(d => `<option value="${d}">${TEN_DANG[d]}</option>`).join('')}</select></div></td>`; }).join('')}</tr>`; }).join('')}`).join('')}</tbody>`;
  if (!CSS.supports('field-sizing', 'content')) document.querySelectorAll('.chu').forEach(coGian);
  document.querySelectorAll('.o .chu').forEach(t => t.classList.toggle('dai', t.scrollHeight > t.clientHeight + 6));
}
const coGian = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
function veKiem() {
  const { loi, nhac } = kiemTra(S), d = (x, c) => `<li><button data-den="${x.dv || ''}" class="${c}">${E(x.t)}</button></li>`;
  $('kiem').innerHTML = !loi.length && !nhac.length ? '<p class="dat">Đủ 10 điểm, khớp số tiết và tỉ lệ mức độ.</p>'
    : `<details${loi.length ? ' open' : ''}><summary class="${loi.length ? 'can' : ''}">${loi.length ? `${loi.length} chỗ cần sửa` : 'Xuất được.'}${nhac.length ? `${loi.length ? ', ' : ' '}${nhac.length} chỗ nên xem lại` : ''}</summary><ul>${loi.map(x => d(x, 'can')).join('')}${nhac.map(x => d(x, '')).join('')}</ul></details>`;
}

/* ---------- xem trước ---------- */
const chuSan = Promise.all(['', 'bold ', 'italic ', 'italic bold '].map(k => document.fonts.load(k + '20px HoSo', 'Aấ')).concat(document.fonts.load('20px HoSoKH', '⊂')));
const dung = async () => { await chuSan; return danTrang(dungHoSo(sangSkill(S))); };
function henGiay() { clearTimeout(henGiay.t); henGiay.t = setTimeout(veGiay, 160); }
async function veGiay() {
  const g = $('giay'); if (!S.q.length) { g.innerHTML = '<p>Thêm câu hỏi, bản chính thức sẽ hiện ở đây.</p>'; return; }
  const t = await dung(), y = g.scrollTop;
  g.innerHTML = t.map((p, i) => `<figure><figcaption>Trang ${i + 1} / ${t.length}</figcaption>${trangSVG(p)}</figure>`).join(''); g.scrollTop = y;
}

/* ---------- bảng số câu và điểm ---------- */
function xoaCau(x) { const b = new Set(nhom(x).map(y => y.id)); S.q = S.q.filter(y => !b.has(y.id)); }
function nacSo(d, m, k) {
  S.ct = '';
  if (d === 'II') { /* đổi mức của ý gần nhất, tổng số ý giữ nguyên */
    const y = S.q.filter(x => x.d === 'II'), gan = [...y].sort((p, q) => Math.abs(p.m - m) - Math.abs(q.m - m));
    const x = k > 0 ? gan.find(x => x.m !== m) : y.filter(x => x.m === m).at(-1);
    if (x) x.m = k > 0 ? m : m === 1 ? 2 : m - 1;
    return;
  }
  if (k > 0) { const u = chonDV(S, m, S.diem[d]); if (!u) return bao('Thêm một bài trước.'); themCau(S, d, u.id, S.kieu === 'bon' ? nlGoiY(S, m, S.q.filter(x => x.m === m).length, u.id) : S.q.find(x => x.dv === u.id)?.nl ?? 0, m); }
  else { /* bớt ở bài đang thừa điểm nhiều nhất */
    const dm = dinhMuc(S), x = S.q.filter(x => x.d === d && x.m === m).sort((a, b) => (diemDV(S, b.dv) - dm.get(b.dv)) - (diemDV(S, a.dv) - dm.get(a.dv)))[0];
    if (x) S.q.splice(S.q.indexOf(x), 1);
  }
}
function cauDS(k) {
  S.ct = ''; if (k < 0) { const x = S.q.filter(x => x.d === 'II').at(-1); if (x) xoaCau(x); return; }
  const u = chonDV(S, [1, 2, 3], 1); if (u) themNhomDS(S, u.id); else bao('Thêm một bài trước.');
}
$('bangDiem').addEventListener('click', e => {
  const b = e.target.closest('[data-l]'); if (!b) return; const [k, ...a] = b.dataset.l.split(',');
  doi(() => k === 'n' ? nacSo(a[0], +a[1], +a[2]) : cauDS(+a[0])); $('bangDiem').querySelector(`[data-l="${b.dataset.l}"]`)?.focus();
});
$('bangDiem').addEventListener('change', e => {
  const { p: d, mt } = e.target.dataset, v = doc(e.target.value);
  doi(() => {
    if (mt && v >= 0 && v <= 100) S.mt[mt] = v;
    if (d && v > 0 && v <= 10) { const x = d === 'II' ? tron(v / 4) : v; S.diem[d] = x; S.q.filter(y => y.d === d).forEach(y => { y.p = x; }); S.ct = ''; }
  });
});
$('ct').onchange = e => { const k = e.target.value; if (!k) return doi(() => { S.ct = ''; }); if (!donVi(S).length) { bao('Thêm một bài trước.'); return ve(); } doi(() => tuPhanBo(S, k)); bao('Đã chia câu theo cấu trúc và số tiết.'); };
$('chia').onclick = () => { if (!donVi(S).length) return bao('Thêm một bài trước.'); doi(() => tuPhanBo(S)); bao('Đã chia lại câu cho các bài.'); };

/* ---------- thanh sửa câu ---------- */
function chonCau(id) { dangSua = id; veSua(); document.querySelectorAll('.cau').forEach(c => c.classList.toggle('chon', c.dataset.cau === id)); }
function doiDang(x, d) {
  if (x.d === d) return x.id;
  const i = S.q.indexOf(x); xoaCau(x); const n = S.q.length;
  if (d === 'II') themNhomDS(S, x.dv, [1, 1, 2, 3], S.kieu === 'bon' ? undefined : x.nl); else themCau(S, d, x.dv, x.nl, x.m);
  const moi = S.q.splice(n); S.q.splice(i, 0, ...moi); return moi[0].id;
}
function sua(k, v) {
  const x = cau(dangSua); if (!x) return;
  doi(() => {
    if (k === 'm') { x.m = +v; S.ct = ''; } else if (k === 'nl') x.nl = +v;
    else if (k === 'p') x.p = tron(Math.max(.25, x.p + +v)); else if (k === 'dv') nhom(x).forEach(y => { y.dv = v; });
    else if (k === 'd') { dangSua = doiDang(x, v); S.ct = ''; } else if (k === 'xoa') { xoaCau(x); S.ct = ''; }
  });
  const o = [...$('suaCau').querySelectorAll(`[data-s="${k}"]`)]; (o.find(b => b.dataset.v === v) || o[0])?.focus({ preventScroll: true });
}
$('suaCau').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (!b) return; if (b.dataset.s === 'xong') { const c = dangSua; chonCau(null); document.querySelector(`[data-cau="${c}"]`)?.focus({ preventScroll: true }); } else sua(b.dataset.s, b.dataset.v); });
$('suaCau').addEventListener('change', e => { if (e.target.matches('select')) sua(e.target.dataset.s, e.target.value); });

/* ---------- bảng bài học ---------- */
$('bangBai').addEventListener('click', e => {
  const c = e.target.closest('[data-cau]'); if (c) return chonCau(dangSua === c.dataset.cau ? null : c.dataset.cau);
  const l = e.target.closest('[data-lam]'); if (!l) return; const [k, v] = l.dataset.lam.split(','), cd = S.cd.find(c => c.dv.some(x => x.id === v)), i = cd?.dv.findIndex(x => x.id === v);
  doi(() => {
    if (k === 'lenCD') S.cd.splice(+v - 1, 0, S.cd.splice(+v, 1)[0]);
    if (k === 'lenDV') cd.dv.splice(i - 1, 0, cd.dv.splice(i, 1)[0]);
    if (k === 'xoaCD') { const b = new Set(S.cd[+v].dv.map(x => x.id)); S.q = S.q.filter(x => !b.has(x.dv)); S.cd.splice(+v, 1); }
    if (k === 'xoaDV') { S.q = S.q.filter(x => x.dv !== v); cd.dv.splice(i, 1); if (!cd.dv.length) S.cd.splice(S.cd.indexOf(cd), 1); }
  });
  if (k[0] === 'x') bao('Đã xóa. Bấm Hoàn tác nếu cần lấy lại.');
});
let truocGo = null;
document.addEventListener('focusin', e => { if (e.target.matches('.o-so,[data-de=tg]')) e.target.select(); });
$('bangBai').addEventListener('focusin', e => { if (e.target.matches('textarea,input')) truocGo = chup(); });
$('bangBai').addEventListener('input', e => {
  const t = e.target, d = t.dataset, u = id => donVi(S).find(x => x.id === id);
  if (d.cd) S.cd[+d.cd].ten = t.value.replace(/\n/g, ' '); else if (d.ten) u(d.ten).ten = t.value.replace(/\n/g, ' ');
  else if (d.yc) { const [id, m] = d.yc.split(','); u(id).yc[+m] = t.value; } else return;
  if (!CSS.supports('field-sizing', 'content')) coGian(t);
  veKiem(); henGiay(); luuMay();
});
$('bangBai').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.them) {
    if (!t.value) return; const [dv, m] = t.dataset.them.split(','), n = S.q.length, d = t.value, nl = S.kieu === 'bon' ? nlGoiY(S, +m, S.q.filter(x => x.m === +m).length, dv) : S.q.find(x => x.dv === dv)?.nl ?? Math.min(donVi(S).findIndex(v => v.id === dv), S.nl.length - 1);
    doi(() => { S.ct = ''; if (d === 'II') themNhomDS(S, dv, [[1, 1, 2, 3], [1, 2, 2, 3], [1, 2, 3, 3]][m - 1], S.kieu === 'bon' ? undefined : nl); else themCau(S, d, dv, nl, +m); });
    return chonCau(S.q[n].id);
  }
  if (t.dataset.tiet) { const v = doc(t.value); if (v >= 0) donVi(S).find(x => x.id === t.dataset.tiet).tiet = v; }
  if (truocGo && truocGo !== chup()) { lui.push(truocGo); toi = []; truocGo = chup(); }
  /* vẽ lại sau khi tiêu điểm đã sang chỗ mới, để không nuốt cú bấm */
  setTimeout(() => { const a = document.activeElement, k = a?.closest?.('#bangBai') && Object.entries(a.dataset)[0]; ve(); if (k) document.querySelector(`#bangBai [data-${k[0]}="${k[1]}"]`)?.focus({ preventScroll: true }); }, 180);
});
$('bangBai').addEventListener('keydown', e => {
  if (e.target.matches('[data-cd],textarea[data-ten]') && e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
  const c = e.target.closest('[data-cau]'); if (c && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); doi(() => { xoaCau(cau(c.dataset.cau)); S.ct = ''; }); }
});
$('themBai').onchange = e => {
  const v = e.target.value; let u; if (!v) return;
  doi(() => {
    if (v === 'cd' || (v === 'bai' && !S.cd.length)) { u = taoDV(); S.cd.push({ ten: '', dv: [u] }); }
    else if (v === 'bai') { u = taoDV(); S.cd.at(-1).dv.push(u); } else u = themBai(S, danhMuc(S.mon, S.lop)[+v]);
  });
  document.querySelector(`tr[data-dv="${u.id}"]`).scrollIntoView({ block: 'center' });
  if (/^\d/.test(v)) bao('Đã thêm bài. Bấm "Chia câu theo số tiết" để xếp câu cho bài này.'); else document.querySelector(v === 'cd' ? `[data-cd="${S.cd.length - 1}"]` : `textarea[data-ten="${u.id}"]`).focus({ preventScroll: true });
};
$('moi').onclick = () => { doi(() => { S.cd = [{ ten: '', dv: [taoDV()] }]; S.q = []; S.ct = ''; }); bao('Đã xóa hết bài và câu. Bấm Hoàn tác để lấy lại.'); };

/* ---------- thanh trên cùng ---------- */
function moMon(mon, lop) {
  if (!MON_LOP[lop].includes(mon)) mon = 'Toán';
  const n = moMau(mon, lop), rieng = S.khoa !== deTrang(S.mon, S.lop).khoa;
  Object.assign(n, { truong: S.truong, nam: S.nam, ky: S.ky, ...(rieng ? { khoa: S.khoa } : {}) });
  dangSua = null; doi(() => { S = n; });
  bao(danhMuc(mon, lop).length ? `Đã mở mẫu ${mon} ${lop}. Bấm Hoàn tác để về đề cũ.` : `${mon} ${lop} chưa có sẵn bài. Hãy nhập bài và yêu cầu cần đạt.`);
}
$('chonDe').addEventListener('click', e => { const b = e.target.closest('[data-lop]'); if (b && b.dataset.lop !== S.lop) { moMon(S.mon, b.dataset.lop); document.querySelector(`[data-lop="${b.dataset.lop}"]`).focus(); } });
$('chonDe').addEventListener('change', e => {
  const k = e.target.dataset.de, v = e.target.value; if (k === 'mon') return moMon(v, S.lop);
  doi(() => { S[k] = k === 'tg' ? (parseInt(v) > 0 ? parseInt(v) : S.tg) : v; });
});
$('lui').onclick = () => buoc(lui, toi); $('toi').onclick = () => buoc(toi, lui);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('thuNho').hidden) xemLon(false); else if (dangSua && !$('hop').open) chonCau(null); }
  if ((e.ctrlKey || e.metaKey) && !e.target.matches('input,textarea') && /^[zy]$/i.test(e.key)) { e.preventDefault(); e.key.toLowerCase() === 'y' || e.shiftKey ? buoc(toi, lui) : buoc(lui, toi); }
});
$('kiem').addEventListener('click', e => {
  const b = e.target.closest('[data-den]'); if (!b?.dataset.den) return; document.body.dataset.xem = 'dung'; veNav();
  document.querySelector(`tr[data-dv="${b.dataset.den}"]`)?.scrollIntoView({ block: 'center' });
});
const veNav = () => document.querySelectorAll('.doi-xem button').forEach(b => b.setAttribute('aria-pressed', b.dataset.xem === document.body.dataset.xem));
document.querySelector('.doi-xem').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { document.body.dataset.xem = b.dataset.xem; veNav(); scrollTo(0, 0); } });
function xemLon(bat) { $('giay').classList.toggle('lon', bat); $('thuNho').hidden = !bat; document.body.style.overflow = bat ? 'hidden' : ''; (bat ? $('thuNho') : $('lon')).focus(); }
$('lon').onclick = () => xemLon(true); $('thuNho').onclick = () => xemLon(false);

/* ---------- hộp tiêu đề và năng lực ---------- */
$('hoso').onclick = () => {
  const o = (n, t, v, c = '') => `<label class="${c}">${t}<input name="${n}" value="${E(v ?? '')}"></label>`, h = $('hop');
  const dong = n => `<div class="nl-dong"><input name="ma" value="${E(n.ma)}" maxlength="4" aria-label="Mã năng lực"><input name="ten" value="${E(n.ten)}" aria-label="Tên năng lực"><button type="button" class="nut" data-bo>Bỏ</button></div>`;
  h.innerHTML = `<form method="dialog"><h2>Tiêu đề, năng lực</h2><div class="luoi">${o('truong', 'Tên trường', S.truong)}${o('khoa', 'Khoa, tổ', S.khoa)}${o('mon', 'Tên môn', S.mon, 'n2')}${o('ky', 'Kì kiểm tra', S.ky, 'n2')}${o('nam', 'Năm học', S.nam, 'n2')}${o('thoidiem', 'Thời điểm, ghi trong câu Mục tiêu (để trống: tự viết theo kì kiểm tra)', S.thoidiem, 'n6')}</div>
<div><h2 style="margin-bottom:8px">Năng lực của môn</h2><div id="dsNL">${S.nl.map(dong).join('')}</div><button type="button" class="nut" id="themNL">Thêm năng lực</button></div>
<div class="chan"><button class="nut" value="huy" formnovalidate>Hủy</button><button class="nut chinh" value="ok">Lưu thay đổi</button></div></form>`;
  h.querySelector('#themNL').onclick = () => { h.querySelector('#dsNL').insertAdjacentHTML('beforeend', dong({ ma: '', ten: '' })); h.querySelector('.nl-dong:last-child [name=ma]').focus(); };
  h.querySelector('#dsNL').onclick = e => { if (e.target.closest('[data-bo]') && h.querySelectorAll('.nl-dong').length > 1) e.target.closest('.nl-dong').remove(); };
  h.querySelectorAll('.nl-dong').forEach((d, i) => { d.dataset.cu = i; });
  h.onclose = () => {
    if (h.returnValue !== 'ok') return; const f = h.querySelector('form'), g = n => f.elements[n].value.trim();
    const ds = [...h.querySelectorAll('.nl-dong')].map(d => ({ cu: d.dataset.cu, ma: d.querySelector('[name=ma]').value.trim(), ten: d.querySelector('[name=ten]').value.trim() })).filter(x => x.ten);
    const dung = new Set(); ds.forEach((x, i) => { if (!x.ma || dung.has(x.ma)) x.ma = 'N' + (i + 1); dung.add(x.ma); });
    doi(() => {
      Object.assign(S, { truong: g('truong'), khoa: g('khoa'), mon: g('mon') || S.mon, ky: g('ky') || S.ky, nam: g('nam') || S.nam });
      if (g('thoidiem')) S.thoidiem = g('thoidiem'); else delete S.thoidiem;
      if (ds.length) { const sang = i => Math.max(0, ds.findIndex(n => n.cu === String(i))); S.q.forEach(x => { x.nl = sang(x.nl); }); donVi(S).forEach(v => { if (v.nl) v.nl = v.nl.map(sang); }); S.nl = ds.map(({ ma, ten }) => ({ ma, ten })); }
    });
  };
  h.returnValue = ''; h.showModal();
};

/* ---------- lưu, mở, xuất ---------- */
function taiVe(blob, ten) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
$('luu').onclick = () => { taiVe(new Blob([JSON.stringify(sangSkill(S), null, 1)], { type: 'application/json' }), tenTep(S) + '.json'); bao('Đã lưu. Bấm Mở để làm tiếp từ tệp này.'); };
$('mo').onclick = () => $('tep').click();
$('tep').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let d; try { d = tuSkill(JSON.parse(await f.text())); } catch { return bao('Không đọc được tệp này. Chọn tệp .json đã lưu từ công cụ.'); } dangSua = null; doi(() => { S = d; }); bao('Đã mở ' + f.name); };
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
S ||= moMau('Toán', '10');
ve();
