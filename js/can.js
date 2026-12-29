/* Bộ cân: giữ đề luôn cân theo số tiết, và phát hiện chỗ nhập sai kèm cách sửa. Không đụng tới giao diện. */
'use strict';
const TIET_NAM = { /* số tiết cả năm theo Chương trình GDPT 2018 */
  6: { 'Toán': 140, 'Khoa học tự nhiên': 140, 'Lịch sử và Địa lí': 105, 'Giáo dục công dân': 35, 'Tin học': 35, 'Công nghệ': 35 },
  10: { 'Toán': 105, 'Vật lí': 70, 'Hóa học': 70, 'Sinh học': 70, 'Lịch sử': 52, 'Địa lí': 70, 'Giáo dục kinh tế và pháp luật': 70, 'Tin học': 70, 'Công nghệ': 70 },
};
const MUC3 = ['Biết', 'Hiểu', 'Vận dụng'], cot3 = m => Math.min(m, 3) - 1;
const dongYC = s => (s || '').split('\n').map(x => x.trim()).filter(Boolean);
const phang = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();

/* Cân lại: chỉ chuyển câu giữa các bài. Số câu, tổng điểm, tỉ lệ mức độ giữ nguyên. Câu đã ghim đứng yên.
   Xuất phát từ cách xếp hiện có và chỉ chuyển khi đề cân hơn, nên sửa một bài không làm xáo cả đề. */
function canBang(S) {
  const U = donVi(S); if (S.kieu !== 'bon' || !U.length || !S.q.length) return 0;
  const vt = new Map(U.map((u, i) => [u.id, i])), dm = dinhMuc(S), Q = U.map(u => dm.get(u.id));
  const thieu = U.map(u => { const c = u.yc.map(y => !y.trim()); return c.every(Boolean) ? [0, 0, 0] : c.map(Number); });
  const nhom = new Map(); S.q.forEach(x => { const k = x.g || x.id; (nhom.get(k) || nhom.set(k, []).get(k)).push(x); });
  const G = [...nhom.values()].map(a => ({ a, m: a.map(x => x.m), p: cong(a, x => x.p), d: a[0].d, ghim: a.some(x => x.ghim), u: vt.get(a[0].dv) ?? -1 }));
  G.forEach(g => { g.goc = g.u; });
  const diem = U.map(() => 0); G.forEach(g => { if (g.u >= 0) diem[g.u] += g.p; });
  G.filter(g => g.u < 0).sort((a, b) => b.p - a.p).forEach(g => { /* câu của bài vừa xóa */
    let t = 0, c = -1e9; U.forEach((_, i) => { const d = Q[i] - diem[i] - g.m.reduce((s, m) => s + thieu[i][cot3(m)], 0) * 6; if (d > c) { c = d; t = i; } }); g.u = t; diem[t] += g.p;
  });
  const n = U.length, gia = () => {
    const p = new Float64Array(n), dem = new Float64Array(n * 3), tl = new Float64Array(n), cao = new Float64Array(n); let c = 0;
    for (const g of G) {
      p[g.u] += g.p; for (const m of g.m) c += thieu[g.u][cot3(m)] * 40;
      if (g.m[0] === 4) c += .5 * cao[g.u]++; if (g.d === 'TL') tl[g.u]++; else if (g.d !== 'II') dem[g.u * 3 + cot3(g.m[0])]++;
      if (g.u !== g.goc) c += .03; if (!Q[g.u]) c += 30;
    }
    for (let i = 0; i < n; i++) {
      const l = Math.abs(p[i] - Q[i]); c += l * l * 10 + (l > .5 + 1e-9 ? (l - .5) * 30 + 5 : 0);
      if (Q[i] >= .25 && !p[i]) c += 4;
      c += tl[i] * (tl[i] - 1) * .12; for (let k = 0; k < 3; k++) { const d = dem[i * 3 + k]; c += d * (d - 1) * .06; }
    }
    return c;
  };
  const D = G.filter(g => !g.ghim); let nay = gia();
  for (let vong = 0; vong < 200; vong++) {
    let tot = nay - 1e-6, lam = null; const thu = (f, lui) => { f(); const c = gia(); lui(); if (c < tot) { tot = c; lam = f; } };
    for (const g of D) { const cu = g.u; for (let i = 0; i < n; i++) if (i !== cu) thu(() => { g.u = i; }, () => { g.u = cu; }); }
    for (let i = 0; i < D.length; i++) for (let j = i + 1; j < D.length; j++) {
      const a = D[i], b = D[j], x = a.u, y = b.u; if (x === y) continue;
      if (a.p !== b.p || a.d !== b.d || a.m[0] !== b.m[0]) thu(() => { a.u = y; b.u = x; }, () => { a.u = x; b.u = y; });
      if (a.d === b.d) for (let s = 0; s < a.m.length; s++) for (let t = 0; t < b.m.length; t++) { /* đổi mức giữa hai câu cùng dạng, tỉ lệ không đổi */
        const p = a.m[s], q = b.m[t]; if (p !== q && a.p === b.p) thu(() => { a.m[s] = q; b.m[t] = p; }, () => { a.m[s] = p; b.m[t] = q; });
      }
    }
    if (!lam) break; lam(); nay = gia();
  }
  let doi = 0; const thuTu = {};
  for (const g of G) {
    const v = U[g.u]; if (g.d === 'II') g.m.sort(); if (g.u !== g.goc) doi++;
    g.a.forEach((x, i) => {
      const dich = x.dv !== v.id, muc = x.m !== g.m[i]; x.dv = v.id; x.m = g.m[i];
      if ((dich && v.nl) || muc) x.nl = nlGoiY(S, x.m, thuTu[x.m] = (thuTu[x.m] ?? -1) + 1, v.id);
    });
  }
  return doi;
}

