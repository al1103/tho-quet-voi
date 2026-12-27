// Nạp model dựng sẵn từ Blender (thư mục assets/, build bằng blender/build.py).
// Thiếu file hay hỏng mạng thì game vẫn chạy: scene.js tự quay về hình procedural.
const ASSETS = { props: {}, cat: null, room: null, people: {}, on: [] };

function assetReady(f) { ASSETS.on.push(f); }

// Nhân vật tô kiểu hoạt hình và viền đậm, khớp với nét vẽ 2D trong bong bóng thoại.
function toonify(root, width = .0048) {
  const grad = new THREE.DataTexture(new Uint8Array([168, 168, 168, 222, 222, 222, 255, 255, 255]), 3, 1, THREE.RGBFormat);
  grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
  const line = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: `void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normalize(normal)*${width.toFixed(4)},1.);}`, fragmentShader: 'void main(){gl_FragColor=vec4(.2,.085,.04,1.);}' });
  const cache = new Map(), meshes = [];
  root.traverse(o => { if (o.isMesh) meshes.push(o); });
  for (const o of meshes) {
    const m = o.material;
    if (!cache.has(m)) cache.set(m, new THREE.MeshToonMaterial({ name: m.name, color: m.color, gradientMap: grad }));
    o.material = cache.get(m);
    if (!m.name.startsWith('nl_')) { const e = new THREE.Mesh(o.geometry, line); e.name = 'outline'; e.frustumCulled = false; o.add(e); }
  }
  return root;
}

function loadAssets() {
  if (!THREE.GLTFLoader) return;                       // chưa có loader thì thôi, dùng hình cũ
  const L = new THREE.GLTFLoader();
  const grab = (file, take) => new Promise(ok => L.load('assets/' + file,
    g => { try { take(g.scene); } catch (e) { console.warn(file, e); } ok(1); },
    null,
    e => { console.warn('Không nạp được assets/' + file, e?.message || ''); ok(0); }));

  const prep = o => { o.traverse(c => { if (c.isMesh) { c.castShadow = c.receiveShadow = true; c.frustumCulled = false; } }); return o; };

  return Promise.all([
    grab('props.glb', s => { for (const o of [...s.children]) if (o.name.startsWith('prop_')) ASSETS.props[o.name.slice(5)] = prep(o); }),
    grab('cat.glb', s => { ASSETS.cat = prep(s.children[0] || s); }),
    grab('room.glb', s => { ASSETS.room = prep(s); }),
    grab('people.glb', s => { for (const o of [...s.children]) if (o.name.startsWith('who_')) ASSETS.people[o.name.slice(4)] = toonify(prep(o)); }),
  ]).then(() => { for (const f of ASSETS.on) try { f(); } catch (e) { console.warn(e); } });
}

// Blender tự thêm đuôi .001 khi trùng tên giữa các nhân vật, nên tra theo tiền tố.
function partOf(root, name) {
  // GLTFLoader bỏ dấu chấm khỏi tên node, nên arm_l.002 tới đây thành arm_l002.
  const re = new RegExp('^' + name + '\\.?\\d*$');
  let r = null;
  root.traverse(o => { if (!r && re.test(o.name)) r = o; });
  return r;
}

// Trục quay cục bộ của một bộ phận, chọn trục hướng ra phía người chơi nhất.
// Tránh phải đoán Blender xoay trục thế nào khi xuất GLB.
function spinAxis(obj) {
  obj.updateWorldMatrix(true, false);
  const m = obj.matrixWorld.elements, best = ['x', 'y', 'z'];
  let k = 2, bv = -1;
  for (let i = 0; i < 3; i++) { const v = Math.abs(m[i * 4 + 2]); if (v > bv) { bv = v; k = i; } }
  return best[k];
}
