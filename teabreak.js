// Nghỉ trà đá: chuyển sang quán nước vỉa hè (model: blender/tea.py -> assets/tea.glb), chạm ly để uống,
// xem tường khô tới đâu. Tường khô rồi mà còn ngồi thì chủ nhà nhắc, ngồi nữa thì la (nhà đầu chỉ nhắc nhẹ).
// game.js gọi: init / enter (vào nghỉ) / leave (đứng dậy) / tick (mỗi khung lúc nghỉ) / frame (vẽ cảnh).
// Model chưa nạp được thì vẫn nghỉ như cũ, chỉ không có cảnh quán.
window.TeaBreak = (() => {
const $ = id => document.getElementById(id), V = THREE.Vector3;
let G, sim, wipe, pop, say, FX, tone, burst, opts;
let view = false, leaving = false, W3 = null, gltf = null;
const st = { sit: 0, nags: 0, next: 0, lost: 0, dry: false, w0: 0, pct: 0, last: 0, drawT: 0, startle: 0 };

// ---------- chủ nhà nhắc ----------
Object.assign(SAY, {
  tea_soft: ['Tường khô rồi đó {m}. Uống hết ly rồi vô quét tiếp nghen.', '{m} cứ uống thong thả. Vôi khô đẹp rồi, rảnh thì vô nha.', '{t} coi rồi, tường khô trắng tinh. Vô làm tiếp cho {t} nha {m}.', 'Trà có ngon hông {m}? Cây chổi đang đợi đó.'],
  tea_1: ['{m} ơi, vôi khô rồi đó, vô làm tiếp đi.', 'Tường khô queo rồi nè {m}. Hết ly đó thì vô nghen.', 'Khô rồi đó, {t} đợi {m} ở trong này.'],
  tea_2: ['Uống gì mà lâu dữ vậy {m}? Tính uống cạn cả bình hả?', '{t} mướn thợ quét vôi, đâu có mướn thợ uống trà!', 'Ngồi riết cái ghế nó mọc rễ luôn bây giờ!'],
  tea_3: ['Có vô không thì bảo? Tường khô từ đời nào rồi!', 'Trà đá chứ có phải rượu cần đâu mà ngồi cả buổi!', '{m} ngồi thêm chút nữa là {t} tính luôn tiền ghế đó!', 'Ghế nó dính vô quần rồi hay sao hả {m}?'],
  tea_4: ['TRỜI ĐẤT ƠI! Đứng dậy! Đứng dậy liền cho {t}!', '{m} tính xin ngủ lại quán nước luôn hả?', '{t} ra tận nơi xách tai {m} về bây giờ!', 'Uống cho cố vô, lát leo thang lại mắc đi hoài cho coi!'],
});
// mốc (giây ngồi sau khi tường đã khô)
const EASY_AT = [7, 23, 40], HARD_AT = [6, 15, 24];
function nag() {
  const n = st.nags++, easy = G.job.id === 'tro';
  if (easy) { say('tea_soft', 'happy', 3.6); st.next = n < 2 ? EASY_AT[n + 1] : st.sit + 35; return; }
  const k = Math.min(n, 3), mood = ['ok', 'mad', 'mad', 'rage'][k], hurt = [0, 3, 4, 5][k];
  say('tea_' + (k + 1), mood, 3.6);
  if (hurt && st.lost < 15) { // mất chút kiên nhẫn, nhưng uống trà thì không bao giờ tới mức bị đuổi
    const d = Math.min(15 - st.lost, hurt * opts.hurt() * (opts.loa() ? .65 : 1)); st.lost += d; G.pat = Math.max(Math.min(G.pat, 20), G.pat - d);
  }
  st.next = n < 2 ? HARD_AT[n + 1] : st.sit + (n < 6 ? 11 : 18);
  if (k) { st.startle = .9; if (k > 2) FX.bad(); }
}

// ---------- âm thanh ----------
const R = (a, b) => a + Math.random() * (b - a);
const S = {
  clink: (at = 0, n = 3) => { for (let i = 0; i < n; i++) { const f = R(2500, 4200); tone(f, f * .97, .09, .045, 'triangle', at + i * R(.04, .09)); } },
  gulp: () => { for (let i = 0; i < 3; i++) tone(330, 105, .12, .2, 'sine', .42 + i * .24); },
  ahh: () => { burst(850, .45, .09, .9); tone(300, 210, .38, .05, 'sawtooth'); },
  pour: () => { burst(1700, 1.1, .1, 1.6); for (let i = 0; i < 7; i++) tone(520 + i * 90, 700 + i * 100, .1, .035, 'sine', .1 + i * .13); },
  moto: () => { for (let i = 0; i < 16; i++) tone(R(105, 125), 72, .07, .02 + .025 * Math.sin(i / 16 * Math.PI), 'square', i * .085); },
  horn: () => { tone(640, 640, .09, .04, 'square', .35); tone(640, 640, .14, .04, 'square', .5); },
  chirp: () => { for (let i = 0; i < 4; i++) tone(R(2300, 2800), R(3200, 3900), .07, .022, 'sine', i * .11 + (i > 1 ? .12 : 0)); },
  woof: () => { tone(440, 240, .09, .14, 'sawtooth'); tone(400, 210, .11, .12, 'sawtooth', .16); },
};

// ---------- giao diện ----------
function style() {
  const c = document.createElement('style');
  c.textContent = `
#teaWall,#teaBar,#teaHint{display:none}
body.tea #bar,body.tea #load,body.tea #hint{visibility:hidden}
body.tea #tea{top:auto;left:8px;right:8px;bottom:calc(8px + env(safe-area-inset-bottom,0px));margin:auto;max-width:460px;grid-template-columns:minmax(0,1fr);justify-items:stretch;gap:9px}
body.tea #tea .paper{display:grid;grid-template-columns:58px minmax(0,1fr);column-gap:11px;row-gap:3px;align-items:center;text-align:left;padding:8px 11px}
body.tea #tea h2{font-size:22px;grid-column:2}body.tea #tea p{font-size:13.5px;line-height:1.2;grid-column:2;min-height:17px}
body.tea #teaWall{display:block;grid-column:1;grid-row:1/4;width:58px;height:62px;border:3px solid var(--ink);border-radius:8px;background:#8f8264}
body.tea #teaBar{display:block;grid-column:2;position:relative;height:20px;border-radius:10px;border:3px solid var(--ink);background:#2a1005;overflow:hidden}
#teaBar i{position:absolute;inset:0 auto 0 0;background:linear-gradient(#8fd8f0,#3f9fc4);transition:width .3s}#teaBar b{position:absolute;inset:0;display:grid;place-items:center;font-size:12px;line-height:1;font-weight:800;color:#fff;-webkit-text-stroke:3px var(--ink);paint-order:stroke fill}
#teaBar.dry i{background:linear-gradient(#7fe0a0,#2fae5b 60%,#1f8a46)}
body.tea #stopTea{min-height:52px;font-size:25px}body.tea #stopTea.go{animation:pulse 1s infinite}
body.tea #teaHint{display:block;position:absolute;left:0;top:0;pointer-events:none;white-space:nowrap;background:#fff8e2;border:3px solid var(--ink);border-radius:14px;padding:4px 10px 5px;font-size:13px;font-weight:800;box-shadow:0 3px 0 #0005}
body.tea #teaHint::after{content:"";position:absolute;left:50%;top:-11px;margin-left:-8px;border:8px solid transparent;border-top-width:0;border-bottom-color:var(--ink)}
body.tea #teaHint[hidden]{display:none}
body.tea.tea.tea #own.on{visibility:visible}
body.tea #own{top:var(--teaTop,130px);bottom:auto}
body.tea #own:not([data-big]) #face{width:76px}body.tea #own:not([data-big]) .b{max-width:min(calc(100vw - 96px),360px);margin-bottom:8px;font-size:14px;padding:8px 12px}
@media(orientation:landscape) and (max-height:600px){
body.tea #tea{left:auto;right:max(6px,env(safe-area-inset-right,0px));top:6px;bottom:6px;width:164px;margin:0;align-content:end}
body.tea #tea .paper{grid-template-columns:minmax(0,1fr);justify-items:center;text-align:center;padding:7px 8px 9px;row-gap:5px}
body.tea #tea h2,body.tea #tea p,body.tea #teaBar{grid-column:1;justify-self:stretch}body.tea #teaWall{grid-row:auto;width:74px;height:80px}
body.tea #stopTea{font-size:20px;padding-inline:6px;line-height:1.05}
body.tea #own{top:auto;bottom:4px;width:min(40vw,300px)}body.tea #own:not([data-big]) #face{width:70px}body.tea #own:not([data-big]) .b{max-width:220px;font-size:13px;margin-bottom:6px}}
@media(orientation:landscape) and (max-height:340px){body.tea #teaWall{display:none}}
@media(min-width:900px) and (min-height:601px){body.tea #own{top:auto;bottom:14px;width:min(40vw,520px)}}`;
  document.body.append(c);
  const paper = $('tea').querySelector('.paper');
  const cv = document.createElement('canvas'); cv.id = 'teaWall'; cv.width = 52; cv.height = 56; cv.setAttribute('aria-label', 'Bức tường đang khô'); paper.prepend(cv);
  paper.insertAdjacentHTML('beforeend', '<span id="teaBar"><i></i><b></b></span>');
  const h = document.createElement('div'); h.id = 'teaHint'; h.textContent = 'Chạm ly để uống'; h.hidden = true; $('tea').before(h);
}
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
// vẽ lại bức tường thu nhỏ từ mô phỏng: chỗ ướt sẫm và trong, khô thì trắng ra
function drawWall() {
  const c = $('teaWall'), q = c.getContext('2d'), w = c.width, h = c.height, im = q.createImageData(w, h), base = hex(G.job.base[0]), lime = hex(G.job.lime), trim = hex(G.job.trim);
  let wet = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = ((1 - (y + .5) / h) * NY | 0) * NX + ((x + .5) / w * NX | 0), k = (y * w + x) * 4, K = sim.K[i];
    let col = trim;
    if (K !== 1) { const t = cover(sim.D[i] + sim.P[i] * .8), s = clamp(sim.W[i] * 2.5); wet += Math.min(1, sim.W[i]); col = base.map((b, n) => (b + (lime[n] - b) * t) * (1 - .34 * s) + [0, 6, 16][n] * s); }
    im.data[k] = col[0]; im.data[k + 1] = col[1]; im.data[k + 2] = col[2]; im.data[k + 3] = 255;
  }
  q.putImageData(im, 0, 0); return wet;
}
function panel() {
  const wet = drawWall(); if (wet > st.w0) st.w0 = wet;
  const pct = st.dry ? 100 : Math.min(99, Math.round(100 * (1 - wet / Math.max(.001, st.w0)))); st.pct = st.dry ? 100 : Math.max(st.pct, pct);
  const bar = $('teaBar'); bar.firstElementChild.style.width = st.pct + '%'; bar.lastElementChild.textContent = st.dry ? 'Khô rồi!' : `Khô ${st.pct}%`; bar.classList.toggle('dry', st.dry);
}
function labels() {
  const p = $('tea').querySelector('p'), b = $('stopTea'); p.textContent = st.dry ? 'Vô quét tiếp thôi' : 'Ngồi chờ, vôi khô sẽ trắng ra'; b.textContent = st.dry ? 'Đứng dậy quét tiếp' : 'Làm tiếp luôn'; b.classList.toggle('go', st.dry);
}

// ---------- dựng cảnh ----------
function toon() {
  const t = new THREE.DataTexture(new Uint8Array([170, 170, 170, 224, 224, 224, 255, 255, 255]), 3, 1, THREE.RGBFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
  return new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: t });
}
// gộp mọi vật liệu của một node thành một lưới tô theo đỉnh: mỗi node chỉ tốn một lượt vẽ
function merge(root, skip) {
  const P = [], N = [], C = [], I = []; root.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(root.matrixWorld).invert(), m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new V();
  const visit = o => {
    if (o !== root && skip.has(o.name)) return;
    if (o.isMesh) {
      const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, c = o.material.color, base = P.length / 3; m.multiplyMatrices(inv, o.matrixWorld); nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); }
      if (g.index) for (let i = 0; i < g.index.count; i++) I.push(base + g.index.getX(i)); else for (let i = 0; i < p.count; i++) I.push(base + i);
    }
    o.children.forEach(visit);
  };
  visit(root);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); return g;
}
function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t;
}
function signs(s) {
  const font = px => `${px}px Lalezar,"Arial Black",sans-serif`;
  // biển bìa các-tông treo trên cành
  const board = canvas(256, 170, q => {
    q.fillStyle = '#3a1608'; q.fillRect(0, 0, 256, 170); q.fillStyle = '#e8c98a'; q.fillRect(6, 6, 244, 158); q.fillStyle = '#d3b070'; for (let y = 14; y < 160; y += 9) q.fillRect(6, y, 244, 2);
    q.textAlign = 'center'; q.fillStyle = '#b32509'; q.font = font(76); q.fillText('TRÀ ĐÁ', 128, 84); q.fillStyle = '#1d5c63'; q.font = font(34); q.fillText('3k một cốc', 128, 122); q.fillStyle = '#3a1608'; q.font = font(23); q.fillText('Nhân trần · Kẹo lạc', 128, 152);
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(.5, .332), new THREE.MeshBasicMaterial({ map: board })); sign.position.set(-.515, 1.15, -.6); sign.rotation.z = -.04; s.add(sign);
  // bảng hiệu các nhà phía bên kia đường, gộp chung một tấm ảnh
  const list = [[-4.57, 'PHOTOCOPY', '#1f6f9f'], [-3.27, 'CẮT TÓC NAM', '#2f8a5a'], [-2.02, 'SỬA XE · BƠM VÁ', '#b32509'], [-.72, 'PHỞ BÒ GIA TRUYỀN', '#7a2c22'], [.6, 'TẠP HOÁ CÔ BA', '#b4442f'], [1.87, 'BÚN CHẢ', '#28545f'], [3.2, 'MAY ĐO', '#6a3a8a'], [4.5, 'ĐIỆN NƯỚC', '#1d5c63']];
  const geo = new THREE.BufferGeometry(), P = [], U = [], I = [];
  const atlas = canvas(512, 8 * 64, q => list.forEach(([, t, c], i) => {
    const y = i * 64; q.fillStyle = c; q.fillRect(0, y, 512, 64); q.strokeStyle = '#ffe9b0'; q.lineWidth = 4; q.strokeRect(5, y + 5, 502, 54); q.fillStyle = '#fff6dc'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = font(42); q.fillText(t, 256, y + 36, 480);
  }));
  list.forEach(([x], i) => {
    const w = 1.02, h = .2, y = 1.27, z = -4.99, k = i * 4;
    P.push(x - w / 2, y - h / 2, z, x + w / 2, y - h / 2, z, x + w / 2, y + h / 2, z, x - w / 2, y + h / 2, z);
    const v1 = 1 - (i + 1) / 8, v2 = 1 - i / 8; U.push(0, v1, 1, v1, 1, v2, 0, v2); I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setIndex(I);
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: atlas })));
  // chữ sơn trên mặt đường trước quán
  const stencil = canvas(256, 64, q => { q.fillStyle = 'rgba(178,37,9,.72)'; q.textAlign = 'center'; q.font = font(40); q.fillText('CẤM ĐỂ XE', 128, 46); });
  const st1 = new THREE.Mesh(new THREE.PlaneGeometry(.64, .16), new THREE.MeshBasicMaterial({ map: stencil, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); st1.rotation.x = -Math.PI / 2; st1.position.set(-1.25, .004, -.55); s.add(st1);
}
function glass(s) {
  const g = new THREE.Group(), std = (c, o, e = {}) => new THREE.MeshPhongMaterial({ color: c, transparent: o < 1, opacity: o, shininess: 90, specular: 0x999999, ...e });
  const add = (geo, m, y = 0, order = 0) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.renderOrder = order; g.add(o); return o; };
  add(new THREE.CylinderGeometry(.047, .045, .014, 20), std(0xcfeeea, .85), .007);
  const tea = add(new THREE.CylinderGeometry(1, .9, 1, 20), std(0xc98a1c, .9, { emissive: 0x3a2200 }), 0, 1);
  const top = add(new THREE.CircleGeometry(1, 20), std(0xf0c050, .95, { emissive: 0x4a3000 }), 0, 2); top.rotation.x = -Math.PI / 2;
  const ice = [[-.018, .012, .4], [.02, -.006, 1.3], [-.002, -.022, 2.4]].map(([x, z, a]) => { const o = add(new THREE.BoxGeometry(.034, .034, .034), std(0xf2fbff, .72, { emissive: 0x33444a, depthWrite: false }), 0, 3); o.position.set(x, 0, z); o.rotation.set(a, a * 2, a * .7); o.userData = { a, x, z }; return o; });
  add(new THREE.CylinderGeometry(.057, .048, .168, 24, 1, true), std(0xe4f8f6, .24, { side: THREE.DoubleSide, depthWrite: false }), .09, 4);
  const rim = add(new THREE.TorusGeometry(.057, .0042, 6, 28), std(0xf4ffff, .9), .174, 5); rim.rotation.x = Math.PI / 2;
  const hl = add(new THREE.PlaneGeometry(.011, .13), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .55, depthWrite: false }), .095, 6); hl.position.x = -.028; hl.position.z = .048; hl.rotation.y = -.5;
  const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(.0042, 6, 4), std(0xffffff, .75), 14), m = new THREE.Matrix4();
  for (let i = 0; i < 14; i++) { const a = -1.3 + (i * .618 % 1) * 2.6, y = .025 + (i * .381 % 1) * .12, r = .0495 + (y / .168) * .0085; m.makeTranslation(Math.sin(a) * r, y, Math.cos(a) * r); drops.setMatrixAt(i, m); }
  drops.renderOrder = 7; g.add(drops); s.add(g);
  return { g, tea, top, ice };
}
function build() {
  const s = new THREE.Scene(); s.background = new THREE.Color('#9fd2ea');
  const cam = new THREE.PerspectiveCamera(40, 1, .1, 40);
  s.add(new THREE.HemisphereLight(0xfff4e2, 0x8a745c, .74)); const sun = new THREE.DirectionalLight(0xffe4b8, .62); sun.position.set(-1.8, 3.2, 2.6); s.add(sun);
  { // trời chiều: xanh phía trên, vàng ấm phía chân trời
    const g = new THREE.PlaneGeometry(40, 14, 1, 4), p = g.attributes.position, c = [], a = new THREE.Color(), lo = new THREE.Color('#ffe2b4').convertSRGBToLinear(), hi = new THREE.Color('#6fb6e4').convertSRGBToLinear();
    for (let i = 0; i < p.count; i++) { a.copy(lo).lerp(hi, clamp((p.getY(i) + 3) / 5)); c.push(a.r, a.g, a.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const sky = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true })); sky.position.set(0, 3.5, -9); s.add(sky);
  }
  const src = {}; for (const o of gltf.children) src[o.name] = o;
  const mat = toon(), line = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*.0046,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(.2,.085,.04,1.);}' });
  const skip = new Set(['pt_eyes', 'pt_eyes_happy', 'pt_mouth', 'pt_mouth_open']);
  const mk = (name, parent = s, outline = true) => {
    const node = src[name] || gltf.getObjectByName(name), m = new THREE.Mesh(merge(node, skip), mat); m.position.copy(node.position); m.frustumCulled = false;
    if (outline) { const e = new THREE.Mesh(m.geometry, line); e.frustumCulled = false; m.add(e); }
    parent.add(m); return m;
  };
  const o = { s, cam, static: mk('tea_static', s, false), body: mk('pt_body'), head: mk('pt_head') };
  for (const [k, n] of [['eyes', 'pt_eyes'], ['happy', 'pt_eyes_happy'], ['mouth', 'pt_mouth'], ['open', 'pt_mouth_open']]) { o[k] = mk(n, o.head, false); o[k].position.set(0, 0, 0); }
  // mắt chớp quanh đúng tâm mắt
  o.eyes.geometry.computeBoundingBox(); { const b = o.eyes.geometry.boundingBox, cy = (b.min.y + b.max.y) / 2; o.eyes.geometry.translate(0, -cy, 0); o.eyes.position.y = cy; }
  for (const k of ['upper_r', 'fore_r', 'upper_l', 'fore_l']) o[k] = mk('pt_' + k);
  o.sbody = mk('sl_body'); o.shead = mk('sl_head'); o.sarm = mk('sl_arm'); o.kettle = mk('kettle'); o.dog = mk('dog'); o.bike = mk('bike');
  o.kettle.position.set(...KETTLE); o.dog.position.set(.56, 0, .17); o.dog.rotation.y = .18; o.bike.visible = false;
  o.glass = glass(s); o.glass.g.position.set(...GLASS);
  o.stream = new THREE.Mesh(new THREE.CylinderGeometry(.007, .005, 1, 6), new THREE.MeshBasicMaterial({ color: 0xd89a2a, transparent: true, opacity: .85 })); o.stream.visible = false; s.add(o.stream);
  { // bóng đổ tròn mờ dưới chân, một lượt vẽ
    const t = canvas(64, 64, q => { const g = q.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(40,20,8,.5)'); g.addColorStop(.7, 'rgba(40,20,8,.28)'); g.addColorStop(1, 'rgba(40,20,8,0)'); q.fillStyle = g; q.fillRect(0, 0, 64, 64); });
    const list = o.blobs = [[0, -.14, .75, .62], [.66, -.36, .95, .6], [.86, -.72, .55, .5], [-.57, -.07, .4, .34], [-.66, .32, .46, .4], [1.14, -.14, .44, .34], [.54, .17, .52, .34], [-.82, -.72, .9, .7], [1.62, -1.2, 1, .4], [-1.45, -1.05, .6, .45], [0, -3, 1, .42]];
    const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); o.shadow = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }), list.length); o.shadow.frustumCulled = false;
    const m = new THREE.Matrix4(); list.forEach(([x, z, w, d], i) => { m.makeScale(w, 1, d).setPosition(x, .0025 + i * .0001, z); o.shadow.setMatrixAt(i, m); }); s.add(o.shadow);
  }
  { // lá rụng lửng lơ
    const g = new THREE.CircleGeometry(.028, 6); o.leaves = [0, 1, 2].map(i => { const l = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: ['#d9952c', '#8a9a3a', '#c4622a'][i], side: THREE.DoubleSide })); l.scale.y = .55; l.userData.t = i * 2.3; s.add(l); return l; });
  }
  signs(s);
  return o;
}

