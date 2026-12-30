/* Giao diện: câu chọn đề, dòng cân, thước điểm từng bài, cấu trúc đề, bản chính thức. */
'use strict';
const $ = id => document.getElementById(id), E = thoat, KHOA_LUU = 'ma-tran-de-v3';
const KI = ['Giữa học kì I', 'Cuối học kì I', 'Giữa học kì II', 'Cuối học kì II'];
let S, dangMo = null, dangSua = null, lui = [], toi = [], vua = '', diemCu = new Map(), viecSua = [];

/* ---------- trạng thái ---------- */
const chup = () => JSON.stringify(S), luuMay = () => { try { localStorage.setItem(KHOA_LUU, chup()); } catch {} };
const bao = s => { const b = $('bao'); b.textContent = s; b.classList.add('hien'); clearTimeout(bao.t); bao.t = setTimeout(() => b.classList.remove('hien'), 3400); };
const cau = id => S.q.find(x => x.id === id), bai = id => donVi(S).find(x => x.id === id), bon = () => S.kieu === 'bon';
const doc = s => tron(parseFloat(String(s).replace(',', '.')));
/* Mọi thay đổi đi qua đây: ghi để hoàn tác, vẽ lại, soát lại. Không tự dời câu. */
function doi(f) {
  const t = chup(), noi = f();
  if (chup() !== t) { lui.push(t); if (lui.length > 80) lui.shift(); toi = []; vua = typeof noi === 'string' ? noi : ''; }
  ve();
}
function buoc(tu, den) { if (!tu.length) return; den.push(chup()); S = JSON.parse(tu.pop()); vua = ''; ve(); }

