// Chủ nhà: hình vẽ, giọng điệu, lời kèo nhèo. {t} = tự xưng, {m} = gọi thợ.
const PEOPLE = {
  bay: { name: 'Cô Bảy', t: 'cô', m: 'con', pitch: 1.25, rate: 1.12, skin: '#e9b48f', shirt: '#d9487d', pat: '#f7c6d9', hair: '#2b1d1a', kind: 'curler' },
  tu: { name: 'Ông Tư', t: 'bác', m: 'cháu', pitch: .7, rate: .95, skin: '#d99f78', shirt: '#f2f2ea', pat: '#d5d8cf', hair: '#c9c9c4', kind: 'bald' },
  han: { name: 'Chị Hân', t: 'chị', m: 'em', pitch: 1.35, rate: 1.15, skin: '#f3c9ab', shirt: '#2f3a44', pat: '#2f3a44', hair: '#5a3524', kind: 'bob' },
  nam: { name: 'Bà Năm', t: 'bà', m: 'con', pitch: 1.05, rate: .95, skin: '#cf9670', shirt: '#6a4c93', pat: '#8d6fb8', hair: '#e4e2dc', kind: 'scarf' },
  phat: { name: 'Anh Phát', t: 'anh', m: 'chú em', pitch: .85, rate: 1.1, skin: '#c98a62', shirt: '#1f7a8c', pat: '#f2b632', hair: '#191414', kind: 'chain' },
};