/* Bù hoặc bớt câu cho đủ 10 điểm, ưu tiên mức đang xa mục tiêu nhất. */
function buDu(S) {
  if (S.kieu !== 'bon') { S.q = []; mauRieng(S); return; }
  for (let i = 0; i < 80; i++) {
    const t = cong(S.q, x => x.p), h = tron(10 - t); if (!h) break;
    let tot = null, it = 1e9;
    for (const d of DANG) for (const m of [1, 2, 3]) {
      const p = d === 'II' ? tron(S.diem.II * 4) : S.diem[d]; if (p > Math.abs(h) + 1e-9) continue;
      const x = h < 0 ? S.q.filter(x => x.d === d && cot3(x.m) === m - 1 && !x.ghim).at(-1) : null; if (h < 0 && !x || d === 'II' && m > 1) continue;
      const tl = tiLe(S); tl[m - 1] += h > 0 ? p : -p;
      const g = tl.reduce((s, v, k) => s + Math.abs(v - S.mt[k] / 10), 0) + { I: m === 3 ? .6 : 0, II: .3, III: .1, TL: m === 1 ? 2 : .2 }[d] + (S.q.some(x => x.d === d) ? 0 : 1);
      if (g < it) { it = g; tot = { d, m, x }; }
    }
    if (!tot) break;
    if (h < 0) { const k = tot.x.g; S.q = S.q.filter(y => y !== tot.x && !(k && y.g === k)); }
    else { const u = chonDV(S, tot.m, S.diem[tot.d]).id; if (tot.d === 'II') themNhomDS(S, u); else themCau(S, tot.d, u, nlGoiY(S, tot.m, i, u), tot.m); }
  }
  canBang(S);
}
/* Đổi mức một câu mà không lệch tỉ lệ: một câu cùng dạng đang ở mức kia nhận lại mức cũ. */
function doiMuc(S, x, m) {
  const cu = x.m; if (cu === m) return true;
  const y = S.q.find(y => y !== x && y.d === x.d && y.m === m && y.p === x.p && !y.ghim && y.g !== x.g) || S.q.find(y => y !== x && y.d === x.d && y.m === m && y.p === x.p && !y.ghim);
  x.m = m; x.nl = nlGoiY(S, m, 0, x.dv); if (y) { y.m = cu; y.nl = nlGoiY(S, cu, 0, y.dv); } return !!y;
}

