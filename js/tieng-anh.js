/* Tiếng Anh: ma trận theo kĩ năng, mỗi kĩ năng nhiều phần. Nội dung từng phần viết theo các Unit được thi. */
'use strict';
/* [tên Unit, ngữ âm, từ vựng, ngữ pháp] theo sách Global Success (Kết nối tri thức). Đổi bộ sách thì sửa ở đây. */
const ANH_UNIT = {
  6: [
    ['My new school', '/ɑː/ và /ʌ/', 'school things and activities', 'present simple, adverbs of frequency'],
    ['My house', 'âm cuối /s/ và /z/', 'rooms, furniture, types of house', 'possessive case, prepositions of place'],
    ['My friends', '/p/ và /b/', 'body parts, appearance, personality', 'present continuous'],
    ['My neighbourhood', '/ɪ/ và /iː/', 'places in a neighbourhood, directions', 'comparative adjectives'],
    ['Natural wonders of Viet Nam', '/t/ và /d/', 'things in nature, travel items', 'countable and uncountable nouns, must/mustn’t'],
    ['Our Tet holiday', '/s/ và /ʃ/', 'things and activities at Tet', 'should/shouldn’t, some/any'],
    ['Television', '/θ/ và /ð/', 'TV programmes and people', 'wh-questions, conjunctions (and, but, so)'],
    ['Sports and games', '/e/ và /æ/', 'sports and games', 'past simple, imperatives'],
    ['Cities of the world', '/əʊ/ và /aʊ/', 'cities and landmarks', 'possessive adjectives, possessive pronouns'],
    ['Our houses in the future', 'trọng âm từ hai âm tiết', 'types of house, appliances', 'future simple, might'],
    ['Our greener world', 'nhịp điệu câu', 'reduce, reuse, recycle', 'articles, first conditional'],
    ['Robots', 'ngữ điệu xuống ở câu trần thuật', 'daily activities, what robots can do', 'superlative of short adjectives'],
  ],
  10: [
    ['Family life', '/br/, /kr/, /tr/', 'family roles, housework', 'present simple and present continuous'],
    ['Humans and the environment', '/kl/, /pl/, /gr/, /pr/', 'green living, the environment', 'will and be going to, passive voice'],
    ['Music', 'trọng âm từ hai âm tiết', 'music, TV music shows', 'compound sentences, to-infinitives and bare infinitives'],
    ['For a better community', 'trọng âm từ hai âm tiết cùng cách viết', 'volunteering, community development', 'past simple and past continuous with when, while'],
    ['Inventions', 'trọng âm danh từ ba âm tiết', 'inventions and technology', 'present perfect, gerunds and to-infinitives'],
    ['Gender equality', 'trọng âm tính từ, động từ ba âm tiết', 'gender equality, jobs', 'passive voice with modals'],
    ['Viet Nam and international organisations', 'trọng âm từ hơn ba âm tiết', 'international organisations', 'comparative and superlative adjectives'],
    ['New ways to learn', 'trọng âm câu', 'ways of learning, learning tools', 'defining and non-defining relative clauses'],
    ['Protecting the environment', 'nhịp điệu', 'environmental protection', 'reported speech'],
    ['Ecotourism', 'ngữ điệu', 'ecotourism', 'conditional sentences type 1 and type 2'],
  ],
};
const ANH_KI = { 6: [[1, 3], [1, 6], [7, 9], [7, 12]], 10: [[1, 3], [1, 5], [6, 8], [6, 10]] };
const unitKi = (lop, ky) => { const [a, b] = ANH_KI[lop][(/II$/.test(ky.trim()) ? 2 : 0) + (/giữa/i.test(ky) ? 0 : 1)]; return Array.from({ length: b - a + 1 }, (_, i) => a + i); };
const ANH_KN = ['Nghe (Listening)', 'Ngôn ngữ (Language)', 'Đọc (Reading)', 'Viết (Writing)', 'Nói (Speaking)'];
const ANH_DAI = { 6: { nghe: '80 – 100', dien: '80 – 100', doc: '100 – 120', viet: '40 – 60' }, 10: { nghe: '180 – 200', dien: '120 – 150', doc: '220 – 250', viet: '120 – 150' } };