/* ---------- vẽ ---------- */
function ve() {
  if (dangSua && !cau(dangSua)) dangSua = null; if (dangMo && !bai(dangMo)) dangMo = null;
  veDau(); veCan(); veNhac(); veBai(); veCauTruc(); veThem(); henGiay(); luuMay();
  diemCu = new Map(donVi(S).map(u => [u.id, diemDV(S, u.id)]));
}
const chonO = (ds, d) => ds.map(x => `<option${x === d ? ' selected' : ''}>${E(x)}</option>`).join('');
const chonMon = (lop, mon) => [...new Set([...(MON_LOP[lop] || []), mon])].map(x => `<option value="${E(x)}"${x === mon ? ' selected' : ''}>${E(x === 'Công nghệ' && lop === '10' ? 'Công nghệ (thiết kế)' : x)}</option>`).join('');
function veDau() {
  $('cauDe').innerHTML = `Đề <select data-de="ky" aria-label="Kì kiểm tra">${chonO([...new Set([...KI, S.ky])], S.ky)}</select> môn <select data-de="mon" aria-label="Môn">${chonMon(S.lop, S.mon)}</select> lớp <span class="lop">${[6, 10].map(l => `<button data-lop="${l}" aria-label="Lớp ${l}" aria-pressed="${S.lop === String(l)}">${l}</button>`).join('')}</span> làm trong <input data-de="tg" size="3" inputmode="numeric" aria-label="Số phút" value="${E(S.tg)}"> phút`;
  $('lui').disabled = !lui.length; $('toi').disabled = !toi.length;
}
function veCan() {
  const k = chanDoan(S), nang = k.some(x => x.nang), t = $('can'); viecSua = k; t.className = 'can' + (nang ? ' lech' : k.length ? ' nhac' : '');
  const n = k.filter(x => x.nang).length, hien = k;
  t.innerHTML = `<p class="ket">${nang ? `${n === 1 ? 'Một chỗ' : n + ' chỗ'} cần sửa trước khi nộp` : k.length ? `Đủ 10 điểm, còn ${k.length === 1 ? 'một chỗ' : k.length + ' chỗ'} nên xem lại` : bon() ? 'Đề đã khớp: đủ 10 điểm, đủ câu, hợp số tiết và mức độ' : 'Đề đủ 10 điểm'}</p>
${!k.length && !vua ? `<p>${bon() ? `${chuaCo()}Bạn sửa gì, công cụ giữ nguyên và báo ngay nếu thừa thiếu. Vạch xanh đậm ở mỗi bài là số điểm nên có theo số tiết.` : `${S.kieu === 'van' ? 'Ngữ văn' : 'Ngoại ngữ'} chia điểm theo từng phần của đề, không theo số tiết. Bấm mũi tên ở mỗi phần để sửa, thêm hoặc xóa câu.`}</p>` : ''}
${vua ? `<p class="vua">${E(vua)} <button data-lui>Hoàn tác</button></p>` : ''}${hien.length ? `<ul>${hien.slice(0, 3).map(x => `<li><span>${E(x.t)}</span>${x.nut ? `<button class="nut" data-sua-loi="${k.indexOf(x)}">${E(x.nut)}</button>` : ''}${x.nut2 ? `<button class="nho" data-sua-loi="${k.indexOf(x)}" data-hai>${E(x.nut2)}</button>` : ''}</li>`).join('')}${hien.length > 3 ? `<li><span>Còn ${hien.length - 3} chỗ nữa, sẽ hiện sau khi xử lí các chỗ trên.</span></li>` : ''}</ul>` : ''}`;
}
/* Sửa ở cuối trang thì dòng cảnh báo bị khuất: hiện nút nhắc nổi, bấm vào là về chỗ cảnh báo. */
let thayCan = true;
function veNhac() { const n = $('nhacNoi'), x = viecSua[0]; n.hidden = thayCan || !x; if (!x) return; n.className = 'nhac-noi' + (x.nang ? ' nang' : ''); const t = x.t.split(/(?<=\S{3})\. /)[0].replace(/\.$/, ''); n.innerHTML = `<span>${E(t.length > 110 ? t.slice(0, 109) + '…' : t)}</span><b>Xem${viecSua.length > 1 ? ` ${viecSua.length} chỗ` : ''}</b>`; }
new IntersectionObserver(([e]) => { thayCan = e.isIntersecting; veNhac(); }).observe($('can'));
$('nhacNoi').onclick = () => { scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); ($('can').querySelector('button') || $('can')).focus({ preventScroll: true }); };
const chuaCo = () => { const n = donVi(S).filter(u => u.tiet > 0 && !S.q.some(x => x.dv === u.id)).length, c = new Set(S.q.map(x => x.g || x.id)).size; return n ? `Đề có ${c} câu cho ${donVi(S).filter(u => u.tiet > 0).length} bài, ${n} bài ít tiết chưa có câu. ` : ''; };
const mui = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 7l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const nutXoa = '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4.5 4.5l9 9m0-9l-9 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const xepCau = (a, ma) => a.sort((x, y) => x.m - y.m || ma.get(x.id).localeCompare(ma.get(y.id), 'vi', { numeric: true }));
function veBai() {
  const U = donVi(S), ma = danhMa(S), dm = dinhMuc(S), mx = Math.max(2, Math.ceil(Math.max(...U.map(u => Math.max(diemDV(S, u.id), Math.min(dm.get(u.id), 10)))) - 1e-9));
  const nghi = new Set(viecSua.filter(x => /tiết không\?/.test(x.t)).map(x => x.dv));
  const tietO = bon() || S.phut, dv = S.phut ? 'phút' : 'tiết', tl = S.phut || !bon() ? null : baiChon(S), mot = U.length < 2;
  $('t1').textContent = bon() ? 'Bài thi và số tiết' : S.phut ? 'Các phần của đề và số phút' : 'Các phần của đề'; $('chonBai').hidden = !tl; if (tl) $('chonBai').textContent = `Chọn bài thi (${U.filter(u => u.tiet > 0).length}/${tl.length})`;
  $('bai').innerHTML = `${bon() ? '' : S.phut ? chonUnit() : '<p class="phan-ghi">Mỗi dòng là một phần của đề. Sửa tên và yêu cầu cần đạt cho khớp đề của tổ.</p>'}<div class="dong tieu" style="--mx:${mx}"><span>${bon() ? 'Bài' : 'Phần'}</span><span>${tietO ? 'Số ' + dv : ''}</span><span class="vach" aria-hidden="true">${Array.from({ length: mx + 1 }, (_, i) => `<i>${i}</i>`).join('')}</span><span class="so-diem" style="font-size:14px;font-weight:400">Điểm</span><span></span></div>` + U.map((u, i) => {
    const q = xepCau(S.q.filter(x => x.dv === u.id), ma), p = diemDV(S, u.id), n = dm.get(u.id), mo = u.id === dangMo, nghiThi = tietO && !(u.tiet > 0); let x0 = 0;
    return `<div class="khoi${mo ? ' mo' : ''}${nghiThi && !q.length ? ' nghi-thi' : ''}" data-khoi="${u.id}"><div class="dong"><div class="o-ten"><textarea class="ten" rows="1" data-ten="${u.id}" placeholder="Gõ tên bài" aria-label="Tên bài ${i + 1}">${E(u.ten)}</textarea>${nghiThi ? `<small>${q.length ? `0 ${dv} nhưng còn câu` : S.phut ? 'Không có trong đề' : 'Không thi, không đưa vào ma trận'}</small>` : ''}</div>
<div class="o-tiet">${tietO ? `<span class="dem${nghi.has(u.id) ? ' nghi' : ''}"><button data-nac="${u.id},-1" aria-label="Bớt một ${dv}, ${E(u.ten)}"${u.tiet > 0 ? '' : ' disabled'}>−</button><input data-tiet="${u.id}" inputmode="decimal" value="${E(vn(u.tiet))}" aria-label="Số ${dv}, ${E(u.ten)}"><button data-nac="${u.id},1" aria-label="Thêm một ${dv}, ${E(u.ten)}">+</button></span>` : ''}</div>
<div class="thuoc${lechTiet(S, u, dm) ? ' lech' : ''}" style="--mx:${mx}">${q.map(x => { const h = `<button class="k m${x.m}${x.id === dangSua ? ' chon' : ''}" tabindex="-1" style="left:${x0 / mx * 100}%;width:${x.p / mx * 100}%" data-cau="${x.id}" title="${docMa(ma.get(x.id))}: ${TEN_DANG[x.d]}, ${TEN_MUC4[x.m]}, ${vn(x.p)} điểm"></button>`; x0 += x.p; return h; }).join('')}${bon() ? `<span class="moc" style="left:${Math.min(n / mx, 1) * 100}%" title="${vn(u.tiet)} tiết đáng ${vn(Math.round(n * 100) / 100)} điểm"></span>` : ''}</div>
<div class="so-diem${diemCu.has(u.id) && diemCu.get(u.id) !== p ? ' doi' : ''}">${vn(p)}</div><div class="o-nut"><button class="mo-nut" data-mo="${u.id}" aria-expanded="${mo}" aria-label="${mo ? 'Đóng' : 'Xem'} yêu cầu cần đạt và câu hỏi, ${E(u.ten)}">${mui}</button><button class="mo-nut xoa" data-lam="bo,${u.id}" title="${bon() ? 'Xóa bài này' : 'Xóa phần này'}" aria-label="Xóa ${E(u.ten || 'bài chưa đặt tên')}"${mot ? ' disabled' : ''}>${nutXoa}</button></div></div>${mo ? chiTiet(u, i, q, ma) : ''}</div>`; }).join('');
  if (!CSS.supports('field-sizing', 'content')) document.querySelectorAll('#bai textarea').forEach(coGian);
}
/* Tiếng Anh: chọn các Unit được thi, nội dung từng phần tự viết theo. */
const chonUnit = () => `<div class="unit" role="group" aria-label="Unit được thi"><span>Thi các Unit</span>${ANH_UNIT[S.lop].map((u, i) => `<button data-unit="${i + 1}" aria-pressed="${S.unit.includes(i + 1)}" title="${E(u[0])}">${i + 1}<small>${E(u[0])}</small></button>`).join('')}</div>`;
const coGian = t => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; };
function chiTiet(u, i, q, ma) {
  const dc = doiChieu(S, u), x = cau(dangSua), n = donVi(S).length, nguon = THU_VIEN[khoaMon(S.mon, S.lop)]?.nguon;
  return `<div class="chi-tiet"><div class="ba">${MUC3.map((t, k) => {
    const a = q.filter(x => cot3(x.m) === k), g = dc.cot[k], co = dc.r?.[4 + k];
    return `<div class="o"><h3 class="m${k + 1}">${t}</h3><textarea rows="2" data-yc="${u.id},${k}" class="${a.length && !u.yc[k].trim() ? 'thieu' : ''}" placeholder="Yêu cầu cần đạt, mỗi dòng một ý" aria-label="Yêu cầu cần đạt mức ${t}">${E(u.yc[k])}</textarea>
<p class="goc ${g}">${g === 'dung' ? nguon ? `Lấy từ ${nguon}, cần đối chiếu` : 'Đúng nguyên văn chương trình' : co && u.yc[k] !== co ? `${g ? 'Khác chương trình. ' : ''}<button data-goc="${u.id},${k}">${g ? 'Lấy lại nguyên văn' : 'Điền từ chương trình'}</button>` : g ? 'Chưa đối chiếu được với chương trình' : bon() && dc.r && !co ? 'Chương trình không có yêu cầu riêng ở mức này' : ''}</p>
<div class="cau-ds">${a.map(x => `<span class="cau-o"><button class="cau m${x.m}${x.id === dangSua ? ' chon' : ''}${x.ghim ? ' ghim' : ''}" data-cau="${x.id}" title="${docMa(ma.get(x.id))}" aria-label="Sửa ${docMa(ma.get(x.id))}, ${TEN_DANG[x.d]}, ${TEN_MUC4[x.m]}${x.ghim ? ', đã ghim' : ''}">${ma.get(x.id)}<small>${E(S.nl[x.nl].ma)}</small></button><button class="xoa-cau m${x.m}" data-xoa-cau="${x.id}" title="Xóa câu này${x.d === 'II' && bon() ? ', cả bốn ý' : ''}" aria-label="Xóa ${docMa(ma.get(x.id))}">${nutXoa}</button></span>`).join('')}</div></div>`; }).join('')}</div>
${x && x.dv === u.id ? `<div class="sua" id="sua"><strong>${docMa(ma.get(x.id))}</strong><div class="muc" role="group" aria-label="Mức độ">${[1, 2, 3, 4].map(m => `<button class="m${m}" data-s="m" data-v="${m}" aria-pressed="${x.m === m}">${TEN_MUC4[m]}</button>`).join('')}</div>
<label>Năng lực <select data-s="nl">${S.nl.map((n, i) => `<option value="${i}"${i === x.nl ? ' selected' : ''}>${E(n.ten)}</option>`).join('')}</select></label>${bon() ? '' : `<label>Dạng <select data-s="d">${DANG.map(d => `<option value="${d}"${d === x.d ? ' selected' : ''}>${TEN_DANG[d]}</option>`).join('')}</select></label><label>Điểm <input data-s="p" inputmode="decimal" value="${vn(x.p)}"></label>`}${n > 1 && bon() ? `<label>Bài <select data-s="dv">${donVi(S).map((v, i) => `<option value="${v.id}"${v.id === x.dv ? ' selected' : ''}>${E(v.ten || `Bài ${i + 1}`)}</option>`).join('')}</select></label>
<button class="phu" data-s="ghim" title="Câu đã ghim đứng yên khi bấm Cân lại giúp tôi">${x.ghim ? 'Bỏ ghim' : 'Ghim lại'}</button>` : ''}<button class="phu" data-s="xoa" title="Phím Delete">Xóa câu</button></div>` : `${q.length ? `<p class="goc" style="margin:0">Bấm vào mã câu để đổi mức độ, năng lực${bon() ? ', chuyển sang bài khác' : ', dạng câu, điểm'}. Xóa câu: bấm ✕ cạnh mã câu, hoặc chọn câu rồi nhấn phím Delete.</p>` : ''}`}
<div class="duoi"><select class="nut" data-them="${u.id}" aria-label="Thêm câu"><option value="">Thêm câu</option>${DANG.map(d => `<option value="${d}">${TEN_DANG[d]}</option>`).join('')}</select><i></i>${i ? `<button class="nho" data-lam="len,${u.id}">Chuyển lên</button>` : ''}${n > 1 ? `<button class="nho" data-lam="bo,${u.id}">Xóa ${bon() ? 'bài' : 'phần'} này</button>` : ''}</div></div>`;
}
const soCau = d => d === 'II' && bon() ? new Set(S.q.filter(x => x.d === d).map(x => x.g)).size : bon() ? S.q.filter(x => x.d === d).length : new Set(S.q.filter(x => x.d === d).map(x => x.g || x.id)).size;
function veCauTruc() {
  const t3 = tiLe(S), cao = cong(S.q.filter(x => x.m === 4), x => x.p), tong = cong(t3), dg = DANG.filter(d => soCau(d));
  $('tomTat').innerHTML = `<div class="ti-le">${t3.map((p, i) => p ? `<div class="m${i + 1}" style="flex:${p} 0 0">${MUC3[i]} ${vn(p)}</div>` : '').join('')}</div>
<p class="tom">${dg.map(d => `<b>${soCau(d)}</b> câu ${TEN_DANG[d].toLowerCase().replace('đúng – sai', 'Đúng – Sai')} (${vn(cong(S.q.filter(x => x.d === d), x => x.p))} điểm)`).join(', ')}. ${cao ? `Vận dụng cao chiếm ${vn(cao)} điểm. ` : ''}Tổng <b>${vn(tong)}</b> điểm.</p>`;
  $('suaCT').hidden = $('chonCT').hidden = !bon(); if ($('cauTruc').hidden || !bon()) { $('cauTruc').hidden = true; $('suaCT').setAttribute('aria-expanded', false); $('suaCT').textContent = 'Đổi số câu'; return; }
  const dem = demCau(S), oDem = (n, a, b, nhan, cam) => `<span class="dem${n ? '' : ' rong'}"><button data-l="${a}" aria-label="Bớt ${nhan}"${n ? '' : ' disabled'}>−</button><b>${n}</b><button data-l="${b}" aria-label="Thêm ${nhan}"${cam ? ' disabled' : ''}>+</button></span>`;
  $('cauTruc').innerHTML = `<table id="bangDiem"><thead><tr><th scope="col">Dạng câu</th>${[1, 2, 3, 4].map(m => `<th scope="col" class="m m${m}">${TEN_MUC4[m]}</th>`).join('')}<th scope="col">Điểm mỗi câu</th><th scope="col">Số câu</th></tr></thead><tbody>${DANG.map(d => {
    const khac = S.q.some(x => x.d === d && x.p !== S.diem[d]), ds = d === 'II', g = soCau(d);
    return `<tr><th scope="row">${TEN_DANG[d]}${ds ? ' (đếm ý)' : ''}</th>${[1, 2, 3, 4].map(m => `<td>${oDem(dem[d][m - 1], `n,${d},${m},-1`, `n,${d},${m},1`, `${TEN_DANG[d]}, ${TEN_MUC4[m]}`, ds && !g)}</td>`).join('')}<td class="rong2" data-ten="Điểm mỗi câu"><input class="o-so" data-p="${d}" inputmode="decimal" value="${khac ? '' : vn(S.diem[d] * (ds ? 4 : 1))}" placeholder="khác" aria-label="Điểm mỗi câu ${TEN_DANG[d]}"></td><td class="rong2" data-ten="Số câu">${ds ? oDem(g, 'g,-1', 'g,1', 'câu Đúng – Sai') : `<b>${g}</b>`}</td></tr>`; }).join('')}</tbody></table>
<div class="nl">${S.nl.map((n, i) => `<span>${E(n.ten)}: <b>${vn(cong(S.q.filter(x => x.nl === i), x => x.p))} điểm</b></span>`).join('')}</div>`;
}
function veThem() {
  $('dan').hidden = !bon(); if (S.phut) { $('themBai').hidden = false; $('themBai').innerHTML = '<option value="">Thêm phần</option>' + ANH_KN.map((k, i) => { const r = Object.entries(ANH_PHAN).filter(([m, p]) => p.kn === i && !donVi(S).some(u => u.mau === m)); return r.length ? `<optgroup label="${k}">${r.map(([m, p]) => `<option value="${m}">${p.ten}</option>`).join('')}</optgroup>` : ''; }).join('') + '<option value="moi">Tự gõ phần khác</option>'; return; }
  const co = new Set(donVi(S).map(v => v.ten)), ds = danhMuc(S.mon, S.lop), nh = [...new Set(ds.map(r => r[0]))];
  $('themBai').innerHTML = `<option value="">${bon() ? 'Thêm bài' : 'Đổi loại văn bản, thêm phần'}</option>` + nh.map(c => { const r = ds.map((x, i) => [x, i]).filter(([x]) => x[0] === c && !co.has(x[1])); return r.length ? `<optgroup label="${E(c)}">${r.map(([x, i]) => `<option value="${i}">${E(x[1])}</option>`).join('')}</optgroup>` : ''; }).join('') + '<option value="moi">Tự gõ tên bài khác</option>';
  $('themBai').hidden = !bon() && !ds.some(r => !co.has(r[1]));
}

