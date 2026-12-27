// Chi tiết tường nhà: lớp tường cũ (quét đè được), vách hai bên, và đồ gá trên cửa / cửa sổ / ổ điện.
function seeded(s) { let a = s * 9973 + 17; return (lo = 1, hi) => { a = (a * 16807) % 2147483647; const u = a / 2147483647; return hi === undefined ? u * lo : lo + u * (hi - lo); }; }

function blobPath(q, x, y, r, R, rough = .35, squash = 1) { // đường viền mảng loang, méo ngẫu nhiên
  let first = 0;
  q.beginPath();
  for (let i = 0; i <= 26; i++) {
    const a = i / 26 * 6.283, k = i === 26 ? first : r * (1 + R(-rough, rough)), px = x + Math.cos(a) * k, py = y + Math.sin(a) * k * squash;
    if (!i) { first = k; q.moveTo(px, py); } else q.lineTo(px, py);
  }
  q.closePath();
}

// vữa bong lòi gạch
function brickHole(q, x, y, r, R) {
  q.save();
  blobPath(q, x, y, r * 1.22, R, .22, .8); q.fillStyle = 'rgba(196,184,160,.95)'; q.fill();           // lớp vữa lót
  blobPath(q, x, y, r, R, .3, .78); q.save(); q.clip();
  q.fillStyle = '#8f877a'; q.fillRect(x - r * 2, y - r * 2, r * 4, r * 4);                            // mạch hồ
  const bw = 46, bh = 19;
  for (let row = -6; row <= 6; row++) for (let col = -5; col <= 5; col++) {
    const bx = x + col * (bw + 4) + (row & 1 ? bw / 2 : 0), by = y + row * (bh + 4), t = R(-14, 14);
    q.fillStyle = `rgb(${168 + t},${84 + t * .6},${58 + t * .4})`; q.fillRect(bx, by, bw, bh);
    q.fillStyle = 'rgba(255,225,200,.22)'; q.fillRect(bx, by, bw, 3); q.fillStyle = 'rgba(50,20,10,.35)'; q.fillRect(bx, by + bh - 3, bw, 3);
    for (let i = 0; i < 9; i++) { q.fillStyle = R() < .5 ? 'rgba(70,30,20,.4)' : 'rgba(230,190,160,.35)'; q.fillRect(bx + R(bw), by + R(bh), R(1, 3), R(1, 3)); }
  }
  const g = q.createLinearGradient(0, y - r, 0, y); g.addColorStop(0, 'rgba(30,18,8,.55)'); g.addColorStop(1, 'rgba(30,18,8,0)'); q.fillStyle = g; q.fillRect(x - r * 2, y - r, r * 4, r);
  q.restore(); q.restore();
}

// sơn tróc: mảng sáng màu hơn, có mép cong đổ bóng
function peel(q, x, y, r, R, color, rough = .3) {
  const s = R(1, 1000) | 0;
  q.save(); q.translate(2.5, 3.5); blobPath(q, x, y, r, seeded(s), rough, .7); q.fillStyle = 'rgba(45,32,18,.4)'; q.fill(); q.restore();
  blobPath(q, x, y, r, seeded(s), rough, .7); q.fillStyle = color; q.fill();
  q.strokeStyle = 'rgba(255,250,232,.4)'; q.lineWidth = 1.6; q.stroke();
  for (let i = 0; i < r * 1.5; i++) { q.fillStyle = 'rgba(80,66,46,.25)'; q.fillRect(x + R(-r, r) * .6, y + R(-r, r) * .4, R(1, 2.6), R(1, 2.6)); }
}