function faceSVG(o) {
  const k = o.kind, sh = 'rgba(80,25,10,.16)', ol = 'stroke="#3a1608" stroke-width="5" stroke-linejoin="round"';
  const back = { curler: `<ellipse cx="100" cy="78" rx="62" ry="58" fill="${o.hair}" ${ol}/>`, bob: `<path d="M38 80Q36 18 100 18T162 80L166 138Q150 150 138 138L62 138Q48 150 34 138Z" fill="${o.hair}" ${ol}/>`, scarf: `<ellipse cx="100" cy="74" rx="58" ry="54" fill="${o.hair}" ${ol}/><circle cx="100" cy="20" r="17" fill="${o.hair}" ${ol}/>`, chain: '', bald: '' }[k];
  const curl = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-15" y="-9" width="30" height="18" rx="8" fill="#f28fb1" stroke="#3a1608" stroke-width="3.5"/><path d="M-9-9v18M-3-9v18M3-9v18M9-9v18" stroke="#c9557f" stroke-width="2"/></g>`;
  const front = {
    curler: `<path d="M46 72Q56 34 100 34T154 72Q128 52 100 54T46 72Z" fill="${o.hair}" stroke="#3a1608" stroke-width="4" stroke-linejoin="round"/>${curl(100, 26, 0)}${curl(64, 36, -28)}${curl(136, 36, 28)}${curl(42, 64, -62)}${curl(158, 64, 62)}`,
    bald: `<path d="M45 86Q36 66 48 56Q50 74 54 88ZM155 86Q164 66 152 56Q150 74 146 88Z" fill="${o.hair}" stroke="#3a1608" stroke-width="4" stroke-linejoin="round"/><path d="M78 40Q96 30 118 38" stroke="#fff" stroke-width="5" opacity=".35" fill="none" stroke-linecap="round"/>`,
    bob: `<path d="M44 92Q40 34 100 32T156 92Q146 62 112 52Q80 72 44 92Z" fill="${o.hair}" stroke="#3a1608" stroke-width="4" stroke-linejoin="round"/><path d="M62 38h30q3 14-13 14T62 38M106 38h30q0 14-15 14t-15-14M92 41h14" fill="#1b1b1f" stroke="#1b1b1f" stroke-width="3"/>`,
    scarf: `<path d="M46 74Q58 38 100 38T154 74Q126 56 100 56T46 74Z" fill="${o.hair}" stroke="#3a1608" stroke-width="4" stroke-linejoin="round"/>`,
    chain: `<path d="M44 78Q40 28 98 28Q160 26 156 78Q150 54 128 50Q84 60 58 50Q48 62 44 78Z" fill="${o.hair}" stroke="#3a1608" stroke-width="4" stroke-linejoin="round"/><path d="M66 40Q96 30 132 40" stroke="#fff" stroke-width="4" opacity=".22" fill="none"/>`,
  }[k];
  const body = `<path d="M14 236Q16 176 66 164Q100 178 134 164Q184 176 186 246H14Z" fill="${o.shirt}" ${ol}/><path d="M134 166Q176 178 182 236H150Q158 190 134 166Z" fill="#000" opacity=".16"/>` + {
    curler: [[40, 200], [66, 222], [88, 190], [118, 214], [148, 196], [166, 224], [28, 226]].map(([x, y]) => `<g fill="${o.pat}">${[0, 72, 144, 216, 288].map(a => `<circle cx="${x + 6 * Math.cos(a / 57.3)}" cy="${y + 6 * Math.sin(a / 57.3)}" r="4.6"/>`).join('')}<circle cx="${x}" cy="${y}" r="3.4" fill="#f5c542"/></g>`).join(''),
    bald: `<path d="M66 164Q74 206 100 208T134 164L148 168Q142 222 100 224T52 168Z" fill="${o.skin}"/><path d="M66 164Q74 206 100 208T134 164" stroke="${o.pat}" stroke-width="3" fill="none"/>`,
    bob: `<path d="M78 168L100 204L122 168" fill="#fff"/><path d="M150 236v-36h30v36z" fill="#111"/><circle cx="165" cy="210" r="5" fill="#444"/>`,
    scarf: `<path d="M56 162Q100 196 144 162L152 180Q100 216 48 180Z" fill="#f4f4f0"/><path d="M58 168l10 14M74 174l8 16M92 178l4 18M112 178l-4 18M128 174l-8 16M142 168l-10 14M54 176Q100 206 146 176" stroke="#26262b" stroke-width="3.4" fill="none"/><path d="M122 186l14 50h-26l-2-46z" fill="#f4f4f0"/><path d="M112 204h16M112 218h20M120 190l6 46" stroke="#26262b" stroke-width="3" fill="none"/>`,
    chain: `<path d="M74 166L100 214L126 166" fill="${o.skin}"/><path d="M72 168Q100 230 128 168" stroke="${o.pat}" stroke-width="6" fill="none" stroke-dasharray="7 3"/><circle cx="100" cy="206" r="9" fill="${o.pat}"/>`,
  }[k];
  const extra = {
    curler: `<circle cx="42" cy="112" r="5" fill="#f5c542"/><circle cx="158" cy="112" r="5" fill="#f5c542"/>`,
    bald: `<g fill="none" stroke="#3b3b40" stroke-width="4"><circle cx="76" cy="92" r="19"/><circle cx="124" cy="92" r="19"/><path d="M95 90q5-4 10 0"/></g><path d="M74 124Q86 112 100 121Q114 112 126 124Q112 131 100 126Q88 131 74 124Z" fill="${o.hair}"/>`,
    bob: `<circle cx="43" cy="116" r="6" fill="none" stroke="#e8c15a" stroke-width="3"/><circle cx="157" cy="116" r="6" fill="none" stroke="#e8c15a" stroke-width="3"/>`,
    scarf: `<path d="M56 110q8 4 6 10M144 110q-8 4-6 10M66 62q34-8 68 0M72 70q28-6 56 0" stroke="#8c5638" stroke-width="2" fill="none" opacity=".6"/>`,
    chain: `<path d="M84 122Q100 114 116 122" stroke="#191414" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M92 156q8 6 16 0" stroke="#191414" stroke-width="5" fill="none"/>`,
  }[k];
  return `<svg viewBox="0 0 200 236" aria-hidden="true">${back}<g class="arm"><path d="M150 190Q186 176 178 132" stroke="#3a1608" stroke-width="28" fill="none" stroke-linecap="round"/><path d="M178 138Q174 118 182 100" stroke="#3a1608" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M150 190Q186 176 178 132" stroke="${o.skin}" stroke-width="19" fill="none" stroke-linecap="round"/><path d="M178 138Q174 118 182 100" stroke="${o.skin}" stroke-width="10" fill="none" stroke-linecap="round"/></g>${body}<path d="M82 138h36v26q-18 18-36 0Z" fill="${o.skin}"/><path d="M82 146q18 18 36 0v10q-18 14-36 0Z" fill="${sh}"/>
  <g class="head"><circle cx="44" cy="98" r="11" fill="${o.skin}" ${ol}/><circle cx="156" cy="98" r="11" fill="${o.skin}" ${ol}/><path d="M46 84Q46 34 100 34T154 84Q156 156 100 160Q44 156 46 84Z" fill="${o.skin}" ${ol}/><path d="M46 84Q46 34 100 34T154 84Q156 156 100 160Q44 156 46 84Z" fill="url(#gSk)"/><ellipse cx="62" cy="118" rx="12" ry="8" fill="#ff6a4d" opacity=".32"/><ellipse cx="138" cy="118" rx="12" ry="8" fill="#ff6a4d" opacity=".32"/><path d="M132 44Q154 56 154 84Q156 156 100 160Q140 140 140 92Q142 62 132 44Z" fill="${sh}"/>
  <path class="flush" d="M46 84Q46 34 100 34T154 84Q156 156 100 160Q44 156 46 84Z" fill="#d8261c"/>
  <g class="eyes"><ellipse cx="76" cy="92" rx="14" ry="13" fill="#fff" stroke="#3a1608" stroke-width="3"/><ellipse cx="124" cy="92" rx="14" ry="13" fill="#fff" stroke="#3a1608" stroke-width="3"/><g class="pup"><circle cx="78" cy="93" r="7" fill="#231512"/><circle cx="122" cy="93" r="7" fill="#231512"/><circle cx="75.500" cy="90" r="2.600" fill="#fff"/><circle cx="119.500" cy="90" r="2.600" fill="#fff"/></g></g>
  <path class="bl" d="M60 74Q74 66 90 73" stroke="${k === 'bob' ? '#5a3524' : k === 'bald' || k === 'scarf' ? '#8f8f8a' : '#231512'}" stroke-width="8" fill="none" stroke-linecap="round"/><path class="br" d="M110 73Q126 66 140 74" stroke="${k === 'bob' ? '#5a3524' : k === 'bald' || k === 'scarf' ? '#8f8f8a' : '#231512'}" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M98 96Q90 114 100 115" stroke="#9c5a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path class="smile" d="M80 132Q100 152 120 132" stroke="#7a1f1a" stroke-width="5" fill="none" stroke-linecap="round"/><path class="frown" d="M82 142Q100 128 118 142" stroke="#7a1f1a" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g class="open"><ellipse cx="100" cy="137" rx="17" ry="12" fill="#5c1210"/><path d="M87 130q13-5 26 0v4H87Z" fill="#fff"/><ellipse cx="100" cy="145" rx="9" ry="4" fill="#e0625a"/></g>${extra}</g>${`<g>${front}</g>`}
  <g class="steam" fill="#fff"><circle cx="24" cy="82" r="10"/><circle cx="12" cy="70" r="7"/><circle cx="176" cy="82" r="10"/><circle cx="188" cy="70" r="7"/></g></svg>`;
}