/* ---------- bản chính thức ---------- */
const chuSan = Promise.all(['', 'bold ', 'italic ', 'italic bold '].map(k => document.fonts.load(k + '20px HoSo', 'Aấ')).concat(document.fonts.load('20px HoSoKH', '⊂')));
const dung = async () => { await chuSan; return danTrang(dungHoSo(sangSkill(S))); };
function henGiay() { clearTimeout(henGiay.t); henGiay.t = setTimeout(veGiay, 160); }
/* Mã câu in trong ma trận: I.5, II.1a, TL2, I.1-4. Trả về danh sách mã. */
const maTrong = s => { const k = /^((?:[IVX]+\.|TL))(\d+)([a-h]?)(?:-(\d+))?$/.exec(s.trim()); return !k ? null : k[4] ? Array.from({ length: k[4] - k[2] + 1 }, (_, i) => k[1] + (+k[2] + i)) : [k[1] + k[2] + k[3]]; };
async function veGiay() {
  const g = $('giay'), t = await dung(), y = g.scrollTop;
  g.innerHTML = t.map((p, i) => `<figure aria-label="Trang ${i + 1} trên ${t.length}">${trangSVG(p)}</figure>`).join('');
  g.querySelectorAll('text').forEach(e => { const m = maTrong(e.textContent); if (m) { e.classList.add('ma'); e.dataset.ma = m.join(' '); } });
  const sh = laSinh(S.mon), nut = $('the').children; nut[0].dataset.tim = sh ? 'Bảng ma trận:' : '1. MA TRẬN ĐỀ'; nut[1].dataset.tim = sh ? 'Bảng đặc tả:' : '2. BẢN ĐẶC TẢ';
  $('theDang').hidden = !S.phut; g.scrollTop = y; if (!veGiay.da && g.clientHeight) { veGiay.da = 1; $('the').firstElementChild.click(); } toCau(false); theDung();
}
/* Tô câu đang chọn ở cả ma trận, bản đặc tả và bảng theo dạng câu. */
function toCau(cuon) {
  const g = $('giay'); g.querySelectorAll('.to').forEach(x => x.remove()); if (!dangSua) return;
  const ds = [...g.querySelectorAll(`text[data-ma~="${danhMa(S).get(dangSua)}"]`)];
  ds.forEach(e => { let b; try { b = e.getBBox(); } catch { return; } const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('class', 'to'); for (const [k, v] of [['x', b.x - 1.5], ['y', b.y - .5], ['width', b.width + 3], ['height', b.height + 1]]) r.setAttribute(k, v); e.before(r); });
  if (cuon && ds.length) { const v = g.getBoundingClientRect(), thay = ds.some(e => { const r = e.getBoundingClientRect(); return r.top > v.top && r.bottom < v.bottom; }); if (!thay) g.scrollTop += ds[0].getBoundingClientRect().top - v.top - v.height / 3; }
}
const trangCua = s => [...$('giay').children].find(f => f.textContent.replace(/\s+/g, '').includes(s.replace(/\s+/g, '')));
function theDung() { if (Date.now() < (theDung.giu || 0)) return; const v = $('giay').getBoundingClientRect().top; let c = null; for (const b of $('the').querySelectorAll('[data-tim]')) { const f = trangCua(b.dataset.tim); if (f && f.getBoundingClientRect().top - v < 120) c = b; } $('the').querySelectorAll('[data-tim]').forEach(b => b.setAttribute('aria-pressed', b === c)); }
$('giay').addEventListener('scroll', () => { clearTimeout(theDung.t); theDung.t = setTimeout(theDung, 60); });
$('the').addEventListener('click', e => { const b = e.target.closest('[data-tim]'); if (!b) return; const f = trangCua(b.dataset.tim), g = $('giay'); if (!f) return; theDung.giu = Date.now() + 400; $('the').querySelectorAll('[data-tim]').forEach(x => x.setAttribute('aria-pressed', x === b)); if (g.scrollHeight > g.clientHeight + 5) g.scrollTop += f.getBoundingClientRect().top - g.getBoundingClientRect().top - 12; else f.scrollIntoView(); });
$('giay').addEventListener('click', e => { const t = e.target.closest('text.ma'); if (!t) return; if (!$('thuNho').hidden) xemLon(false); xem('dung'); const ma = danhMa(S), ds = t.dataset.ma.split(' ').map(m => S.q.find(x => ma.get(x.id) === m)?.id).filter(Boolean); chonCau(ds[(ds.indexOf(dangSua) + 1) % ds.length], true); });
function xemLon(bat) { $('giay').classList.toggle('lon', bat); $('thuNho').hidden = !bat; document.body.style.overflow = bat ? 'hidden' : ''; (bat ? $('thuNho') : $('lon')).focus(); }
$('lon').onclick = () => xemLon(true); $('thuNho').onclick = () => xemLon(false);