function waterStain(q, x, y, r, R) {
  for (let i = 3; i >= 1; i--) {
    const s = R(1, 1000) | 0;
    blobPath(q, x, y, r * i / 3, seeded(s), .2, .72); q.fillStyle = 'rgba(132,100,48,.085)'; q.fill();
    q.strokeStyle = 'rgba(105,74,30,.3)'; q.lineWidth = 2.2; q.stroke();
  }
  for (let i = 0; i < 4; i++) { // vệt nước chảy xuống
    let px = x + R(-r, r) * .5, py = y + r * .4; q.strokeStyle = 'rgba(105,76,34,.22)'; q.lineWidth = R(2, 5); q.beginPath(); q.moveTo(px, py);
    for (let k = 0; k < 6; k++) q.lineTo(px += R(-3, 3), py += R(10, 24)); q.stroke();
  }
}

function crack(q, x, y, ang, len, width, R, depth = 0) {
  q.strokeStyle = 'rgba(48,35,22,.62)';
  for (let i = 0; i < len; i++) {
    const nx = x + Math.cos(ang) * 9, ny = y + Math.sin(ang) * 9;
    q.lineWidth = width * (1 - i / len * .8); q.beginPath(); q.moveTo(x, y); q.lineTo(nx, ny); q.stroke();
    q.strokeStyle = 'rgba(255,245,220,.28)'; q.lineWidth = .9; q.beginPath(); q.moveTo(x + 1.6, y + 1); q.lineTo(nx + 1.6, ny + 1); q.stroke(); q.strokeStyle = 'rgba(48,35,22,.62)';
    x = nx; y = ny; ang += R(-.55, .55);
    if (depth < 2 && R() < .09) crack(q, x, y, ang + (R() < .5 ? -1 : 1) * R(.6, 1.2), len * .45 | 0, width * .6, R, depth + 1);
  }
}

function nailHole(q, x, y, R, nail) {
  q.fillStyle = 'rgba(205,194,170,.5)'; blobPath(q, x, y, R(3.5, 6), R, .25); q.fill();
  q.fillStyle = '#2c2016'; q.beginPath(); q.arc(x, y, 2.8, 0, 7); q.fill();
  if (nail) {
    q.strokeStyle = 'rgba(40,25,10,.35)'; q.lineWidth = 3; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 9, y + 15); q.stroke();
    q.strokeStyle = '#6e6258'; q.lineWidth = 3; q.beginPath(); q.moveTo(x, y); q.lineTo(x + 3, y - 3); q.stroke();
    q.fillStyle = '#a89a8a'; q.beginPath(); q.arc(x + 3, y - 3, 3.4, 0, 7); q.fill();
  }
}

function tapeBit(q, x, y, ang, R) {
  q.save(); q.translate(x, y); q.rotate(ang); q.fillStyle = 'rgba(214,178,98,.72)'; q.beginPath(); q.moveTo(-22, -8);
  for (const [a, b] of [[22, -8], [19, -3], [23, 2], [20, 8], [-22, 8], [-19, 3], [-23, -2]]) q.lineTo(a, b); q.fill();
  q.fillStyle = 'rgba(255,240,200,.4)'; q.fillRect(-20, -6, 40, 3); q.restore();
}

function cobweb(q, x, y, dx, R) {
  q.strokeStyle = 'rgba(240,238,228,.38)'; q.lineWidth = 1;
  const rays = []; for (let i = 0; i < 6; i++) { const a = i / 5 * 1.45 + .06; rays.push([Math.cos(a) * dx, Math.sin(a)]); }
  for (const [a, b] of rays) { q.beginPath(); q.moveTo(x, y); q.lineTo(x + a * R(75, 105), y + b * R(75, 105)); q.stroke(); }
  for (let r = 18; r < 85; r += 15) { q.beginPath(); rays.forEach(([a, b], i) => { const px = x + a * r, py = y + b * r; if (!i) q.moveTo(px, py); else q.quadraticCurveTo(x + (a + rays[i - 1][0]) * r * .44, y + (b + rays[i - 1][1]) * r * .44, px, py); }); q.stroke(); }
}