// ---------- hoạt cảnh ----------
const GLASS = [-.115, .361, .135], KETTLE = [.45, .42, -.37], DOWN = new V(0, -1, 0);
const SH = { r: new V(-.158, .622, -.212), l: new V(.158, .622, -.212) }, L1 = .186, L2 = .206;
const KNEE = { r: new V(-.19, .475, .01), l: new V(.19, .475, .01) };
const tA = new V(), tB = new V(), tC = new V(), tD = new V(), pole = new V(), handR = new V(), handL = new V();
function arm(up, fore, shoulder, target, side) { // khớp vai - khuỷu cho bàn tay tới đúng chỗ
  const d = tA.copy(target).sub(shoulder), len = clamp(d.length(), Math.abs(L1 - L2) + .02, L1 + L2 - .002); d.normalize();
  const a = (L1 * L1 - L2 * L2 + len * len) / (2 * len), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  pole.set(side * 1, -.55, -.25); pole.addScaledVector(d, -pole.dot(d)).normalize();
  const elbow = tB.copy(shoulder).addScaledVector(d, a).addScaledVector(pole, h);
  up.position.copy(shoulder); up.quaternion.setFromUnitVectors(DOWN, tC.copy(elbow).sub(shoulder).normalize());
  fore.position.copy(elbow); fore.quaternion.setFromUnitVectors(DOWN, tD.copy(shoulder).addScaledVector(d, len).sub(elbow).normalize());
}
const A = { t: 0, sip: -1, fill: -1, level: 1, from: 1, happy: 0, blink: 2, bike: 6, dir: 1, chirp: 3, dog: 0, chat: 0, enter: 0, talked: 0 };
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
function drink() {
  if (A.sip >= 0 || A.fill >= 0) return;
  if (A.level < .1) { A.fill = 0; A.from = A.level; S.pour(); S.clink(1.3); point('Rót thêm ly nữa'); return; }
  A.sip = 0; A.from = A.level; A.drank = true; $('teaHint').hidden = true; S.clink(0, 2); S.gulp();
}
function point(text, y = .66) { const [a, b] = project(GLASS[0], y, GLASS[2]); pop(text, a, b, 'gold'); }
const P = new V();
function project(x, y, z) { P.set(x, y, z).project(W3.cam); return [(P.x + 1) / 2 * G.sc.W, (1 - P.y) / 2 * G.sc.Hh]; }
function ppm() { const [a] = project(0, .5, 0), [b] = project(1, .5, 0); return b - a; }
function tap(e) {
  if (!view || leaving || G.state !== 'break') return;
  const x = e.clientX, y = e.clientY, k = ppm(), near = (p, r) => { const [a, b] = project(p[0], p[1], p[2]); return Math.hypot(x - a, (y - b) * .85) < Math.max(34, k * r); };
  const g = W3.glass.g.position;
  if (near([g.x, g.y + .09, g.z], .14)) return drink();
  if (near([.56, .09, .17], .17)) { A.dog = 1; S.woof(); const [a, b] = project(.56, .3, .17); pop('Gâu!', a, b); return; }
  if (near([.84, .82, -.72], .2)) { const [a, b] = project(.7, 1.05, -.72); pop(['Trà mới pha đó!', 'Ăn kẹo lạc không?', 'Nắng này uống trà là nhất!', 'Quét vôi cực hông?'][A.chat++ % 4], a, b, 'gold'); tone(520, 640, .1, .08, 'triangle'); tone(660, 560, .12, .08, 'triangle', .12); return; }
  if (near([0, .86, -.2], .15)) { A.happy = 1.1; tone(380, 520, .12, .08, 'triangle'); }
}
function animate(dt) {
  const o = W3, t = (A.t += dt);
  st.startle = Math.max(0, (st.startle || 0) - dt);
  // thợ: tay cầm ly đưa lên uống, rót thêm
  const g = o.glass.g; let lift = 0, open = false, happy = false, tilt = 0;
  handR.copy(KNEE.r); handL.copy(KNEE.l); g.position.set(...GLASS); g.rotation.set(0, 0, 0);
  const grip = tC.set(GLASS[0] - .056, GLASS[1] + .075, GLASS[2]).clone(), mouth = new V(0, .7, .085);
  if (A.sip >= 0) {
    const u = (A.sip += dt);
    if (u < .25) handR.lerp(grip, ease(u / .25));
    else if (u < 1.55) {
      lift = u < .55 ? ease((u - .25) / .3) : u < 1.2 ? 1 : 1 - ease((u - 1.2) / .35); tilt = lift * (.62 + .22 * ease((u - .55) / .6));
      g.position.lerp(mouth, lift); g.position.y += Math.sin(lift * Math.PI) * .03; g.rotation.x = -tilt;
      handR.set(-.056, .075, 0).applyEuler(g.rotation).add(g.position);
      if (u > .55 && u < 1.2) { happy = true; A.level = A.from - .25 * ease((u - .55) / .65); }
      open = lift > .7;
    } else if (u < 1.85) { handR.copy(grip).lerp(KNEE.r, ease((u - 1.55) / .3)); happy = true; }
    if (A.sip >= 1.55 && u - dt < 1.55) { S.clink(0, 3); S.ahh(); A.happy = 1.2; point(A.level < .1 ? 'Khàaa! Cạn ly' : 'Khàaa!', .98); }
    if (u >= 1.85) { A.sip = -1; A.level = Math.max(0, Math.round(A.level * 4) / 4); }
  }
  o.stream.visible = false; o.kettle.position.set(...KETTLE); o.kettle.rotation.set(0, 0, 0);
  if (A.fill >= 0) {
    const u = (A.fill += dt), go = u < .55 ? ease(u / .55) : u < 1.45 ? 1 : 1 - ease((u - 1.45) / .5);
    tA.set(GLASS[0] + .2, GLASS[1] + .2, GLASS[2] - .01); o.kettle.position.lerp(tA, go); o.kettle.position.y += Math.sin(go * Math.PI) * .12; o.kettle.rotation.z = .72 * ease((go - .6) / .4);
    handL.set(.055, .16, .02).applyEuler(o.kettle.rotation).add(o.kettle.position);
    if (u > .55 && u < 1.45) {
      A.level = A.from + (1 - A.from) * ease((u - .55) / .9);
      const tip = tA.set(-.14, .128, 0).applyEuler(o.kettle.rotation).add(o.kettle.position), y0 = GLASS[1] + .02 + A.level * .13, len = tip.y - y0;
      if (len > 0) { o.stream.visible = true; o.stream.position.set(tip.x - .004, y0 + len / 2, tip.z); o.stream.scale.y = len; }
    }
    if (u >= 1.95) { A.fill = -1; A.level = 1; }
  }
  if (st.startle > 0) happy = false;
  A.happy = Math.max(0, A.happy - dt); if (A.happy > 0) happy = true;
  arm(o.upper_r, o.fore_r, SH.r, handR, -1); arm(o.upper_l, o.fore_l, SH.l, handL, 1);
  // đầu: ngó nghiêng, chớp mắt, giật mình khi bị la
  const jump = st.startle > 0 ? Math.sin((.9 - st.startle) * 24) * st.startle * .05 : 0;
  o.head.position.set(0, .71 + Math.sin(t * 2.1) * .003 + Math.abs(jump), -.215);
  o.head.rotation.set(-lift * .2 + (happy && !lift ? .06 : 0), st.startle > 0 ? -.35 * ease(st.startle / .9) : Math.sin(t * .45) * .16 * (1 - lift), Math.sin(t * .8) * .04 + jump);
  if ((A.blink -= dt) < 0) A.blink = R(2, 4.5);
  o.eyes.visible = !happy; o.happy.visible = happy; o.eyes.scale.setScalar(st.startle > 0 ? 1.3 : 1); if (A.blink < .12 && st.startle <= 0) o.eyes.scale.y = .15;
  o.open.visible = open || st.startle > 0; o.mouth.visible = !o.open.visible;
  // ly: mực trà, đá nổi
  const G3 = o.glass, L = A.level, h = Math.max(.004, L * .13); G3.tea.visible = G3.top.visible = L > .02;
  const rt = .047 + h / .168 * .008; G3.tea.scale.set(rt, h, rt); G3.tea.position.y = .016 + h / 2; G3.top.scale.setScalar(rt * .995); G3.top.position.y = .0168 + h;
  G3.ice.forEach((c, i) => { const u = c.userData, wob = A.sip >= 0 || A.fill >= 0 ? 1 : .15; c.position.set(u.x + Math.sin(t * 9 + i * 2) * .004 * wob, Math.max(.033 + (i === 2 ? .012 : 0), .016 + h - .008 + Math.sin(t * 2 + i * 2.1) * .004 - (i === 2 ? .016 : 0)), u.z); c.rotation.y = u.a * 2 + Math.sin(t * .7 + i) * .3 * wob + t * .05; });
  // cô bán nước phe phẩy quạt, thỉnh thoảng ngó qua
  const fan = Math.sin(t * .4) > -.45 ? 1 : .12; o.sarm.rotation.set(Math.sin(t * 7) * .09 * fan, 0, Math.sin(t * 7 + .6) * .16 * fan);
  o.shead.rotation.set(Math.sin(t * .9) * .03, -.3 + Math.sin(t * .33) * .3, st.startle > 0 ? Math.sin(t * 20) * .05 : 0);
  // con Vàng thở, bị chọc thì nhỏm dậy
  A.dog = Math.max(0, A.dog - dt * 1.6); o.dog.scale.set(1, 1 + Math.sin(t * 2.4) * .045 + A.dog * .12, 1); o.dog.position.y = Math.sin(A.dog * Math.PI) * .07;
  // xe máy chạy ngang
  if ((A.bike -= dt) < 0 && !o.bike.visible) { o.bike.visible = true; A.dir = -A.dir; o.bike.position.set(-5 * A.dir, -.085, A.dir > 0 ? -2.75 : -3.45); o.bike.rotation.y = A.dir > 0 ? 0 : Math.PI; S.moto(); if (Math.random() < .5) S.horn(); }
  const M = tMat; if (o.bike.visible) { o.bike.position.x += A.dir * 2.3 * dt; o.bike.position.y = -.085 + Math.abs(Math.sin(t * 17)) * .008; if (Math.abs(o.bike.position.x) > 5.1) { o.bike.visible = false; A.bike = R(7, 14); } }
  M.makeScale(o.bike.visible ? 1 : 0, 1, o.bike.visible ? .4 : 0).setPosition(o.bike.position.x, -.08, o.bike.position.z); o.shadow.setMatrixAt(o.blobs.length - 1, M); o.shadow.instanceMatrix.needsUpdate = true;
  if ((A.chirp -= dt) < 0) { A.chirp = R(5, 11); S.chirp(); }
  for (const l of o.leaves) { let u = (l.userData.t += dt * .16); if (u > 7) u = l.userData.t = 0; const k = Math.min(1, u / 5.5), i = o.leaves.indexOf(l); l.position.set(-.95 + i * .55 + k * .5 + Math.sin(u * 2.3) * .14, Math.max(.008, 2.1 * (1 - k)), -.45 + i * .25); l.rotation.set(k < 1 ? u * 2 : -Math.PI / 2, k < 1 ? u * 1.3 : 0, k < 1 ? u : i); }
}
const tMat = new THREE.Matrix4();