/* ---------- dòng cân ---------- */
function moBai(id, tieuDiem) { dangMo = id; dangSua = null; veBai(); toCau(); const k = document.querySelector(`[data-khoi="${id}"]`); k?.scrollIntoView({ block: 'nearest' }); if (tieuDiem) k?.querySelector(tieuDiem)?.focus({ preventScroll: true }); }
$('can').addEventListener('click', e => {
  if (e.target.closest('[data-lui]')) return buoc(lui, toi);
  const b = e.target.closest('[data-sua-loi]'); if (!b) return; const v = viecSua[+b.dataset.suaLoi]; if (!v) return;
  const [nut, f] = 'hai' in b.dataset ? [v.nut2, v.sua2] : [v.nut, v.sua];
  if (f) doi(() => { f(); return `Đã ${nut.charAt(0).toLowerCase() + nut.slice(1)}.`; }); else moBai(v.dv, bai(v.dv)?.ten.trim() ? 'textarea.thieu' : '.ten');
});

/* ---------- bài dạy ---------- */
function chonCau(id, cuon) { const x = cau(id); if (!x) return; dangSua = dangSua === id && !cuon ? null : id; dangMo = x.dv; veBai(); toCau(true); $('sua')?.scrollIntoView({ block: 'nearest' }); if (cuon) document.querySelector(`[data-khoi="${x.dv}"]`)?.scrollIntoView({ block: 'nearest' }); }
$('bai').addEventListener('click', e => {
  const t = e.target, c = t.closest('[data-cau]'), n = t.closest('[data-nac]'), m = t.closest('[data-mo]'), s = t.closest('button[data-s]'), g = t.closest('[data-goc]'), l = t.closest('[data-lam]'), xc = t.closest('[data-xoa-cau]');
  if (xc) return xoaCau(xc.dataset.xoaCau);
  if (c) { chonCau(c.dataset.cau); document.querySelector(`.chi-tiet [data-cau="${c.dataset.cau}"]`)?.focus({ preventScroll: true }); return; }
  if (n) { const [id, k] = n.dataset.nac.split(','); doi(() => { const u = bai(id); u.tiet = Math.max(0, tron(u.tiet + +k)); delete u.chac; }); const nut = document.querySelector(`[data-nac="${id},${k}"]`); (nut?.disabled ? document.querySelector(`[data-tiet="${id}"]`) : nut)?.focus({ preventScroll: true }); return; }
  if (m) { if (dangMo === m.dataset.mo) { dangMo = dangSua = null; veBai(); toCau(); } else moBai(m.dataset.mo); document.querySelector(`[data-mo="${m.dataset.mo}"]`)?.focus({ preventScroll: true }); return; }
  if (s) return suaCau(s.dataset.s, s.dataset.v);
  if (g) { const [id, k] = g.dataset.goc.split(','); return doi(() => { const u = bai(id); u.yc[+k] = doiChieu(S, u).r[4 + +k]; }); }
  const un = t.closest('[data-unit]'); if (un) { const n = +un.dataset.unit, co = S.unit.includes(n), ds = co ? S.unit.filter(x => x !== n) : [...S.unit, n].sort((a, b) => a - b); if (!ds.length) return bao('Đề cần ít nhất một Unit.'); doi(() => { doiUnit(S, ds); return `${co ? 'Đã bỏ' : 'Đã thêm'} Unit ${n}. Nội dung các phần đã viết lại, chỗ bạn tự sửa vẫn giữ nguyên.`; }); document.querySelector(`[data-unit="${n}"]`)?.focus({ preventScroll: true }); return; }
  if (l) { const [k, id] = l.dataset.lam.split(','); doi(() => {
    if (k === 'bo') { const p = bai(id).ten, c = new Set(S.q.filter(x => x.dv === id).map(x => x.g || x.id)).size; boBai(S, id); return `Đã xóa ${gonTen(p || 'bài chưa đặt tên')}${c ? ` cùng ${c} câu` : ''}.`; }
    const c = S.cd.findIndex(c => c.dv.some(u => u.id === id)), i = S.cd[c].dv.findIndex(u => u.id === id); if (i) S.cd[c].dv.splice(i - 1, 0, S.cd[c].dv.splice(i, 1)[0]); else S.cd.splice(c - 1, 0, S.cd.splice(c, 1)[0]);
  }); }
});
/* Xóa một câu; câu Đúng – Sai xóa cả bốn ý. Xong thì đưa tiêu điểm sang câu kế bên để xóa tiếp hoặc hoàn tác. */
function xoaCau(id) {
  const x = cau(id); if (!x) return; const cung = new Set(S.q.filter(y => y === x || x.g && y.g === x.g).map(y => y.id)), ds = [...document.querySelectorAll('.chi-tiet .cau')].map(b => b.dataset.cau), i = ds.indexOf(id);
  const ke = ds.slice(i + 1).find(k => !cung.has(k)) || ds.slice(0, Math.max(i, 0)).reverse().find(k => !cung.has(k)), t = `Đã xóa ${docMa(danhMa(S).get(id)).replace(/, ý [a-h]$/, '')}${x.d === 'II' && bon() ? ', cả bốn ý' : ''}.`;
  if (cung.has(dangSua)) dangSua = null; dangMo = x.dv; doi(() => { S.q = S.q.filter(y => !cung.has(y.id)); return t; }); bao(`${t} Nhấn Ctrl + Z để lấy lại.`);
  (document.querySelector(ke ? `.chi-tiet .cau[data-cau="${ke}"]` : `[data-them="${x.dv}"]`))?.focus({ preventScroll: true });
}
function suaCau(k, v) {
  const x = cau(dangSua); if (!x) return; if (k === 'xoa') return xoaCau(x.id);
  doi(() => {
    if (k === 'nl') { x.nl = +v; if (S.ct === 'sinh45') x.ghim = 1; }
    if (k === 'ghim') { const g = x.g ? S.q.filter(y => y.g === x.g) : [x], b = !x.ghim; g.forEach(y => { if (b) y.ghim = 1; else delete y.ghim; }); }
    if (k === 'm') { x.m = +v; if (bon()) { x.nl = nlGoiY(S, x.m, 0, x.dv); x.ghim = 1; } }
    if (k === 'd') x.d = v; if (k === 'p') { const p = doc(v); if (p > 0 && p <= 10) x.p = p; }
    if (k === 'dv') { (x.g ? S.q.filter(y => y.g === x.g) : [x]).forEach(y => { y.dv = v; y.ghim = 1; }); dangMo = v; return `Đã chuyển ${x.d === 'II' ? 'cả câu Đúng – Sai' : 'câu'} sang ${bai(v).ten || 'bài đã chọn'}.`; }
  });
  const o = [...document.querySelectorAll(`#sua [data-s="${k}"]`)]; (o.find(b => b.dataset.v === v) || o[0])?.focus({ preventScroll: true });
}
let truocGo = null;
$('bai').addEventListener('focusin', e => { if (e.target.matches('textarea,input')) truocGo = chup(); if (e.target.matches('[data-tiet]')) e.target.select(); });
$('bai').addEventListener('input', e => { const t = e.target, d = t.dataset; if (d.ten) bai(d.ten).ten = t.value.replace(/\n/g, ' '); else if (d.yc) { const [id, k] = d.yc.split(','); bai(id).yc[+k] = t.value; } else return; if (!CSS.supports('field-sizing', 'content')) coGian(t); henGiay(); luuMay(); });
$('bai').addEventListener('change', e => {
  const t = e.target, d = t.dataset; if (d.s) return suaCau(d.s, t.value);
  if (d.them) { if (!t.value) return; const u = bai(d.them), k = t.value; let y; doi(() => { if (bon() && k === 'II') { themNhomDS(S, u.id); y = S.q.at(-1); } else { const cu = S.q.filter(x => x.dv === u.id && x.d === k).at(-1), m = cu?.m || (bon() ? mucThieu(S, k) : k === 'TL' ? 3 : 2), nl = bon() ? undefined : S.q.find(x => x.dv === u.id)?.nl ?? u.nl?.[0] ?? S.q.at(-1)?.nl ?? 0; y = themCau(S, k, u.id, nl ?? nlGoiY(S, m, 0, u.id), m, cu?.p ?? (S.phut ? ANH_KHUNG[S.khungA].p : undefined)); } return `Đã thêm một câu ${TEN_DANG[k]} vào ${gonTen(u.ten || 'bài này')}.`; }); if (dangSua !== y.id) chonCau(y.id); return; }
  let noi = '';
  if (d.tiet) { const v = S.phut ? Math.round(doc(t.value)) : doc(t.value); if (v >= 0 && v <= 999) { const u = bai(d.tiet); if (u.tiet !== v) delete u.chac; u.tiet = v; } }
  if (d.ten) { const u = bai(d.ten), r = u.yc.some(y => y.trim()) ? null : timBai(u.ten, danhMuc(S.mon, S.lop)); if (r) { u.yc = r.slice(4, 7); if (r[7]) u.nl = [...r[7]]; noi = `Đã điền yêu cầu cần đạt của bài ${r[1]} từ chương trình.`; } }
  const sau = chup(), truoc = truocGo; if (!truoc || truoc === sau && !d.tiet) return;
  /* vẽ lại sau khi tiêu điểm đã sang chỗ mới, để không nuốt cú bấm */
  setTimeout(() => {
    const a = document.activeElement, k = a?.closest?.('#bai') && Object.entries(a.dataset)[0], gan = [a?.selectionStart, a?.selectionEnd];
    S = JSON.parse(truoc); const moi = JSON.parse(sau); doi(() => { S = moi; return noi || undefined; }); truocGo = chup();
    if (k) { const b = document.querySelector(`#bai [data-${k[0]}="${k[1]}"]`); b?.focus({ preventScroll: true }); try { if (b.matches('textarea')) b.setSelectionRange(...gan); } catch {} }
  }, 170);
});
$('bai').addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.matches('.ten,[data-tiet]')) { e.preventDefault(); const o = [...document.querySelectorAll('[data-tiet]')], i = o.indexOf(e.target); if (i >= 0 && o[i + 1]) o[i + 1].focus(); else e.target.blur(); }
  if (e.target.matches('[data-tiet]') && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); const id = e.target.dataset.tiet; doi(() => { const u = bai(id); const v = doc(e.target.value); u.tiet = Math.max(0, (v >= 0 ? v : u.tiet) + (e.key === 'ArrowUp' ? 1 : -1)); delete u.chac; }); document.querySelector(`[data-tiet="${id}"]`).focus(); }
});
$('themBai').onchange = e => {
  const v = e.target.value; let u; if (!v) return;
  doi(() => {
    if (v === 'moi') { u = taoDV('', bon() ? 2 : S.phut ? 5 : 1); if (S.phut) { u.nl = [...S.cd.at(-1)?.dv[0].nl || [0, 0, 0]]; } if (!S.cd.length) S.cd.push({ ten: '', dv: [] }); S.cd.at(-1).dv.push(u); return bon() ? 'Đã thêm một bài. Gõ tên bài, công cụ tìm yêu cầu cần đạt giúp bạn.' : 'Đã thêm một phần. Gõ tên, yêu cầu cần đạt rồi bấm Thêm câu.'; }
    if (S.phut) { u = themPhan(S, v, 5); return `Đã thêm phần ${ANH_PHAN[v].ten} cùng câu hỏi gợi ý.`; }
    const r = danhMuc(S.mon, S.lop)[+v], c = !bon() && S.cd.find(c => c.ten === r[0]);
    if (c) { u = c.dv[0]; u.ten = r[1]; u.yc = r.slice(4, 7); return `Đã đổi phần ${r[0]} sang ${r[1]}.`; }
    u = themBai(S, r); return `Đã thêm ${r[1]}, chưa có câu nào. Chuyển câu từ bài khác sang, hoặc thêm câu ở Cấu trúc đề.`;
  });
  moBai(u.id, v === 'moi' ? '.ten' : null);
};