/* Các phần có thể đưa vào đề. ten: tên ngắn khi chọn; nd: ghi vào cột nội dung; yc: yêu cầu cần đạt Biết, Hiểu, Vận dụng. */
const ANH_PHAN = {
  ngheDien: { kn: 0, ten: 'Nghe và điền từ', nd: c => `Nghe và điền từ còn thiếu: một đoạn hội thoại hoặc độc thoại khoảng ${c.d.nghe} từ về ${c.cd}.`,
    yc: () => ['Nghe lấy thông tin chi tiết: ghi lại từ, số, tên riêng nghe được.', 'Hiểu nội dung chính của bài nghe để chọn từ phù hợp với chỗ trống.', 'Tổng hợp thông tin từ nhiều chi tiết trong bài nghe để điền đúng.'], q: [['III', 1, 3], ['III', 2, 2]] },
  ngheChon: { kn: 0, ten: 'Nghe và chọn đáp án', nd: c => `Nghe và chọn đáp án đúng: một đoạn hội thoại hoặc độc thoại khoảng ${c.d.nghe} từ về ${c.cd}.`,
    yc: () => ['Nghe lấy thông tin chi tiết về người, địa điểm, thời gian, hoạt động.', 'Hiểu ý chính, nối thông tin nghe được với cách diễn đạt khác trong câu hỏi.', 'Tổng hợp thông tin từ nhiều chi tiết, loại các phương án gây nhiễu.'], q: [['I', 1, 3], ['I', 2, 2]] },
  ngheDS: { kn: 0, ten: 'Nghe và chọn Đúng hoặc Sai', nd: c => `Nghe và chọn True hoặc False: một đoạn hội thoại hoặc độc thoại khoảng ${c.d.nghe} từ về ${c.cd}.`,
    yc: () => ['Nghe lấy thông tin chi tiết để xác định câu đúng, câu sai.', 'Hiểu nội dung chính, nhận ra thông tin được diễn đạt lại.', 'Suy ra thông tin không nói trực tiếp trong bài nghe.'], q: [['II', 1, 3], ['II', 2, 2]] },
  nguAm: { kn: 1, ten: 'Ngữ âm (Pronunciation)', nd: c => `Ngữ âm: ${c.am}.`,
    yc: c => [`Nhận biết cách phát âm, trọng âm qua các từ đã học: ${c.am}.`, 'Phân biệt được các âm, trọng âm dễ nhầm trong từ và trong câu.', 'Vận dụng quy tắc phát âm, trọng âm cho từ mới gặp.'], q: [['I', 1, 3]] },
  tuVungNP: { kn: 1, ten: 'Từ vựng và ngữ pháp', nd: c => `Từ vựng: ${c.tv}.\nNgữ pháp: ${c.np}.`,
    yc: c => [`Nhận ra, nhớ lại từ vựng về ${c.cd} và các cấu trúc ngữ pháp đã học.`, `Hiểu và phân biệt cách dùng: ${c.np}.`, 'Vận dụng từ vựng, cấu trúc đã học để hoàn thành câu trong ngữ cảnh mới.'], q: [['I', 1, 2], ['I', 2, 4], ['I', 3, 1]] },
  giaoTiep: { kn: 1, ten: 'Giao tiếp hằng ngày', nd: c => `Chọn lời đáp phù hợp trong tình huống giao tiếp về ${c.cd}.`,
    yc: () => ['Nhận ra mẫu câu giao tiếp quen thuộc đã học.', 'Hiểu tình huống để chọn lời đáp phù hợp.', 'Vận dụng mẫu câu giao tiếp vào tình huống mới.'], q: [['I', 1, 1], ['I', 2, 1]] },
  timLoi: { kn: 1, ten: 'Tìm lỗi sai', nd: c => `Tìm lỗi sai trong câu: ${c.np}.`,
    yc: () => ['Nhận ra lỗi về dạng từ, dạng động từ.', 'Hiểu quy tắc ngữ pháp để tìm lỗi sai trong câu.', 'Vận dụng quy tắc để sửa lại câu cho đúng.'], q: [['I', 2, 2]] },
  docDien: { kn: 2, ten: 'Đọc và điền từ (Gap filling)', nd: c => `Đọc và chọn từ điền vào chỗ trống: một đoạn văn khoảng ${c.d.dien} từ về ${c.cd}.`,
    yc: () => ['Nhận ra từ loại, từ vựng cần điền dựa vào từ đứng cạnh.', 'Hiểu mạch ý của đoạn văn để chọn từ nối, đại từ, giới từ phù hợp.', 'Vận dụng từ vựng, ngữ pháp theo ngữ cảnh cả đoạn để chọn từ đúng.'], q: [['I', 1, 2], ['I', 2, 1], ['I', 3, 1]] },
  docHieu: { kn: 2, ten: 'Đọc hiểu (Reading comprehension)', nd: c => `Đọc hiểu và chọn đáp án đúng: một đoạn văn khoảng ${c.d.doc} từ về ${c.cd}.`,
    yc: () => ['Tìm được thông tin chi tiết nêu rõ trong bài.', 'Hiểu ý chính của bài, nghĩa của từ theo văn cảnh, từ được đại từ thay thế.', 'Suy luận, liên kết các chi tiết để rút ra thông tin không nêu trực tiếp.'], q: [['I', 1, 3], ['I', 2, 1], ['I', 3, 1], ['I', 4, 1]] },
  docDS: { kn: 2, ten: 'Đọc và chọn Đúng hoặc Sai', nd: c => `Đọc và chọn True hoặc False: một đoạn văn khoảng ${c.d.doc} từ về ${c.cd}.`,
    yc: () => ['Tìm được thông tin chi tiết để xác định câu đúng, câu sai.', 'Hiểu thông tin được diễn đạt bằng cách khác.', 'Suy luận từ các chi tiết trong bài.'], q: [['II', 1, 3], ['II', 2, 1]] },
  bienBao: { kn: 2, ten: 'Biển báo, thông báo ngắn', nd: c => `Đọc biển báo, thông báo ngắn liên quan đến ${c.cd}.`,
    yc: () => ['Nhận ra nội dung của biển báo, thông báo quen thuộc.', 'Hiểu mục đích, đối tượng của biển báo, thông báo.', 'Vận dụng nội dung thông báo vào một tình huống cụ thể.'], q: [['I', 1, 1], ['I', 2, 1]] },
  vietLai: { kn: 3, ten: 'Viết lại câu', nd: c => `Viết lại câu sao cho nghĩa không đổi: ${c.np}.`,
    yc: () => ['Nhận ra cấu trúc của câu gốc.', 'Hiểu nghĩa câu gốc và biến đổi theo mẫu đã học.', 'Vận dụng cấu trúc ngữ pháp để viết lại câu, giữ nguyên nghĩa.'], q: [['TL', 3, 4]] },
  vietCau: { kn: 3, ten: 'Viết câu từ gợi ý', nd: c => `Viết câu hoàn chỉnh từ các từ gợi ý về ${c.cd}.`,
    yc: () => ['Sắp xếp được từ cho sẵn đúng trật tự.', 'Hiểu quan hệ giữa các từ gợi ý để chọn đúng dạng từ.', 'Vận dụng từ vựng, ngữ pháp để viết câu hoàn chỉnh, đúng ngữ cảnh.'], q: [['TL', 3, 2]] },
  vietDoan: { kn: 3, ten: 'Viết đoạn văn', gop: 1, nd: c => `Viết đoạn văn khoảng ${c.d.viet} từ về một trong các chủ đề: ${c.ds}.`,
    yc: () => ['Nêu được các ý cơ bản theo gợi ý của đề.', 'Sắp xếp ý đúng bố cục, dùng từ và câu đúng chủ đề.', 'Phát triển ý bằng ví dụ, lí do; dùng từ nối, cấu trúc câu đa dạng, ít lỗi.'], q: [['TL', 2, 1, .5], ['TL', 3, 1, .5], ['TL', 4, 1, .5]] },
  noiMinh: { kn: 4, ten: 'Nói: giới thiệu bản thân', gop: 1, nd: () => 'Giới thiệu bản thân, trả lời câu hỏi ngắn về trường lớp, gia đình, sở thích.',
    yc: () => ['Nêu được thông tin cá nhân bằng câu đơn giản, phát âm nghe rõ.', 'Hiểu câu hỏi và trả lời đúng ý, đủ câu.', 'Mở rộng câu trả lời bằng lí do, ví dụ.'], q: [['TL', 1, 1, .6], ['TL', 2, 1, .4]] },
  noiChuDe: { kn: 4, ten: 'Nói: trình bày chủ đề', nd: c => `Trình bày ngắn về một chủ đề bốc thăm: ${c.ds}.`,
    yc: () => ['Nêu được các ý theo gợi ý.', 'Trình bày đúng chủ đề, có mở đầu và kết thúc.', 'Vận dụng từ vựng, ngữ pháp đã học để nói mạch lạc, phát âm và ngữ điệu phù hợp.'], q: [['TL', 3, 1, .8]] },
  noiHoiDap: { kn: 4, ten: 'Nói: hỏi đáp mở rộng', nd: c => `Hỏi đáp thêm với giám khảo về chủ đề đã trình bày.`,
    yc: () => ['Trả lời được câu hỏi ngắn.', 'Hiểu câu hỏi thêm và trả lời đúng ý.', 'Nêu ý kiến, lí do và phản hồi tự nhiên trước câu hỏi chưa chuẩn bị.'], q: [['TL', 4, 1, .2]] },
};
/* Khung đề. Mỗi phần: [mã phần, số phút, các nhóm câu [dạng, mức, số câu, điểm riêng nếu khác]]. */
const ANH_KHUNG = {
  khong: { ten: 'Bốn phần, không thi nói', mo: '60 phút. Nghe, Ngôn ngữ, Đọc, Viết mỗi phần 2,5 điểm', tg: 60, p: .25, mt: [40, 30, 30], phan: [
    ['ngheDien', 6], ['ngheChon', 6], ['nguAm', 4], ['tuVungNP', 9], ['docDien', 7], ['docHieu', 10], ['vietLai', 8], ['vietDoan', 10]] },
  noi: { ten: 'Năm phần, có thi nói', mo: '90 phút, trong đó Nói 30 phút. Nghe 2 điểm, Ngôn ngữ 2,6, Đọc 2, Viết 1,4, Nói 2', tg: 90, p: .2, mt: [42, 26, 32], phan: [
    ['ngheDien', 3], ['ngheChon', 3, [['I', 1, 2], ['I', 2, 3]]], ['nguAm', 6, [['I', 1, 5]]], ['tuVungNP', 12, [['I', 1, 3], ['I', 2, 4], ['I', 3, 1]]], ['docDien', 8], ['docHieu', 12],
    ['vietLai', 10, [['TL', 3, 5]]], ['vietCau', 6, [['TL', 4, 2]]], ['noiMinh', 8], ['noiChuDe', 14], ['noiHoiDap', 8]] },
};
const laAnh = (mon, lop) => mon === 'Tiếng Anh' && !!ANH_UNIT[lop];
const khungKi = ky => /cuối/i.test(ky) ? 'noi' : 'khong'; /* cuối kì có thêm phần nói */
const chuUnit = us => { const l = us.length > 2 && us.at(-1) - us[0] === us.length - 1; return l ? `Unit ${us[0]} đến Unit ${us.at(-1)}` : us.map(n => 'Unit ' + n).join(', '); };
function chuPhan(lop, unit, k) {
  const U = unit.map(n => ANH_UNIT[lop][n - 1]), g = i => [...new Set(U.map(u => u[i]))].join('; '), P = ANH_PHAN[k];
  const ds = U.map(u => u[0]).join(', '), c = { d: ANH_DAI[lop], ds, cd: unit.length > 3 ? `các chủ đề ${chuUnit(unit)}` : ds, /* nhiều Unit: ghi gọn, tên đầy đủ có ở phần Phạm vi và phần viết, nói */ am: g(1), tv: g(2), np: g(3) }; return { ten: P.nd(c), yc: P.yc(c) };
}
/* Thêm một phần cùng câu hỏi của phần đó. */
function themPhan(S, k, phut, q) {
  const P = ANH_PHAN[k], t = chuPhan(S.lop, S.unit, k), u = taoDV(t.ten, phut, t.yc); u.mau = k; u.nl = [P.kn, P.kn, P.kn];
  let c = S.cd.find(c => c.ten === ANH_KN[P.kn]);
  if (!c) { const vt = S.cd.findIndex(c => ANH_KN.indexOf(c.ten) > P.kn); c = { ten: ANH_KN[P.kn], dv: [] }; S.cd.splice(vt < 0 ? S.cd.length : vt, 0, c); }
  c.dv.push(u); const nh = P.gop ? maMoi() : null;
  for (const [d, m, n, p] of q || P.q) for (let i = 0; i < n; i++) themCau(S, d, u.id, P.kn, m, p ?? ANH_KHUNG[S.khungA].p, nh);
  return u;
}
function lapAnh(lop, ky, khung = khungKi(ky), unit = unitKi(lop, ky)) {
  const S = deTrang('Tiếng Anh', lop), K = ANH_KHUNG[khung]; Object.assign(S, { ky, tg: K.tg, mt: [...K.mt], phut: 1, khungA: khung, unit: [...unit] });
  K.phan.forEach(([k, t, q]) => themPhan(S, k, t, q)); return S;
}
/* Dựng lại đề theo khung, giữ Unit, tên trường và tiêu đề. */
function khungAnhLai(S, khung = S.khungA || khungKi(S.ky)) { const n = lapAnh(S.lop, S.ky, khung, S.unit || unitKi(S.lop, S.ky)); for (const k of ['cd', 'q', 'nl', 'tg', 'mt', 'phut', 'khungA', 'unit', 'kieu', 'diem']) S[k] = n[k]; }
const cauAnh = S => JSON.stringify(donVi(S).map(u => [u.mau, u.tiet, S.q.filter(x => x.dv === u.id).map(x => [x.d, x.m, x.p])]));
const nguyenAnh = S => cauAnh(S) === cauAnh(lapAnh(S.lop, S.ky, S.khungA, S.unit));
/* Đổi Unit thi: viết lại nội dung các phần, chừa chỗ người dùng đã sửa. */
function doiUnit(S, unit) {
  for (const u of donVi(S)) if (u.mau) { const a = chuPhan(S.lop, S.unit, u.mau), b = chuPhan(S.lop, unit, u.mau); if (u.ten === a.ten) u.ten = b.ten; u.yc = u.yc.map((y, i) => y === a.yc[i] ? b.yc[i] : y); }
  S.unit = [...unit];
}