// giấy dán cũ rách một góc
function poster(q, x, y, wd, ht, ang, kind, R) {
  q.save(); q.translate(x, y); q.rotate(ang);
  q.fillStyle = 'rgba(40,28,14,.3)'; q.fillRect(5, 7, wd, ht);
  q.beginPath(); q.moveTo(0, 0); q.lineTo(wd, 0); q.lineTo(wd, ht * .62); q.lineTo(wd * .84, ht * .7); q.lineTo(wd * .76, ht * .9); q.lineTo(wd * .6, ht); q.lineTo(0, ht); q.closePath();
  q.fillStyle = '#e4d6ae'; q.fill(); q.save(); q.clip();
  q.textAlign = 'center'; q.fillStyle = '#a8321f';
  if (kind === 'lich') { q.font = '700 22px "Saira Stencil One",sans-serif'; q.fillText('LỊCH 1998', wd / 2, 26); q.fillStyle = '#4a3a28'; q.font = '11px sans-serif'; for (let i = 0; i < 30; i++) q.fillText(i + 1, 18 + (i % 6) * (wd - 36) / 5, 48 + (i / 6 | 0) * 17); }
  else if (kind === 'ca') { q.font = '700 19px "Saira Stencil One",sans-serif'; q.fillText('CA NHẠC', wd / 2, 25); q.fillStyle = '#2f5d63'; q.beginPath(); q.arc(wd / 2, ht * .52, wd * .24, 0, 7); q.fill(); q.fillStyle = '#e4d6ae'; q.beginPath(); q.arc(wd / 2, ht * .48, wd * .1, 0, 7); q.fill(); q.fillRect(wd * .36, ht * .6, wd * .28, ht * .12); q.fillStyle = '#4a3a28'; q.font = '12px sans-serif'; q.fillText('tối thứ bảy', wd / 2, ht - 12); }
  else { q.font = '700 58px sans-serif'; q.fillText('福', wd / 2, ht * .62); q.strokeStyle = '#a8321f'; q.lineWidth = 4; q.strokeRect(7, 7, wd - 14, ht - 14); }
  for (let i = 0; i < 90; i++) { q.fillStyle = 'rgba(120,90,40,.2)'; q.fillRect(R(wd), R(ht), R(1, 4), R(1, 4)); }
  q.restore();
  tapeBit(q, 3, 3, -.7, R); tapeBit(q, wd - 3, 3, .7, R); tapeBit(q, 3, ht - 3, .7, R);
  q.restore();
}