/* ---------- cấu trúc đề ---------- */
$('suaCT').onclick = () => { const mo = $('cauTruc').hidden; $('cauTruc').hidden = !mo; $('suaCT').setAttribute('aria-expanded', mo); $('suaCT').textContent = mo ? 'Xong' : 'Đổi số câu'; veCauTruc(); };
$('cauTruc').addEventListener('click', e => {
  const b = e.target.closest('[data-l]'); if (!b) return; const [k, d, m0, h] = b.dataset.l.split(',');
  doi(() => {
    S.ct = ''; const m = +m0;
    if (k === 'g') { if (+d > 0) themNhomDS(S, chonDV(S, [1, 2, 3], 1).id); else { const g = S.q.filter(x => x.d === 'II').at(-1)?.g; S.q = S.q.filter(x => !g || x.g !== g); } return; }
    if (d === 'II') { const y = S.q.filter(x => x.d === 'II'), x = +h > 0 ? y.filter(x => x.m !== m).sort((p, q) => Math.abs(p.m - m) - Math.abs(q.m - m))[0] : y.filter(x => x.m === m).at(-1); if (x) x.m = +h > 0 ? m : m === 1 ? 2 : m - 1; return; }
    if (+h > 0) { const u = chonDV(S, m, S.diem[d]); themCau(S, d, u.id, nlGoiY(S, m, S.q.filter(x => x.m === m).length, u.id), m); } else S.q.splice(S.q.findLastIndex(x => x.d === d && x.m === m), 1);
  });
  document.querySelector(`[data-l="${b.dataset.l}"]`)?.focus({ preventScroll: true });
});
$('cauTruc').addEventListener('change', e => {
  const d = e.target.dataset.p, v = doc(e.target.value);
  doi(() => { if (d && v > 0 && v <= 10) { const x = d === 'II' ? tron(v / 4) : v; S.diem[d] = x; S.q.filter(y => y.d === d).forEach(y => { y.p = x; }); S.ct = ''; } });
});

/* ---------- câu chọn đề ---------- */
const giongMau = () => { const ds = danhMuc(S.mon, S.lop); return donVi(S).every(u => ds.some(r => r[1] === u.ten && r[2] === u.tiet)); };
function moMon(mon, lop) {
  if (!MON_LOP[lop].includes(mon)) mon = 'Toán';
  const n = deMoi(mon, lop, S.ky, S.ct === 'tu' && S.tuy ? khungTuDat(S.tuy) : null); dangMo = dangSua = null; diemCu = new Map(); doi(() => { S = n; return ''; });
}
function deMoi(mon, lop, ky, khung) { const n = lapDe(mon, lop, ky, khung), cu = deTrang(S.mon, S.lop), rieng = S.khoa !== cu.khoa; return Object.assign(n, { nam: S.nam, ...(S.truong !== cu.truong ? { truong: S.truong } : {}), ...(rieng ? { khoa: S.khoa } : {}) }); }