const SAY = {
  hello: { bay: 'Phòng này {t} cho sinh viên thuê, quét cho sáng sủa nha {m}. Mà sàn {t} mới lau đó!', tu: 'Bác từng đi công trình ba mươi năm. {m} quét sao, bác nhìn là biết liền.', han: 'Chị thích kiểu tường mịn như bên Hàn á em. Loang một chút là chị thấy liền.', nam: 'Bếp ám khói mấy chục năm rồi con. Quét cho bà kỹ kỹ, bà nấu chè cho ăn.', phat: 'Mai anh cưới vợ rồi đó chú em. Tường mà xấu là lên hình cả họ thấy!' },
  floor: ['Trời đất ơi, sàn nhà {t} mới lau!', '{m} quét tường hay quét sàn vậy {m}?', 'Nhỏ tong tỏng ra sàn kìa! Lau liền cho {t}!', 'Gạch bông {t} đặt từ thời ông nội, {m} chấm bi cho nó hả?', 'Vôi khô rồi kỳ mệt nghỉ đó, lau đi!', 'Đi tới đâu trắng tới đó, làm như tuyết rơi vậy!'],
  lem: ['Lem qua chỗ khác rồi kìa {m}!', 'Cái đó {t} đâu có mướn quét!', 'Ủa, {m} quét luôn cái đó chi vậy?', 'Quét tường thôi, đừng quét cả đồ của {t}!', 'Tay run hả {m}? Lem tùm lum rồi!'],
  run: ['Chảy thành dòng kìa! Nhúng gì mà đẫm dữ!', 'Vôi chảy như nến vậy {m} ơi, vuốt lại lẹ!', 'Tường nhà {t} khóc rồi kìa!', 'Gạt bớt vôi vô thành thùng chớ {m}!', 'Vệt đó mà khô là sần sùi, {t} không chịu đâu nha.'],
  fast: ['Quét như đuổi ruồi vậy {m}?', 'Từ từ thôi! Văng đầy nhà rồi!', '{m} múa võ hay quét vôi?', 'Quẹt quẹt cho có vậy hả?'],
  dry: ['Chổi khô queo mà cứ quẹt hoài!', 'Hết vôi rồi {m} ơi, nhúng đi chớ!', 'Quét bằng niềm tin hả {m}?'],
  tacky: ['Lớp dưới chưa khô mà quét đè, nó kéo tróc lên kìa!', 'Gấp gì mà gấp, chờ nó se đã {m}!'],
  peel: ['Đó! Rụng nguyên mảng! Sao không cạo lớp cũ trước?', 'Vôi mới đu theo vôi cũ rớt hết rồi {m} ơi!'],
  straw: ['Cọng đót dính trên tường kìa, tính trồng lúa hả {m}?', 'Chổi rụng lông rồi, gỡ cọng đó ra cho {t}!'],
  prop: ['Trời ơi trúng đồ của {t} rồi!', 'Cái đó {t} mua đắt lắm đó nha!'],
  cat: ['CON MƯỚP CỦA {T}! Nó thành mèo tam thể rồi!', 'Ai cho {m} quét con mèo của {t}!'],
  paw: ['Nó giẫm vôi in chân khắp nhà rồi kìa!'],
  idle: ['Đứng ngó hoài nó tự trắng hả {m}?', '{t} mướn thợ quét, đâu có mướn thợ ngắm.', 'Ngủ gật hả {m}?', 'Bấm điện thoại hay làm đó {m}?'],
  water: ['Xịt dữ vậy, tính nuôi cá hả {m}?', 'Nước chảy ròng ròng kìa!'],
  late: ['Trễ giờ rồi nha! {t} trừ tiền đó!', 'Hẹn mấy giờ xong mà giờ này còn quẹt?'],
  good: ['Ờ, đường chổi này được à nha.', 'Coi cũng ra dáng thợ đó!', 'Đẹp! Cứ vậy mà làm {m}.', 'Chà, tay nghề khá!', 'Đều tay vậy {t} mới yên tâm.'],
  clean: ['Biết lau là tốt. {t} bớt giận chút xíu.', 'Ừ, sạch vậy còn được.'],
  kid: ['Cu Tí! Ai cho sờ vô tường! {m} quét lại chỗ đó giùm {t}.'],
  tea: ['Nghỉ xíu đi {m}, trà đá {t} để đó.', 'Uống nước đi, chờ vôi khô rồi quét tiếp.'],
  quit: ['THÔI! {T} chịu hết nổi rồi! {m} về đi, {t} kêu thợ khác!'],
  inspect: ['Để {t} soi đèn coi nào...', 'Đứng yên đó, {t} rọi từng chỗ một.'],
  i_miss: ['Chỗ này còn lòi tường cũ nè!', 'Chỗ này quét chưa tới, thấy không {m}?'], i_even: ['Chỗ đậm chỗ nhạt, y như da báo!', 'Loang lổ vầy khách tới {t} biết nói sao?'], i_run: ['Vệt chảy sần sùi nè, sờ coi!'],
  i_lem: ['Lem qua đây luôn, trời ơi!'], i_wet: ['Ướt nhẹp! Dính hết tay {t} rồi! Chưa khô mà kêu nghiệm thu?'], i_floor: ['Sàn vầy {t} lau tới Tết chưa xong!'], i_crack: ['Quét dày cộp, nứt chân chim hết rồi!'], i_straw: ['Cọng đót còn dính nguyên nè!'], i_ok: ['Ừm... chỗ này đẹp.', 'Rọi nghiêng vẫn phẳng, được!'],
  end3: ['Đẹp quá trời! Để {t} giới thiệu {m} cho cả xóm!', 'Xuất sắc! Thêm tiền trà nước cho {m} nè.'], end2: ['Được đó. Còn vài chỗ {t} châm chước cho.', 'Tạm hài lòng. Lần sau kỹ hơn chút nha.'], end1: ['Thôi {t} nhận đại, mà trừ tiền nha!', 'Nhìn xa thì cũng... ờ, cũng được.'], end0: ['Vầy mà kêu quét xong hả? Quét lại cho {t}!', '{t} nhắm mắt quét còn đẹp hơn!'],
  r_lau: ['Nói là phải làm đó nha!'], r_art_ok: ['Hahaha! Miệng lưỡi ghê. Thôi làm đi!', 'Trời, nghe cũng có lý... mà sửa đi!'], r_art_no: ['Nghệ thuật cái gì! Trừ tiền bây giờ!', '{t} mướn thợ, không mướn hoạ sĩ!'],
};
const lastSay = {};
function line(key, who) {
  const p = PEOPLE[who], a = SAY[key]; let s = Array.isArray(a) ? a[(lastSay[key] = ((lastSay[key] ?? Math.random() * a.length | 0) + 1) % a.length)] : a[who];
  s = s.replaceAll('{t}', p.t).replaceAll('{m}', p.m).replaceAll('{T}', p.t.toUpperCase());
  return s.replace(/(^|[.!?] )(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase());
}
const KID = `<svg viewBox="-6 -4 132 136" aria-hidden="true"><g stroke="#3a1608" stroke-width="4" stroke-linejoin="round"><path d="M6 86q-3-16 8-28" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M6 86q-3-16 8-28" stroke="#efbd97" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="15" cy="52" r="12" fill="#fdfcf6"/><path d="M18 140Q20 98 60 96T102 140Z" fill="#e2482d"/><circle cx="60" cy="58" r="39" fill="#efbd97"/><path d="M22 52Q26 14 60 15T98 52Q80 36 60 38T22 52Z" fill="#231512"/><path d="M42 76Q60 98 78 76Z" fill="#7a1f1a"/></g><circle cx="46" cy="60" r="6" fill="#231512"/><circle cx="74" cy="60" r="6" fill="#231512"/><circle cx="44" cy="58" r="2" fill="#fff"/><circle cx="72" cy="58" r="2" fill="#fff"/><path d="M56 78h8v6h-8z" fill="#fff"/><circle cx="36" cy="72" r="6" fill="#ff6a4d" opacity=".4"/><circle cx="84" cy="72" r="6" fill="#ff6a4d" opacity=".4"/></svg>`;