// gọi từ Scene3.baseTex: vẽ mọi thứ cũ kỹ lên tường (300 px = 1 m)
function wallDetail(q, job, w, h) {
  const R = seeded((job.seed || 5) + 3), px = m => m * 300, py = m => h - m * 300;
  const free = (x, y, pad = .12) => !job.objs.some(o => x > o.x - pad && x < o.x + o.w + pad && y > o.y - pad && y < o.y + o.h + pad)
    && !(job.marks || []).some(m => Math.abs(x - m.x - (m.t === 'ghost' ? m.w / 2 : 0)) < (m.t === 'text' ? .7 : .42) && Math.abs(y - m.y) < (m.t === 'text' ? .45 : .34)); // chừa chữ và hình vẽ sẵn
  const spot = (y0, y1, x0 = .15, x1 = 2.45) => { for (let i = 0; i < 40; i++) { const x = R(x0, x1), y = R(y0, y1); if (free(x, y)) return [px(x), py(y)]; } return [px(x0), py(y1)]; };
  q.save(); q.lineCap = 'round'; q.lineJoin = 'round';
  // hạt vữa sần
  for (let i = 0; i < 5200; i++) { const x = R(w), y = R(h), r = R(.6, 2.1); q.fillStyle = 'rgba(52,38,22,.2)'; q.fillRect(x + 1, y + 1.2, r, r); q.fillStyle = 'rgba(255,247,226,.24)'; q.fillRect(x, y, r, r); }
  // vệt bay trét
  for (let i = 0; i < 34; i++) { const x = R(w), y = R(h), a = R(-.5, .5); q.strokeStyle = `rgba(${R() < .5 ? '255,244,216' : '70,52,30'},.1)`; q.lineWidth = R(8, 24); q.beginPath(); q.moveTo(x, y); q.quadraticCurveTo(x + 40, y - 30 * a, x + R(70, 140), y + 60 * a); q.stroke(); }
  for (let i = 0; i < 3; i++) waterStain(q, ...spot(2.2, 2.66), R(46, 92), R);
  brickHole(q, ...spot(.28, .7, .2, 2.4), R(44, 62), R);
  brickHole(q, ...spot(1.9, 2.5, .2, 2.4), R(26, 40), R);
  for (let i = 0; i < 4; i++) crack(q, ...spot(1.4, 2.6), R(.7, 2.4), R(12, 26) | 0, R(1.6, 3), R);
  crack(q, px(R(.3, 2.3)), 4, 1.57, 30, 3, R);
  // nấm mốc và đất bắn chân tường
  for (let i = 0; i < 26; i++) {
    const cx = R(w), cy = h - R(30, 105), n = R(12, 46);
    for (let k = 0; k < n; k++) { const r = R(1.2, 5); q.fillStyle = R() < .7 ? 'rgba(52,62,38,.3)' : 'rgba(30,26,18,.34)'; q.beginPath(); q.arc(cx + R(-30, 30), cy + R(-16, 22), r, 0, 7); q.fill(); }
  }
  for (let i = 0; i < 300; i++) { q.fillStyle = 'rgba(76,50,24,.32)'; q.beginPath(); q.arc(R(w), h - 30 - R() * R() * 90, R(.8, 2.6), 0, 7); q.fill(); }
  for (let i = 0; i < 7; i++) nailHole(q, ...spot(1.25, 2.35), R, i < 3);
  for (let i = 0; i < 2; i++) tapeBit(q, ...spot(1, 2.2), R(-1.2, 1.2), R);
  { const kind = ['lich', 'ca', 'phuc'][(job.seed || 0) % 3], [x, y] = spot(1.35, 2.0, .2, 2.1); poster(q, x - 45, y - 60, 100, 132, R(-.09, .09), kind, R); }
  // vạch đo chiều cao con nít
  { const [x] = spot(.7, 1.1, .2, 2.3); q.strokeStyle = 'rgba(40,40,70,.6)'; q.fillStyle = 'rgba(40,40,70,.75)'; q.font = '15px "Be Vietnam Pro",sans-serif'; q.textAlign = 'left'; q.lineWidth = 2;
    [[.72, 'Tí 3 tuổi'], [.84, '4 tuổi'], [.93, '5 tuổi'], [1.04, 'Tí cao lên!']].forEach(([m, t]) => { q.beginPath(); q.moveTo(x, py(m)); q.lineTo(x + 26, py(m) + R(-2, 2)); q.stroke(); q.fillText(t, x + 30, py(m) + 5); }); }
  // dấu tay, vết dép, ghi số
  { const [x, y] = spot(.9, 1.35); q.fillStyle = 'rgba(70,48,28,.2)'; q.beginPath(); q.ellipse(x, y, 13, 15, 0, 0, 7); q.fill(); for (let i = 0; i < 5; i++) { q.beginPath(); q.ellipse(x - 18 + i * 9, y - 22 - (i % 4 ? 6 : 0), 3.6, 9, (i - 2) * .16, 0, 7); q.fill(); } }
  { const [x, y] = spot(1.3, 1.6); q.fillStyle = 'rgba(30,45,110,.6)'; q.font = 'italic 17px "Be Vietnam Pro",sans-serif'; q.textAlign = 'left'; q.fillText('Gas cô Ba: 38x xxx', x - 40, y); q.fillText('điện T7: 214k', x - 34, y + 22); }
  cobweb(q, 2, 16, 1, R); cobweb(q, w - 2, 16, -1, R);
  // bóng bẩn quanh ổ điện, công tắc
  for (const o of job.objs) if (o.k === 'switch' || o.k === 'outlet') { const cx = px(o.x + o.w / 2), cy = py(o.y + o.h / 2), g = q.createRadialGradient(cx, cy, 8, cx, cy, 62); g.addColorStop(0, 'rgba(58,38,20,.4)'); g.addColorStop(1, 'rgba(58,38,20,0)'); q.fillStyle = g; q.fillRect(cx - 62, cy - 62, 124, 124); }
  q.restore();
}