/* ---------- lập đề: chọn khung quen thuộc hoặc tự đặt số câu ---------- */
const keKhung = n => DANG.filter(d => n[d]).map(d => `${n[d]} ${TEN_DANG[d].replace(/^[NTL]/, c => c.toLowerCase())}`).join(', ');
function chonKhung(dau) {
  let khungA = S.khungA || khungKi(S.ky), chamA = !!S.phut && S.khungA !== khungKi(S.ky);
  const h = $('hop'), n = S.tuy ? { ...S.tuy.n } : bon() && S.q.length ? soCauKH(demCau(S)) : { I: 12, II: 2, III: 4, TL: 3 }; let khung = S.ct || (bon() ? 'tu' : 'mon45'), mt = [...(bon() ? S.mt : [40, 30, 30])], chamTay = !dau;
  const moc = { mon: S.mon, lop: S.lop, ky: S.ky }; let c = { ...moc };
  const luaChon = (k, ten, mo) => `<label class="khung"><input type="radio" name="khung" value="${k}"${k === khung ? ' checked' : ''}><span><b>${ten}</b>${mo}</span></label>`;
  h.innerHTML = `<form method="dialog" class="lap"><h2>${dau ? 'Bạn muốn lập đề nào?' : 'Chọn cấu trúc đề'}</h2>
<div class="chon4"><label>Môn<select name="mon"></select></label><label>Lớp<select name="lop">${chonO(['6', '10'], c.lop)}</select></label><label>Kì kiểm tra<select name="ky">${chonO([...new Set([...KI, c.ky])], c.ky)}</select></label><label>Số phút<input name="tg" inputmode="numeric" value="${E(S.tg)}"></label></div>
<div id="phanKhung"><h3>Cấu trúc câu hỏi</h3><div class="khung-ds" role="radiogroup" aria-label="Cấu trúc câu hỏi">${Object.entries(CAU_TRUC).map(([k, t]) => luaChon(k, t.ten, keKhung(soCauKH(t)))).join('')}${luaChon('tu', 'Tự đặt số câu', 'Nhập số câu từng dạng, công cụ chia đều 10 điểm')}</div>
<div id="tuDat"><div class="dat4">${DANG.map(d => `<div><span id="n${d}">${TEN_DANG[d]}</span><span class="dem"><button type="button" data-b="${d},-1" aria-label="Bớt câu ${TEN_DANG[d]}">−</button><input data-n="${d}" inputmode="numeric" aria-labelledby="n${d}"><button type="button" data-b="${d},1" aria-label="Thêm câu ${TEN_DANG[d]}">+</button></span><small data-diem="${d}"></small></div>`).join('')}</div>
<div class="mt3">${MUC3.map((t, i) => `<label>${t}<span><input data-mt="${i}" inputmode="decimal">%</span></label>`).join('')}</div></div>
<p id="ketKhung" role="status"></p></div>
<div id="phanAnh"><h3>Khung đề Tiếng Anh</h3><div class="khung-ds" role="radiogroup" aria-label="Khung đề Tiếng Anh">${Object.entries(ANH_KHUNG).map(([k, t]) => `<label class="khung"><input type="radio" name="khungA" value="${k}"><span><b>${t.ten}</b>${t.mo}</span></label>`).join('')}</div></div>
<p id="keBai"></p>
<div class="chan"><button class="nut" value="huy" formnovalidate>${dau ? 'Xem đề mẫu trước' : 'Hủy'}</button><button class="nut chinh" value="ok" id="okKhung">Gợi ý ma trận</button></div></form>`;
  const f = h.querySelector('form'), anh = () => laAnh(c.mon, c.lop), kq = () => anh() ? khungA : khung === 'tu' ? khungTuDat({ n, mt }) : khung;
  const veLai = goc => {
    f.elements.mon.innerHTML = chonMon(c.lop, c.mon); const b = kieuMon(c.mon) === 'bon', tu = khung === 'tu'; $('phanKhung').hidden = !b; $('phanAnh').hidden = !anh(); f.querySelectorAll('[name=khungA]').forEach(r => { r.checked = r.value === khungA; }); $('tuDat').hidden = !tu;
    f.querySelectorAll('[name=khung]').forEach(r => { r.checked = r.value === khung; r.closest('label').hidden = !!CAU_TRUC[r.value]?.mon && CAU_TRUC[r.value].mon !== c.mon; });
    if (goc !== 'n') f.querySelectorAll('[data-n]').forEach(i => { i.value = n[i.dataset.n]; }); if (goc !== 'mt') f.querySelectorAll('[data-mt]').forEach(i => { i.value = vn(mt[+i.dataset.mt]); });
    let ok = true, noi = '';
    if (b && tu) {
      const r = chiaDiem(n), g = !r || r.gia > 6 || r.tl ? soCauGan(n) : null, tm = cong(mt); ok = !!r && tm === 100;
      DANG.forEach(d => { const o = f.querySelector(`[data-diem=${d}]`), p = r && r.p[d] * (d === 'II' ? 4 : 1); o.textContent = !n[d] ? '' : !r ? 'chưa chia được' : d === 'TL' && r.tl ? `${vn(r.tl[0])} đến ${vn(r.tl.at(-1))} điểm mỗi câu` : `${vn(p)} điểm mỗi câu`; });
      const goi = g ? ` <button type="button" class="nut" data-gan='${JSON.stringify(g.n)}'>Dùng ${g.so} câu ${TEN_DANG[g.d]}</button>` : '';
      noi = !cong(DANG, d => n[d]) ? 'Nhập ít nhất một câu.' : !r ? 'Số câu này không chia đều 10 điểm được.' + goi : (r.tl ? 'Đủ 10 điểm, nhưng các câu tự luận không bằng điểm nhau.' + goi : r.gia > 6 ? 'Đủ 10 điểm, nhưng điểm mỗi câu hơi lẻ.' + goi : `Đủ 10 điểm: ${DANG.filter(d => n[d]).map(d => `${TEN_DANG[d]} ${vn(r.p[d] * (d === 'II' ? 4 : 1) * n[d])}`).join(', ')}.`) + (tm === 100 ? '' : ` Ba mức độ đang cộng thành ${vn(tm)}%, cần 100%.`);
    }
    $('ketKhung').innerHTML = noi; $('ketKhung').className = ok ? '' : 'loi'; $('okKhung').disabled = !ok;
    const giu = b && Object.keys(moc).every(k => moc[k] === c[k]) && !giongMau(), ds = giu ? donVi(S).map(u => [0, 0, u.tiet]) : baiTheoKy(c.mon, c.lop, c.ky);
    $('keBai').textContent = anh() ? `Phạm vi gợi ý: ${chuUnit(unitKi(c.lop, c.ky))}. Bỏ bớt hoặc thêm Unit sau khi lập đề.` : !b ? `${c.mon} chia điểm theo từng phần của đề, công cụ mở sẵn khung quen dùng.` : ds ? `${giu ? 'Giữ nguyên danh sách bài của bạn' : 'Bài theo sách giáo khoa'}: ${ds.length} bài, ${vn(cong(ds, r => +r[2] || 0))} tiết. Câu hỏi được gợi ý theo số tiết, bạn sửa lại tùy ý.` : '';
  };
  f.addEventListener('change', e => { const t = e.target;
    if (['mon', 'lop', 'ky'].includes(t.name)) { c[t.name] = t.value; if (!MON_LOP[c.lop].includes(c.mon)) c.mon = 'Toán'; const m = THU_VIEN[khoaMon(c.mon, c.lop)] || MAU_MON[khoaMon(c.mon, c.lop)]; if (t.name !== 'ky') { if (m) f.elements.tg.value = m.tg; if (m?.ct && (!chamTay || khung !== 'tu' && (m.ct === 'sinh45' || CAU_TRUC[khung]?.mon))) { khung = m.ct; mt = [...CAU_TRUC[khung].mt]; } } if (!chamA) khungA = khungKi(c.ky); if (anh()) f.elements.tg.value = ANH_KHUNG[khungA].tg; }
    if (t.name === 'khungA') { chamA = true; khungA = t.value; f.elements.tg.value = ANH_KHUNG[khungA].tg; }
    if (t.name === 'khung') { chamTay = true; if (t.value === 'tu' && khung !== 'tu') { Object.assign(n, soCauKH(CAU_TRUC[khung])); mt = [40, 30, 30]; } khung = t.value; }
    veLai(); });
  f.addEventListener('input', e => { const d = e.target.dataset; if (d.n) { n[d.n] = Math.min(100, Math.max(0, parseInt(e.target.value) || 0)); veLai('n'); } if (d.mt) { mt[+d.mt] = Math.max(0, doc(e.target.value) || 0); veLai('mt'); } });
  f.addEventListener('click', e => { const b = e.target.closest('[data-b]'), g = e.target.closest('[data-gan]'); if (b) { const [d, k] = b.dataset.b.split(','); n[d] = Math.min(100, Math.max(0, n[d] + +k)); veLai(); } if (g) { Object.assign(n, JSON.parse(g.dataset.gan)); veLai(); } });
  f.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); if (!$('okKhung').disabled) $('okKhung').click(); } });
  h.onclose = () => {
    if (h.returnValue !== 'ok') return; const k = kq(), tg = parseInt(f.elements.tg.value), giu = kieuMon(c.mon) === 'bon' && Object.keys(moc).every(x => moc[x] === c[x]) && !giongMau(); dangMo = dangSua = null; diemCu = new Map();
    doi(() => { if (giu) { if (bon()) xepCau1(S, k); } else S = deMoi(c.mon, c.lop, c.ky, k); if (tg > 0) S.tg = tg; return 'Đã gợi ý xong. Sửa lại tùy ý, chỗ nào thừa thiếu sẽ hiện ở đây.'; });
  };
  veLai(); h.returnValue = ''; h.showModal(); if (dau) f.elements.mon.focus();
}
$('chonCT').onclick = () => chonKhung(false);
$('cauDe').addEventListener('click', e => { const b = e.target.closest('[data-lop]'); if (b && b.dataset.lop !== S.lop) { moMon(S.mon, b.dataset.lop); document.querySelector(`[data-lop="${b.dataset.lop}"]`).focus(); } });
$('cauDe').addEventListener('change', e => {
  const k = e.target.dataset.de, v = e.target.value; if (k === 'mon') moMon(v, S.lop);
  else if (k === 'tg') doi(() => { if (parseInt(v) > 0) S.tg = parseInt(v); });
  else { const mau = giongMau(), nguyen = S.phut && nguyenAnh(S); doi(() => { S.ky = v; if (S.phut) { const u = unitKi(S.lop, v); if (nguyen) { S.unit = u; khungAnhLai(S, khungKi(v)); } else doiUnit(S, u); return `Đã đổi phạm vi sang ${chuUnit(u)}${nguyen ? `, khung ${ANH_KHUNG[S.khungA].ten.toLowerCase()}` : ''}.`; } const ds = baiTheoKy(S.mon, S.lop, v); if (!bon()) return ''; if (ds && mau) { thayBai(S, ds); return `Đã lấy các bài của ${v.toLowerCase().replace(/ i+$/, x => x.toUpperCase())} và xếp lại câu.`; } return ds ? 'Bạn đã sửa danh sách bài nên công cụ giữ nguyên. Thêm hoặc bỏ bài cho đúng kì này.' : `Chưa có danh mục bài cho kì này. Bấm Dán từ kế hoạch để thay bài.`; }); }
  document.querySelector(`[data-de="${k}"]`)?.focus();
});
$('lui').onclick = () => buoc(lui, toi); $('toi').onclick = () => buoc(toi, lui);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('menu').open) { $('menu').open = false; $('menu').firstElementChild.focus(); } else if (!$('thuNho').hidden) xemLon(false); else if (dangSua && !$('hop').open) { dangSua = null; veBai(); toCau(); } }
  if ((e.key === 'Delete' || e.key === 'Backspace') && !$('hop').open && !e.target.matches('input,textarea,select')) { const id = e.target.closest?.('.chi-tiet .cau-o')?.querySelector('.cau').dataset.cau || dangSua; if (id) { e.preventDefault(); if (!e.repeat) xoaCau(id); } }
  if ((e.ctrlKey || e.metaKey) && !e.target.matches('input,textarea') && /^[zy]$/i.test(e.key)) { e.preventDefault(); e.key.toLowerCase() === 'y' || e.shiftKey ? buoc(toi, lui) : buoc(lui, toi); }
});
document.addEventListener('click', e => { if ($('menu').open && !e.target.closest('#menu')) $('menu').open = false; });
function xem(k) { document.body.dataset.xem = k; document.querySelectorAll('.doi-xem button').forEach(b => b.setAttribute('aria-pressed', b.dataset.xem === k)); }
document.querySelector('.doi-xem').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { xem(b.dataset.xem); scrollTo(0, 0); toCau(); } });