/* ---------- đối chiếu chương trình ---------- */
const TU_THUA = new Set('va cua cac mot so trong voi ve la cho theo bai chuong tiet hoc co nhung den tu o khai quat gioi thieu mo dau niem'.split(' '));
const tuKhoa = s => [...new Set(phang(s).split(' ').filter(x => x && !TU_THUA.has(x) && !/^\d+$/.test(x)))];
/* Bài gần nhất trong danh mục, hoặc null. */
function timBai(ten, ds) {
  const a = tuKhoa(ten); if (!a.length) return null; let tot = null, d = 0;
  for (const r of ds) {
    if (phang(r[1]) === phang(ten)) return r;
    const b = tuKhoa(r[1]), e = tuKhoa(r[0]), c = [...b, ...tuKhoa(r.slice(4, 7).join(' '))], g = a.filter(x => b.includes(x)).length, h = a.filter(x => c.includes(x)).length;
    const day = a.length > 1 && a.length === e.length && a.every(x => e.includes(x)) || h === a.length && a.length > 2 ? .35 : 0;
    const s = day + g / a.length * .7 + h / a.length * .3 + (a.length > 1 ? g / b.length * .15 : 0); /* điền nhầm yêu cầu cần đạt tệ hơn để trống: mọi từ khóa phải có trong bài đó */
    if ((day || h === a.length && g || a.length > 3 && g >= a.length * .75) && s > d) { d = s; tot = r; }
  }
  return d >= .55 ? tot : null;
}
const DONG_TU = [[2, /^(vận dụng|giải quyết|đề xuất|đánh giá|thiết kế|lập được|phê phán|thực hành|sáng tạo|viết được)/i], [1, /^(trình bày|mô tả|giải thích|phân biệt|so sánh|hiểu|tóm tắt|phân tích|biểu diễn|thực hiện được|tính được|minh hoạ|minh họa)/i], [0, /^(nhận biết|nhận dạng|nêu|kể|liệt kê|phát biểu|gọi tên|nhắc lại)/i]];
const mucDongTu = s => (DONG_TU.find(([, r]) => r.test(s.replace(/^[–\-+• ]+/, ''))) || [null])[0];
/* Mỗi cột của bài: 'dung' nguyên văn chương trình, 'khac', hoặc '' khi không có gì để đối chiếu. */
function doiChieu(S, u) {
  const ds = danhMuc(S.mon, S.lop), r = ds.find(r => r[1] === u.ten) || timBai(u.ten, ds), co = new Set(ds.flatMap(r => r.slice(4, 7).flatMap(dongYC)));
  return { r, cot: u.yc.map((y, i) => { const a = dongYC(y); return !a.length || !ds.length ? '' : a.every(x => co.has(x)) ? 'dung' : 'khac'; }) };
}

/* Số tiết trông như gõ nhầm (140 thay cho 14): trả về số nên dùng, hoặc null. */
function nghiTiet(S, u, v = u.tiet) {
  const U = donVi(S); if (S.kieu !== 'bon' || U.length < 3 || u.chac === v || v < 20) return null;
  const khac = U.filter(x => x !== u).map(x => +x.tiet || 0).sort((a, b) => a - b), giua = khac[khac.length >> 1];
  if (v <= khac.at(-1) * 1.8 || v / (v + cong(khac)) <= .4) return null;
  const r = danhMuc(S.mon, S.lop).find(r => r[1] === u.ten); return r ? r[2] : v % 10 === 0 || Math.floor(v / 10) >= giua / 2 ? Math.floor(v / 10) : giua;
}
/* Đổi số tiết. Số đáng ngờ thì giữ nguyên đề và hỏi lại trước, không xáo câu. */
function datTiet(S, u, v) { delete u.hoi; if (nghiTiet(S, u, v) != null) u.hoi = v; else { u.tiet = v; delete u.chac; canBang(S); } }

