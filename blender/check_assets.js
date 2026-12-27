// Kiem tra hop dong giua model Blender va code JS cua game, khong can WebGL.
const fs = require('fs'), path = require('path');
const THREE = require('three');
global.THREE = THREE;
const G = fs.readFileSync(require.resolve('three/examples/js/loaders/GLTFLoader.js'), 'utf8');
new Function('THREE', G)(THREE);

const DIR = process.argv[2];
const loader = new THREE.GLTFLoader();
const parse = f => new Promise((ok, no) => {
  const b = fs.readFileSync(path.join(DIR, f));
  loader.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), '', g => ok(g.scene), no);
});

// ban sao cua partOf va spinAxis trong assets.js
function partOf(root, name) { const re = new RegExp('^' + name + '\\.?\\d*$'); let r = null; root.traverse(o => { if (!r && re.test(o.name)) r = o; }); return r; }
function spinAxis(obj) {
  obj.updateWorldMatrix(true, false);
  const m = obj.matrixWorld.elements, ax = ['x', 'y', 'z'];
  let k = 2, bv = -1;
  for (let i = 0; i < 3; i++) { const v = Math.abs(m[i * 4 + 2]); if (v > bv) { bv = v; k = i; } }
  return ax[k];
}
const bbox = o => { const b = new THREE.Box3().setFromObject(o), s = b.getSize(new THREE.Vector3()); return [s.x, s.y, s.z].map(v => +v.toFixed(3)); };

let fail = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  LOI  ') + m); if (!c) fail++; };

(async () => {
  const props = await parse('props.glb');
  const KINDS = ['stool', 'sandals', 'pot', 'vase', 'fan', 'tea', 'gift', 'box'];
  const DIM = { stool: [.15, .31], sandals: [.13, .06], pot: [.15, .6], vase: [.13, .47], fan: [.15, .8], tea: [.17, .2], gift: [.15, .33], box: [.19, .29] };
  console.log('\nprops.glb');
  const map = {};
  for (const o of props.children) if (o.name.startsWith('prop_')) map[o.name.slice(5)] = o;
  for (const k of KINDS) {
    const o = map[k];
    if (!o) { ok(false, 'thieu prop_' + k); continue; }
    const [sx, sy, sz] = bbox(o), [hw, h] = DIM[k];
    ok(Math.abs(sy - h) < .09, `${k}: cao ${sy} (code cho ${h})`);
    const lim = k === 'pot' ? .32 : hw + .07;
    ok(sx / 2 <= lim && sz / 2 <= lim, `${k}: rong ${sx}x${sz} (gioi han ${lim})`);
  }
  const blade = partOf(map.fan, 'fan_blade');
  ok(!!blade, 'tim duoc fan_blade');
  ok(!!partOf(map.fan, 'fan_head'), 'tim duoc fan_head');
  if (blade) ok(spinAxis(blade) === 'z', 'canh quat quay quanh truc z, duoc ' + spinAxis(blade));

  console.log('\ncat.glb');
  const cat = (await parse('cat.glb')).children[0];
  ok(!!cat, 'co goc meo');
  const legs = [0, 1, 2, 3].map(i => partOf(cat, 'leg' + i));
  ok(legs.every(Boolean), 'du 4 chan leg0..leg3');
  if (legs[0]) ok(spinAxis(legs[0]) === 'z', 'chan quay quanh truc z, duoc ' + spinAxis(legs[0]));
  const cb = bbox(cat);
  ok(cb[0] < .56 && cb[1] < .48 && cb[2] < .24, `kich thuoc meo ${cb} (ke ca duoi va ria) phai xap xi ban cu`);
  const cbox = new THREE.Box3().setFromObject(cat);
  ok(Math.abs(cbox.min.y) < .01, `ban chan meo phai cham san, dang o y=${cbox.min.y.toFixed(3)}`);

  console.log('\npeople.glb');
  const ppl = await parse('people.glb');
  const who = {};
  for (const o of ppl.children) if (o.name.startsWith('who_')) who[o.name.slice(4)] = o;
  for (const k of ['bay', 'tu', 'han', 'nam', 'phat', 'kid']) {
    const o = who[k];
    if (!o) { ok(false, 'thieu who_' + k); continue; }
    const c = o.clone(true);                       // game dung ban sao, phai giu con
    ok(!!partOf(c, 'arm_l') && !!partOf(c, 'arm_r'), k + ': ban sao con du hai tay');
    ok(!!partOf(c, 'head'), k + ': ban sao con cai dau');
    const need = ['fore_l', 'fore_r', 'leg_l', 'leg_r', 'brow_l', 'brow_r', 'mouth_smile', 'mouth_frown', 'mouth_open'], miss = need.filter(n => !partOf(c, n));
    ok(!miss.length, k + ': du khuyu, chan, long may, mieng' + (miss.length ? ' (thieu ' + miss + ')' : ''));
    const b = bbox(o);
    ok(b[1] > .8 && b[1] < 1.85, `${k}: cao ${b[1]} m`);
  }

  console.log('\nroom.glb');
  const room = await parse('room.glb');
  const rb = bbox(room);
  ok(rb[0] <= 2.62, `trang tri rong ${rb[0]} m, khong duoc qua be ngang phong 2.6`);
  // vung choi: truoc tuong, giua phong, trong tam voi. Khong dinh nao duoc nam trong do.
  let bad = 0, worst = null;
  room.traverse(o => {
    if (!o.isMesh) return;
    const pos = o.geometry.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i); o.localToWorld(v);
      if (v.y < 2.62 && v.z < 4.3 && Math.abs(v.x) * 5.2 / (5.2 - v.z) < 1.245) { bad++; if (!worst) worst = v.clone(); }
    }
  });
  ok(bad === 0, `co ${bad} dinh tho vao vung nguoi choi quet` + (worst ? ` (vd ${[worst.x, worst.y, worst.z].map(n => n.toFixed(2))})` : ''));

  console.log(fail ? `\n==> ${fail} loi` : '\n==> tat ca dat');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('VO:', e); process.exit(1); });