/* ---------- chọn bài thi ---------- */
$('chonBai').onclick = () => {
  const h = $('hop'), a = baiChon(S), nh = [...new Set(a.map(x => x.cd))];
  h.innerHTML = `<form method="dialog" class="lap"><h2>Chọn bài thi</h2><p>Bỏ dấu ở bài chưa dạy tới hoặc không đưa vào đề. Câu hỏi được chuyển sang các bài còn lại, số câu và điểm giữ nguyên.</p>
<div class="hai-nut"><button type="button" class="nut" data-het="1">Chọn hết</button><button type="button" class="nut" data-het="">Bỏ hết</button></div>
<div class="ds-chon">${nh.map((c, i) => `<fieldset><legend><label><input type="checkbox" data-nhom="${i}"> ${E(c || 'Bài tự thêm')}</label></legend>${a.map((x, j) => x.cd === c ? `<label><input type="checkbox" data-chon="${j}" data-cua="${i}"${x.thi ? ' checked' : ''}><span>${E(x.ten || 'Bài chưa đặt tên')}</span><small>${vn(x.tiet)} tiết</small></label>` : '').join('')}</fieldset>`).join('')}</div>
<div class="chan"><p id="demChon" role="status"></p><button class="nut" value="huy">Hủy</button><button class="nut chinh" value="ok" id="okChon"></button></div></form>`;
  const o = [...h.querySelectorAll('[data-chon]')], dem = () => {
    const c = o.filter(x => x.checked), t = cong(c, x => +a[+x.dataset.chon].tiet || 0); $('okChon').disabled = !c.length; $('okChon').textContent = c.length ? `Thi ${c.length} bài này` : 'Chọn ít nhất một bài'; $('demChon').textContent = `${vn(t)} tiết`;
    h.querySelectorAll('[data-nhom]').forEach(n => { const k = o.filter(x => x.dataset.cua === n.dataset.nhom), m = k.filter(x => x.checked).length; n.checked = m === k.length; n.indeterminate = m > 0 && m < k.length; });
  };
  h.querySelector('form').onclick = e => { const b = e.target.closest('[data-het]'); if (b) { o.forEach(x => { x.checked = !!b.dataset.het; }); dem(); } };
  h.querySelector('form').onchange = e => { const n = e.target.dataset.nhom; if (n != null) o.filter(x => x.dataset.cua === n).forEach(x => { x.checked = e.target.checked; }); dem(); };
  h.onclose = () => { if (h.returnValue !== 'ok') return; o.forEach(x => { a[+x.dataset.chon].thi = x.checked; }); dangMo = dangSua = null; diemCu = new Map(); doi(() => { apBaiChon(S, a); return `Đề thi ${donVi(S).length} bài. Câu hỏi đã xếp lại theo các bài này.`; }); };
  dem(); h.returnValue = ''; h.showModal();
};

/* ---------- dán danh sách bài ---------- */
$('dan').onclick = () => {
  const h = $('hop'); h.innerHTML = `<form method="dialog"><h2>Dán từ kế hoạch</h2><label class="n6">Chép cột tên bài và cột số tiết trong Excel hoặc Word rồi dán vào đây. Cũng có thể gõ mỗi dòng một bài, số tiết ở cuối.<textarea id="oDan" placeholder="Tính chất chia hết    3&#10;Số nguyên tố    2&#10;Ước chung, bội chung    4"></textarea></label><div class="xem-dan" id="xemDan"></div><div class="chan"><button class="nut" value="huy">Hủy</button><button class="nut chinh" value="ok" id="okDan" disabled>Thay danh sách bài</button></div></form>`;
  let kq = []; const o = h.querySelector('#oDan');
  o.oninput = () => {
    kq = docBang(o.value, danhMuc(S.mon, S.lop)); $('okDan').disabled = !kq.length; $('okDan').textContent = kq.length ? `Dùng ${kq.length} bài này` : 'Thay danh sách bài';
    $('xemDan').innerHTML = kq.length ? `<table>${kq.map(x => `<tr><td>${E(x.ten)}</td><td>${vn(x.tiet)} tiết</td><td class="${x.r ? 'co' : 'khong'}">${x.r ? (phang(tenGon(x.r[1])) === phang(x.ten) ? 'Có yêu cầu cần đạt' : `Lấy yêu cầu cần đạt của bài ${E(x.r[1])}`) : 'Chưa có yêu cầu cần đạt, cần nhập'}</td></tr>`).join('')}</table>` : o.value.trim() ? '<p>Chưa thấy số tiết. Mỗi dòng cần có tên bài và số tiết.</p>' : '';
  };
  h.onclose = () => { if (h.returnValue !== 'ok' || !kq.length) return; dangMo = dangSua = null; diemCu = new Map(); doi(() => { thayBai(S, tuBang(kq)); S.tietDung = cong(donVi(S), u => u.tiet); delete S.cu; return `Đã nhập ${kq.length} bài và gợi ý lại cách xếp câu.`; }); };
  h.returnValue = ''; h.showModal(); o.focus();
};