/* Danh sách chỗ cần xem, mỗi chỗ một câu nói rõ và nếu được thì một cách sửa. nang: 1 phải sửa, 0 nên xem. */
function chanDoan(S) {
  const K = [], U = donVi(S), ds = danhMuc(S.mon, S.lop), ten = u => u.ten.trim() || 'Bài chưa đặt tên', tong = cong(S.q, x => x.p), bon = S.kieu === 'bon';
  const them = (nang, t, nut, sua, dv, nut2, sua2) => K.push({ nang, t, nut, sua, dv, nut2, sua2 });
  if (!U.length) them(1, 'Chưa có bài nào.');
  if (bon && U.length > 2) {
    const T = cong(U, u => +u.tiet || 0);
    for (const u of U) {
      const v = u.hoi ?? u.tiet, d = nghiTiet(S, u, v);
      if (d != null) them(1, `${ten(u)} ghi ${vn(v)} tiết, chiếm ${Math.round(v / (T - u.tiet + v) * 100)}% cả đề. Có phải ${vn(d)} tiết không?${u.hoi ? ' Đề đang giữ nguyên, chờ bạn chọn.' : ''}`, `Sửa thành ${vn(d)} tiết`, () => { delete u.hoi; u.tiet = d; canBang(S); }, u.id, `Dùng ${vn(v)} tiết`, () => { delete u.hoi; u.tiet = u.chac = v; canBang(S); });
      if (!(u.tiet > 0)) them(0, `${ten(u)} đang ghi 0 tiết nên không có câu nào.`, 'Bỏ bài này', () => boBai(S, u.id), u.id);
    }
    const nam = TIET_NAM[S.lop]?.[S.mon], tran = nam && nam / (/giữa/i.test(S.ky) ? 4 : 2);
    if (tran && T > tran * 1.25 && !K.length) them(0, `Các bài cộng lại ${vn(T)} tiết, trong khi ${/giữa/i.test(S.ky) ? 'nửa học kì' : 'một học kì'} của môn này chỉ khoảng ${Math.round(tran)} tiết. Xem lại số tiết.`);
  }
  if (tong !== 10) them(1, tong < 10 ? `Đề mới có ${vn(tong)} điểm, thiếu ${vn(10 - tong)} điểm.` : `Đề đang ${vn(tong)} điểm, thừa ${vn(tong - 10)} điểm.`, !bon ? 'Về khung mặc định' : tong < 10 ? 'Thêm câu cho đủ 10' : 'Bớt câu còn 10', () => buDu(S));
  const ten1 = new Map();
  for (const u of U) {
    const k = phang(u.ten), muc = new Set(S.q.filter(x => x.dv === u.id).map(x => cot3(x.m)));
    if (!k) them(1, 'Có một bài chưa đặt tên.', 'Đặt tên', null, u.id);
    else if (ten1.has(k)) them(1, `${ten(u)} bị nhập hai lần.`, 'Bỏ bài trùng', () => boBai(S, u.id), u.id);
    ten1.set(k, u);
    const { r } = doiChieu(S, u), trong = [...muc].filter(i => !u.yc[i].trim()).sort();
    if (trong.length) {
      const du = r && trong.every(i => r[4 + i]), khong = r && bon ? trong.filter(i => !r[4 + i]) : [];
      const doiBai = T => { T.q.forEach(x => { if (x.dv === u.id && khong.includes(cot3(x.m))) delete x.ghim; }); canBang(T); };
      const duoc = khong.length && (T => { doiBai(T); return !T.q.some(x => x.dv === u.id && khong.includes(cot3(x.m))); })(JSON.parse(JSON.stringify(S))); /* thử trước, chỉ đưa nút khi sửa được thật */
      if (khong.length) them(1, `${ten(u)} có câu mức ${khong.map(i => MUC3[i]).join(', ')}, nhưng chương trình không có yêu cầu riêng ở mức này.`, duoc ? 'Đổi mức với bài khác' : 'Tự nhập yêu cầu', duoc ? () => doiBai(S) : null, u.id, duoc ? 'Tự nhập yêu cầu' : '', null);
      else them(1, `${ten(u)} có câu mức ${trong.map(i => MUC3[i]).join(', ')} nhưng chưa có yêu cầu cần đạt.`, du ? 'Điền từ chương trình' : 'Nhập yêu cầu', du ? () => { trong.forEach(i => { u.yc[i] = r[4 + i]; }); if (r[7] && !u.nl) u.nl = [...r[7]]; canBang(S); } : null, u.id);
    }
    if (ds.length) u.yc.forEach((y, i) => dongYC(y).forEach(x => {
      const nha = ds.filter(r => r.slice(4, 7).some(z => dongYC(z).includes(x)));
      if (nha.length && r && !nha.some(z => z[1] === r[1]) && ds.some(z => z[1] === u.ten)) them(0, `Yêu cầu “${x.length > 70 ? x.slice(0, 70) + '…' : x}” thuộc bài ${nha[0][1]}, không thuộc ${ten(u)}.`, 'Bỏ khỏi bài này', () => { u.yc[i] = dongYC(y).filter(z => z !== x).join('\n'); if (!u.yc[i] && r[4 + i]) u.yc[i] = r[4 + i]; canBang(S); }, u.id);
      else if (!nha.length && bon) {
        const m = mucDongTu(x); if (m != null && m !== i) them(0, `“${x.length > 70 ? x.slice(0, 70) + '…' : x}” đang ở mức ${MUC3[i]}, nhưng động từ mở đầu thường là mức ${MUC3[m]}.`, `Chuyển sang ${MUC3[m]}`, () => { u.yc[i] = dongYC(y).filter(z => z !== x).join('\n'); u.yc[m] = [...dongYC(u.yc[m]), x].join('\n'); canBang(S); }, u.id);
      }
    }));
  }
  if (bon && tong === 10) {
    const dm = dinhMuc(S);
    for (const u of U) { const p = diemDV(S, u.id), n = dm.get(u.id); if (Math.abs(p - n) > .5 + 1e-9) { const g = S.q.some(x => x.ghim); them(0, `${ten(u)} có ${vn(p)} điểm, số tiết chỉ đáng khoảng ${vn(Math.round(n * 4) / 4)}.`, g ? 'Bỏ ghim và cân lại' : '', g ? () => { S.q.forEach(x => { delete x.ghim; }); canBang(S); } : null, u.id); } }
    const m = tiLe(S), lech = MUC3.map((t, i) => [t, m[i] * 10, S.mt[i]]).filter(x => Math.abs(x[1] - x[2]) > 2.5);
    if (lech.length) them(0, `${lech.map(x => `${x[0]} ${vn(x[1])}% (định ${vn(x[2])}%)`).join(', ')}.`, 'Lấy tỉ lệ này làm chuẩn', () => { S.mt = m.map(x => tron(x * 10)); });
  }
  return K.sort((a, b) => b.nang - a.nang);
}
/* Bỏ một bài: câu của bài chuyển sang bài khác, đề vẫn đủ điểm. */
function boBai(S, id) {
  const con = donVi(S).filter(u => u.id !== id); if (!con.length) return;
  S.cd.forEach(c => { c.dv = c.dv.filter(u => u.id !== id); }); S.cd = S.cd.filter(c => c.dv.length);
  if (S.kieu !== 'bon') S.q = S.q.filter(x => x.dv !== id); else canBang(S);
}