// ---------- máy quay: vùng trống giữa bảng thông tin và thẻ trà đá luôn chứa đủ người thợ, cái ly và quán ----------
const CORE = { x0: -.66, x1: .82, y0: -.15, y1: 1.24 }; // y0 âm: chừa chỗ cho bàn chân và con Vàng ở gần máy quay
let lay = '';
function layout() {
  const sc = G.sc, W = sc.W, H = sc.Hh, land = W > H && H <= 600, hud = $('hud'), tea = $('tea');
  const hudB = hud.hidden ? 0 : $('time').offsetTop + $('time').offsetHeight, key = [W, H, hudB, tea.offsetTop, tea.offsetLeft, $('patn').offsetTop].join();
  const e = ease(A.enter), cam = W3.cam; if (key === lay && A.enter >= 1) return; lay = key;
  const cw = CORE.x1 - CORE.x0, ch = CORE.y1 - CORE.y0; let ppm, fx, fy;
  if (land) {
    const left = hud.offsetLeft + hud.offsetWidth, right = tea.hidden ? W - 176 : tea.offsetLeft;
    ppm = Math.min((right - left) / cw, H * .97 / ch); fx = (left + right) / 2; fy = H / 2 + Math.max(0, H - ch * ppm) * .2;
  } else {
    const top = Math.max(hudB, $('quit').offsetTop + $('quit').offsetHeight) + 2, bot = tea.hidden ? H - 150 : tea.offsetTop - 2;
    ppm = Math.min(W * .99 / cw, (bot - top) / ch, H * .62 / ch); const slack = Math.max(0, bot - top - ch * ppm);
    fx = W / 2; fy = top + ch * ppm / 2 + slack * (H > W ? .66 : .5);
    document.body.style.setProperty('--teaTop', Math.round(top) + 'px');
  }
  const mx = (CORE.x0 + CORE.x1) / 2, my = (CORE.y0 + CORE.y1) / 2, d = 3.25 + (1 - e) * 1.2, pitch = .235 + (1 - e) * .1;
  cam.position.set(mx - .12 - (1 - e) * .6, my + Math.sin(pitch) * d, Math.cos(pitch) * d); cam.lookAt(mx, my, -.05);
  cam.fov = clamp(2 * Math.atan(H / 2 / (ppm * d)) * 57.29578, 12, 75); cam.aspect = W / H; cam.setViewOffset(W, H, W / 2 - fx, H / 2 - fy, W, H); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
}
function teardown() {
  view = leaving = false; document.body.classList.remove('tea'); $('teaHint').hidden = true;
  if (G.state !== 'break' && G.state !== 'help') $('tea').hidden = true; // "Học lại từ đầu" mở lúc đang nghỉ không đi qua endBreak
}