// vách hai bên: 6 m x 2,8 m, có lớp sơn chân tường
function sideTex(job, seed) {
  const W = 1536, H = 716, [c, q] = cv(W, H), R = seeded(seed), n = makeNoise(seed % 97), m = H / 2.8;
  const base = new THREE.Color(job.side), dado = base.clone().lerp(new THREE.Color(job.trim), .42), id = q.createImageData(W, H), top = H - 1.0 * m;
  for (let y = 0; y < H; y++) {
    const lo = y > top, col = lo ? dado : base, ao = (.7 + .3 * clamp(y / 90)) * (.74 + .26 * clamp((H - y) / 90));
    for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, g = (.86 + .28 * n(x / 46, y / 40) * .9 + (n(x / 7, y / 7) - .5) * .09) * ao; id.data[k] = 255 * col.r * g; id.data[k + 1] = 255 * col.g * g; id.data[k + 2] = 255 * col.b * g; id.data[k + 3] = 255; }
  }
  q.putImageData(id, 0, 0); q.lineCap = 'round'; q.lineJoin = 'round';
  q.fillStyle = 'rgba(60,36,18,.55)'; q.fillRect(0, top - 5, W, 9); q.fillStyle = 'rgba(255,238,200,.5)'; q.fillRect(0, top - 9, W, 3);
  for (let i = 0; i < 4000; i++) { q.fillStyle = R() < .5 ? 'rgba(50,36,20,.2)' : 'rgba(255,246,222,.2)'; q.fillRect(R(W), R(H), R(1, 2.4), R(1, 2.4)); }
  for (let i = 0; i < 6; i++) waterStain(q, R(W), R(30, 190), R(34, 76), R);
  const chip = '#' + base.clone().lerp(new THREE.Color('#d8cdb0'), .6).getHexString();
  for (let i = 0; i < 9; i++) peel(q, R(W), R(60, H - 40), R(8, 26), R, chip, .24);
  for (let i = 0; i < 3; i++) brickHole(q, R(100, W - 100), R(top + 60, H - 70), R(24, 42), R);
  for (let i = 0; i < 6; i++) crack(q, R(W), R(40, 320), R(.6, 2.5), R(10, 22) | 0, R(1.4, 2.4), R);
  for (let i = 0; i < 40; i++) { const cx = R(W), cy = H - R(8, 70); for (let k = 0; k < 22; k++) { q.fillStyle = 'rgba(48,56,34,.28)'; q.beginPath(); q.arc(cx + R(-26, 26), cy + R(-12, 16), R(1, 4), 0, 7); q.fill(); } }
  for (let i = 0; i < 5; i++) nailHole(q, R(W), R(90, 340), R, i < 3);
  for (let i = 0; i < 7; i++) tapeBit(q, R(W), R(140, 420), R(-1, 1), R);
  return tex(c);
}