/* ---------- danh sách bài ---------- */
/* Bài của từng kì. Danh mục đánh dấu bài học kì I; kì giữa lấy nửa đầu số tiết. null khi chưa có danh mục. */
function baiTheoKy(mon, lop, ky) {
  let ds = danhMuc(mon, lop).filter(r => r[3] === (/II$/.test(ky.trim()) ? 0 : 1)); if (!ds.length || kieuMon(mon) !== 'bon') return null;
  if (/giữa/i.test(ky)) { const nua = cong(ds, r => r[2]) / 2; let t = 0; ds = ds.filter(r => { const lay = t < nua; t += r[2]; return lay; }); }
  return ds;
}
function thayBai(S, ds) {
  S.cd = []; ds.forEach(r => themBai(S, r)); S.q.forEach(x => { delete x.ghim; });
  if (S.kieu === 'bon') { if (!S.q.length) tuPhanBo(S, 'khongtln'); canBang(S); }
}
/* Đọc bảng dán từ Excel, Word: mỗi dòng một bài, số tiết ở cuối dòng. Dòng không có số tiết là tên chủ đề. */
function docBang(s, ds) {
  let cd = ''; const kq = [];
  for (const d of String(s).split(/\r?\n/)) {
    let o = d.split(/\t|\s*[|;]\s*/).map(x => x.trim()).filter(Boolean); if (!o.length) continue;
    if (/^(stt|tt|tên bài|bài học|nội dung|chủ đề|số tiết)$/i.test(o[0]) && (o.length > 1 || !/\d/.test(d))) continue;
    if (o.length > 1 && /^\d+\.?$/.test(o[0]) && !/^\d+([.,]\d+)?$/.test(o[1])) o = o.slice(1);
    let tiet = null, ten = o;
    for (let i = o.length - 1; i > 0 && tiet == null; i--) { const k = /^(\d+(?:[.,]\d+)?)\s*(?:tiết)?$/i.exec(o[i]); if (k) { tiet = +k[1].replace(',', '.'); ten = o.slice(0, i); } }
    if (tiet == null) { const k = /^(.*?\D)[\s:,(–-]+(\d+(?:[.,]\d+)?)\s*(?:tiết)?\s*\)?\.?$/i.exec(o.join(' ')); if (k && !/(bài|chương|chủ đề|phần|lớp)$/i.test(k[1].trim())) { tiet = +k[2].replace(',', '.'); ten = [k[1].trim()]; } }
    if (tiet == null) { cd = o.join(' ').replace(/^(chương|chủ đề|phần)\s+[\divxlc]+\s*[.:–-]?\s*/i, '') || o.join(' '); continue; }
    if (ten.length > 1 && ten.at(-1).length > 3) { cd = ten.slice(0, -1).join('. '); ten = [ten.at(-1)]; }
    const t = ten.join(' ').replace(/^bài\s*\d+\s*[.:–-]?\s*/i, '').replace(/[\s,(–:-]+$/, '') || ten.join(' ');
    if (/^(tổng|cộng)/i.test(t)) continue;
    const r = timBai(t, ds); kq.push({ cd: cd || (r ? r[0] : ''), ten: t, tiet, r });
  }
  return kq;
}
const tuBang = kq => kq.map(x => [x.cd, x.ten, x.tiet, 1, ...(x.r ? x.r.slice(4, 7) : ['', '', '']), x.r?.[7]]);

/* Lệnh cho AI soạn câu hỏi: dữ liệu lấy thẳng từ bản đặc tả, kèm giới hạn và phần tự kiểm. */
function lenhAI(S) {
  const ma = danhMa(S), U = donVi(S), dong = U.map(u => {
    const q = S.q.filter(x => x.dv === u.id).sort((a, b) => ma.get(a.id).localeCompare(ma.get(b.id), 'vi', { numeric: true })); if (!q.length) return '';
    return `${u.ten}\n` + [0, 1, 2].map(i => { const a = q.filter(x => cot3(x.m) === i); return a.length ? `- Mức ${MUC3[i]}. Yêu cầu cần đạt: ${dongYC(u.yc[i]).join(' ') || '[cần bổ sung]'}\n${a.map(x => `  + ${ma.get(x.id)}: ${TEN_DANG[x.d]}${x.d === 'II' ? ' (một ý)' : ''}, ${x.m === 4 ? 'vận dụng cao, ' : ''}năng lực ${S.nl[x.nl].ten.replace(/^năng lực /i, '')}, ${vn(x.p)} điểm`).join('\n')}` : ''; }).filter(Boolean).join('\n');
  }).filter(Boolean).join('\n\n');
  return `Bạn là giáo viên ${S.mon} lớp ${S.lop}, Chương trình GDPT 2018. Soạn đề kiểm tra ${S.ky.toLowerCase().replace(/ ii$/, ' II').replace(/ i$/, ' I')}, ${S.tg} phút, đúng theo bản đặc tả dưới đây.\n\nBẢN ĐẶC TẢ\n${dong}\n\nGIỚI HẠN\n- Mỗi mã câu đúng một câu hỏi, giữ nguyên mã, dạng câu, mức độ, năng lực và điểm. Các ý a, b, c, d cùng số thuộc một câu Đúng – Sai.\n- Chỉ hỏi trong phạm vi yêu cầu cần đạt đã ghi. Không thêm nội dung ngoài.\n- Không bịa số liệu, tác giả, văn bản. Chưa chắc thì ghi [GV kiểm tra].\n\nTỰ KIỂM\n- Giải lại từng câu rồi mới viết đáp án và hướng dẫn chấm.\n- Cuối bài, lập bảng: mã câu, đáp án, mức độ, điểm; cộng đủ ${vn(cong(S.q, x => x.p))} điểm.`;
}
if (typeof module !== 'undefined') module.exports = { canBang, buDu, doiMuc, timBai, doiChieu, chanDoan, boBai, baiTheoKy, thayBai, docBang, tuBang, lenhAI };