/* ---------- trình đơn: tiêu đề, lưu, mở, liên kết ---------- */
const VIEC = {
  moi() { chonKhung(true); },
  hoso() {
    const o = (n, t, v, c = '') => `<label class="${c}">${t}<input name="${n}" value="${E(v ?? '')}"></label>`, h = $('hop');
    const dong = n => `<div class="nl-dong"><input name="ma" value="${E(n.ma)}" maxlength="4" aria-label="Mã năng lực"><input name="ten" value="${E(n.ten)}" aria-label="Tên năng lực"><button type="button" class="nut" data-bo>Bỏ</button></div>`;
    h.innerHTML = `<form method="dialog"><h2>Tên trường, tiêu đề, năng lực</h2><div class="luoi">${o('truong', 'Tên trường', S.truong)}${o('khoa', 'Khoa, tổ', S.khoa)}${o('mon', 'Tên môn', S.mon, 'n2')}${o('ky', 'Kì kiểm tra', S.ky, 'n2')}${o('nam', 'Năm học', S.nam, 'n2')}${o('thoidiem', laSinh(S.mon) ? 'Thời điểm kiểm tra (ví dụ: Tuần 17 của năm học)' : 'Thời điểm, ghi trong câu Mục tiêu (để trống: tự viết theo kì kiểm tra)', S.thoidiem, 'n6')}</div>
<div><h2 style="margin-bottom:8px">Năng lực của môn</h2><div id="dsNL">${S.nl.map(dong).join('')}</div><button type="button" class="nut" id="themNL">Thêm năng lực</button></div>
<div class="chan"><button class="nut" value="huy" formnovalidate>Hủy</button><button class="nut chinh" value="ok">Lưu thay đổi</button></div></form>`;
    h.querySelector('#themNL').onclick = () => { h.querySelector('#dsNL').insertAdjacentHTML('beforeend', dong({ ma: '', ten: '' })); h.querySelector('.nl-dong:last-child [name=ma]').focus(); };
    h.querySelector('#dsNL').onclick = e => { if (e.target.closest('[data-bo]') && h.querySelectorAll('.nl-dong').length > 1) e.target.closest('.nl-dong').remove(); };
    h.querySelectorAll('.nl-dong').forEach((d, i) => { d.dataset.cu = i; });
    h.onclose = () => {
      if (h.returnValue !== 'ok') return; const f = h.querySelector('form'), g = n => f.elements[n].value.trim();
      const ds = [...h.querySelectorAll('.nl-dong')].map(d => ({ cu: d.dataset.cu, ma: d.querySelector('[name=ma]').value.trim(), ten: d.querySelector('[name=ten]').value.trim() })).filter(x => x.ten);
      const da = new Set(); ds.forEach((x, i) => { if (!x.ma || da.has(x.ma)) x.ma = 'N' + (i + 1); da.add(x.ma); });
      doi(() => {
        Object.assign(S, { truong: g('truong'), khoa: g('khoa'), mon: g('mon') || S.mon, ky: g('ky') || S.ky, nam: g('nam') || S.nam }); if (g('thoidiem')) S.thoidiem = g('thoidiem'); else delete S.thoidiem;
        if (ds.length) { const sang = i => Math.max(0, ds.findIndex(n => n.cu === String(i))); S.q.forEach(x => { x.nl = sang(x.nl); }); donVi(S).forEach(v => { if (v.nl) v.nl = v.nl.map(sang); }); S.nl = ds.map(({ ma, ten }) => ({ ma, ten })); }
      });
    };
    h.returnValue = ''; h.showModal();
  },
  luu() { taiVe(new Blob([JSON.stringify(sangSkill(S), null, 1)], { type: 'application/json' }), tenTep(S) + '.json'); bao('Đã lưu. Lần sau chọn Mở tệp đã lưu để làm tiếp.'); },
  mo() { $('tep').click(); },
  async link() { try { await chep(location.href.split('#')[0] + '#de=' + await nen(JSON.stringify(sangSkill(S)))); bao('Đã chép liên kết. Người nhận mở ra là thấy đúng đề này.'); } catch (x) { console.error(x); bao('Trình duyệt không cho chép. Dùng Lưu thành tệp rồi gửi tệp.'); } },
};
$('menu').addEventListener('click', e => { const b = e.target.closest('[data-viec]'); if (b) { $('menu').open = false; VIEC[b.dataset.viec](); } });
async function chep(s) { try { await navigator.clipboard.writeText(s); } catch { const t = document.createElement('textarea'); t.value = s; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) throw Error('Không chép được'); } }
const quaDong = async (d, k) => new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(k)).arrayBuffer());
async function nen(s) { const a = await quaDong(s, new CompressionStream('deflate-raw')); let b = ''; a.forEach(x => { b += String.fromCharCode(x); }); return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
const giaiNen = async s => new TextDecoder().decode(await quaDong(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)), new DecompressionStream('deflate-raw')));
const bon1 = n => n.kieu === 'bon';
function nhanDe(d, noi) { const n = tuSkill(d); if (bon1(n)) n.kh ??= demCau(n); if (!n.q.length && !donVi(n).length) throw Error('Tệp trống'); dangMo = dangSua = null; diemCu = new Map(); doi(() => { S = n; return noi; }); }
$('tep').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { nhanDe(JSON.parse(await f.text()), `Đã mở ${f.name}.`); } catch { bao('Không đọc được tệp này. Chọn tệp .json đã lưu từ công cụ.'); } };
async function moLink() { const k = /^#de=(.+)/.exec(location.hash); if (!k) return; history.replaceState(null, '', location.pathname + location.search); try { nhanDe(JSON.parse(await giaiNen(k[1])), 'Đã mở đề từ liên kết. Hoàn tác để về đề của bạn.'); } catch (x) { console.error(x); bao('Liên kết bị thiếu hoặc hỏng. Nhờ người gửi chép lại.'); } }
addEventListener('hashchange', moLink);

/* ---------- xuất ---------- */
function taiVe(blob, ten) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
const xuat = (nut, duoi, tao) => { $(nut).onclick = async () => {
  $(nut).disabled = true;
  try { taiVe(await tao(), tenTep(S) + duoi); const n = chanDoan(S).filter(x => x.nang).length; bao(n ? `Đã tải, nhưng còn ${n} chỗ cần sửa.` : 'Đã tải ' + tenTep(S) + duoi); }
  catch (x) { console.error(x); bao('Chưa tạo được tệp. Tải lại trang rồi thử lần nữa.'); }
  $(nut).disabled = false;
}; };
const taoWord = async () => tepWord(dungHoSo(sangSkill(S))), taoPDF = async () => tepPDF(await dung(), `Ma trận đề kiểm tra ${S.mon} ${S.lop}`);
xuat('docx', '.docx', taoWord); xuat('pdf', '.pdf', taoPDF);
$('ai').onclick = async () => { try { await chep(lenhAI(S)); bao('Đã chép. Dán vào Gemini hoặc Claude để soạn đề theo đúng bản đặc tả.'); } catch { bao('Trình duyệt không cho chép.'); } };

/* ---------- mở trang ---------- */
try { const c = JSON.parse(localStorage.getItem(KHOA_LUU)); if (c?.v === 1 && c.nl?.length && c.cd.length) S = c; } catch {}
const lanDau = !S;
if (!S) S = lapDe('Toán', '10', 'Cuối học kì I');
else if (bon() && !S.kh) { S.kh = demCau(S); if (!giongMau()) S.cu = 1; donVi(S).forEach(u => { delete u.hoi; }); }
ve(); if (lanDau && !/^#de=/.test(location.hash)) chonKhung(true); moLink();