// thêm chi tiết lên đồ đã gắn sẵn trên tường chính (nằm gọn trong khung của từng món, không đổi luật chơi)
function wallFixtures(job, box, group) {
  const screw = (x, y, z) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(.0048, .0048, .004, 8), new THREE.MeshStandardMaterial({ color: 0x8a8478, roughness: .35, metalness: .7 })); s.rotation.x = Math.PI / 2; s.position.set(x - WALL_W / 2, y, z); group.add(s); };
  for (const o of job.objs) {
    const { x, y, w, h, k } = o;
    if (k === 'outlet' || k === 'switch') {
      box(x - .006, y - .006, w + .012, h + .012, 0, .006, '#cfc9ba', .5);
      screw(x + .012, y + h / 2, .022); screw(x + w - .012, y + h / 2, .022);
    } else if (k === 'door') {
      const lw = (w - .14) / 2;
      for (let i = 0; i < 2; i++) {
        const lx = x + .07 + i * lw + .006, pw = lw - .112;
        for (const [py, ph] of [[.14, .5], [.76, .5], [1.38, h - 1.62]]) if (ph > .1) {   // phào quanh từng ô
          const bx = lx + .05, by = y + py;
          for (const [a, b, c, d] of [[bx - .012, by - .012, pw + .024, .012], [bx - .012, by + ph, pw + .024, .012], [bx - .012, by, .012, ph], [bx + pw, by, .012, ph]]) box(a, b, c, d, .03, .02, o.c, .9);
          box(bx + .03, by + .03, pw - .06, ph - .06, .04, .006, o.c, .8);
        }
      }
      for (const hy of [.22, 1.0, h - .28]) for (const hx of [x + .062, x + w - .082]) { box(hx, y + hy, .02, .11, .05, .012, '#8b7a52', .9); screw(hx + .01, y + hy + .025, .065); screw(hx + .01, y + hy + .085, .065); }
      box(x + w / 2 + .03, y + .9, .045, .2, .033, .008, '#b8963f', 1); box(x + w / 2 + .047, y + .925, .011, .03, .04, .003, '#20140a', .2);
      box(x + .02, y + h - .012, w - .04, .012, .055, .02, o.c2, .6); box(x, y, w, .028, 0, .08, '#5a4632', .4);
      const knob = new THREE.Mesh(new THREE.SphereGeometry(.02, 12, 10), new THREE.MeshStandardMaterial({ color: 0xc9a24a, metalness: .8, roughness: .3 })); knob.position.set(x + w / 2 - .05 - WALL_W / 2, y + 1, .07); group.add(knob);
    } else if (k === 'window') {
      box(x - .03, y - .045, w + .06, .03, 0, .075, o.c, .8);                                   // bệ cửa
      for (const f of [.34, .67]) box(x + .05, y + h * f, w - .1, .012, .022, .012, '#5f6568', .8); // song ngang
      for (let i = 1; i < 6; i++) for (const f of [.2, .5, .8]) { const d = new THREE.Mesh(new THREE.TorusGeometry(.022, .0042, 6, 4), new THREE.MeshStandardMaterial({ color: 0x565c60, roughness: .4, metalness: .6 })); d.position.set(x + w * i / 6 - WALL_W / 2, y + h * f, .03); group.add(d); }
      box(x - .01, y + h - .005, w + .02, .014, .055, .016, '#8b7a52', .9);                     // thanh treo rèm
      const cloth = job.id === 'ngu' ? '#d9687a' : '#7fa6a0';
      for (const [sx, dir] of [[x + .045, 1], [x + w - .045, -1]]) for (let i = 0; i < 4; i++) { const t = .034, hh = h * (.94 - i * .025); box(sx + dir * i * t - t / 2, y + h - hh, t * 1.15, hh - .005, .046 + (i & 1) * .012, .006, cloth, .2); }
      for (const [cx, cy] of [[x, y], [x + w - .04, y], [x, y + h - .04], [x + w - .04, y + h - .04]]) screw(cx + .02, cy + .02, .058);
    } else if (k === 'frame') {
      for (const [a, b, c, d] of [[x, y, w, .022], [x, y + h - .022, w, .022], [x, y, .022, h], [x + w - .022, y, .022, h]]) box(a, b, c, d, .02, .016, '#c9963c', 1);
      box(x + w / 2 - .002, y + h, .004, .09, .002, .004, '#7a6a52', .2); screw(x + w / 2, y + h + .09, .01);
    } else if (k === 'clock') {
      const hand = new THREE.Mesh(new THREE.BoxGeometry(.005, h * .36, .002), new THREE.MeshStandardMaterial({ color: 0xc02a1c })); hand.geometry.translate(0, h * .12, 0); hand.position.set(x + w / 2 - WALL_W / 2, y + h / 2, .036); hand.rotation.z = -2.2; group.add(hand);
    }
  }
}