// ---------- game.js gọi ----------
function init(o) {
  ({ G, sim, wipe, pop, say, FX, tone, burst } = opts = o);
  style();
  $('gl').addEventListener('pointerdown', tap);
  if (THREE.GLTFLoader) new THREE.GLTFLoader().load('assets/tea.glb', g => { gltf = g.scene; }, null, e => console.warn('Không nạp được assets/tea.glb', e?.message || ''));
}
function ready() {
  if (W3) return true; if (!gltf) return false;
  try { W3 = build(); } catch (e) { console.warn('tea', e); gltf = null; return false; }
  return true;
}
function show() { view = true; lay = ''; A.enter = 0; document.body.classList.add('tea'); $('teaHint').hidden = !!A.drank; }
function enter() {
  Object.assign(st, { sit: 0, nags: 0, lost: 0, dry: false, w0: 0, pct: 0, last: performance.now(), drawT: 0, startle: 0 });
  st.next = (G.job.id === 'tro' ? EASY_AT : HARD_AT)[0];
  Object.assign(A, { sip: -1, fill: -1, level: 1, happy: 0, bike: R(2.5, 5), drank: false });
  leaving = false; labels(); panel();
  if (!ready()) return;
  document.body.classList.add('tea');
  wipe(() => { if (G.state === 'break' || G.state === 'help') { show(); S.clink(.25, 4); } else if (!view) document.body.classList.remove('tea'); });
}
function leave() {
  if (!view) { document.body.classList.remove('tea'); return; }
  leaving = true; $('teaHint').hidden = true; wipe(() => { if (leaving) teardown(); });
}
// gọi mỗi khung trong lúc nghỉ; trả về số phút đồng hồ trong game trôi thêm
function tick() {
  const now = performance.now(), rd = Math.min(.5, (now - st.last) / 1000); st.last = now;
  const dry = sim.prog.wet < .004;
  if (dry && !st.dry) { st.dry = true; labels(); panel(); FX.good(); pop('Tường khô rồi!', innerWidth / 2, innerHeight * .42, 'gold'); }
  if ((st.drawT -= rd) <= 0) { st.drawT = .25; panel(); }
  if (!st.dry) return .2;
  st.sit += rd; if (st.sit >= st.next) nag();
  return G.job.id === 'tro' ? 0 : rd; // khô rồi còn ngồi: nhà đầu đứng giờ, nhà sau mỗi giây là một phút
}
function frame(dt) {
  if (!leaving) {
    if (G.state !== 'break' && !(G.state === 'help' && view)) { if (view || document.body.classList.contains('tea')) teardown(); return false; }
    if (!view) { if (!ready() || document.body.classList.contains('tea')) return false; show(); } // model nạp xong giữa lúc đang nghỉ
  }
  if (!view) return false;
  if (A.enter < 1) A.enter = Math.min(1, A.enter + dt * 1.1);
  if (G.state !== 'help') animate(dt);
  layout();
  const h = $('teaHint'); if (!h.hidden) { const g = W3.glass.g.position, [a, b] = project(g.x, g.y - .03, g.z); h.style.transform = `translate(${Math.round(clamp(a - h.offsetWidth / 2, 4, innerWidth - h.offsetWidth - 4))}px,${Math.round(b + 12 + Math.sin(A.t * 5) * 3)}px)`; }
  G.sc.r.render(W3.s, W3.cam); return true;
}
return { init, enter, leave, tick, frame, project: (x, y, z) => project(x, y, z), get info() { return { view, leaving, ...st, level: A.level, sip: A.sip, fill: A.fill, sipping: A.sip >= 0, filling: A.fill >= 0, ppm: W3 && view ? ppm() : 0, glass: W3 && view ? project(W3.glass.g.position.x, W3.glass.g.position.y + .09, W3.glass.g.position.z) : null }; } };
})();
