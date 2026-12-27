// Cảnh 3D: phòng, tường (shader riêng đọc màng vôi từ sim), sàn gạch bông, chổi đót, giọt vôi, mèo.
const V3 = THREE.Vector3, lerp = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const lin = h => new THREE.Color(h).convertSRGBToLinear();
const wx = m => m - WALL_W / 2;                    // mét trên tường -> toạ độ cảnh
// nửa bề rộng và chiều cao mỗi món đồ, dùng để tính giọt vôi rơi trúng
const PROP_DIM = { stool: [.15, .31], sandals: [.13, .06], pot: [.15, .6], vase: [.13, .47], fan: [.15, .8], tea: [.17, .2], gift: [.15, .33], box: [.19, .29] };

const WALL_VS = `varying vec3 vP;varying vec3 vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const WALL_FS = `precision highp float;varying vec3 vP;varying vec3 vN;
uniform sampler2D tA,tB,tBase;uniform vec3 uLime,uCol;uniform float uTrim,uTime,uLamp,uGloss,uHint;uniform vec4 uBr;uniform vec3 uHand;uniform vec2 uLampP;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.07+3.)*.27+ns(p*4.2+7.)*.15+ns(p*8.3+1.)*.08;}
float seg(vec2 p,vec2 a,vec2 b,float w0,float w1){vec2 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);float w=mix(w0,w1,t);return 1.-smoothstep(w*.35,w,length(p-a-d*t));}
float vor(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h2(i+g),h2(i+g+9.1));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}
float hgt(vec2 uv,vec2 p){vec4 a=texture2D(tA,uv);vec4 b=texture2D(tB,uv);float g=1.-uTrim;return a.r*3.54*.42+a.g*3.*.5+(b.r*1.15-b.a*.5)*g+(ns(p*150.)*.32+ns(p*52.)*.32+ns(p*9.)*1.3)*g*(1.-.45*min(1.,a.g*3.));}
void main(){
 vec2 p=vec2(vP.x+1.3,vP.y),uv=p/vec2(2.6,2.8);vec4 a=texture2D(tA,uv),b=texture2D(tB,uv);
 float D=a.r*3.54,W=a.g*3.,P=a.b*3.,M=a.a,F=b.r*(1.-uTrim),tape=b.b,H=b.a*(1.-uTrim);
 vec3 base=uTrim>.5?uCol*(.94+.1*ns(vec2(p.x*160.,p.y*6.))):texture2D(tBase,uv).rgb;base=mix(base*base,base,uTrim);
 float gr=ns(p*150.);
 {vec2 fe=vec2(2.2/468.,-2.2/504.);float fs=texture2D(tB,uv-fe).r*(1.-uTrim),fh=texture2D(tB,uv+fe).r*(1.-uTrim);base=mix(base,base*1.25+.05,F);base*=1.-.62*max(0.,fs-F);base+=.10*max(0.,F-fs);base*=1.-F*(1.-smoothstep(.0,.05,vor(p*17.)))*.5;}base=mix(base,vec3(.34,.29,.23)*(.8+.4*gr),smoothstep(.4,.6,H));base=mix(base,vec3(1.,.78,.12),F*uHint);
 if(uTrim<.5)base*=mix(1.,.55,smoothstep(0.,1.,M)*(.85+.3*ns(p*7.)));
 base=mix(base,vec3(.72,.60,.30)*(.92+.12*ns(p*vec2(40.,220.))),step(.5,tape));
 float brk=.82+.36*gr;
 float cd=1.-exp(-1.7*D*brk),wet=smoothstep(.02,.35,W),cw=1.-exp(-.85*P*brk);
 vec3 col=mix(base,uLime,cd);col=mix(col,uLime*.80,cw);col*=mix(1.,.86,wet);
 float cr=smoothstep(2.15,2.7,D);if(cr>0.){float v=vor(p*26.+fb(p*30.)*.8);col*=1.-cr*(1.-smoothstep(.0,.075,v))*.62;}
 vec2 e=vec2(1.5/468.,1.5/504.),ep=vec2(.0083);
 float hx=hgt(uv+vec2(e.x,0.),p+vec2(ep.x,0.))-hgt(uv-vec2(e.x,0.),p-vec2(ep.x,0.)),hy=hgt(uv+vec2(0.,e.y),p+vec2(0.,ep.y))-hgt(uv-vec2(0.,e.y),p-vec2(0.,ep.y));
 vec3 N=normalize(vN+vec3(-hx,-hy,0.)*.30*vN.z);
 vec3 L=normalize(vec3(-.62,.55,.72));float df=max(dot(N,L),0.);
 float leaf=fb(vec2(vP.x*2.6-vP.y*1.3+sin(uTime*.35)*.09,vP.y*2.9+cos(uTime*.27)*.07)+4.);
 vec2 q=vec2(vP.x+vP.y*.34,vP.y);float win=smoothstep(-.62,-.56,q.x)*(1.-smoothstep(.72,.78,q.x))*smoothstep(.62,.72,q.y)*(1.-smoothstep(2.18,2.3,q.y));win*=smoothstep(.0,.03,abs(q.x-.08)-.012)*smoothstep(.0,.03,abs(q.y-1.45)-.012);
 float sun=win*smoothstep(.36,.56,leaf);
 vec2 off=vec2(.42,-.36);float sh=0.;if(uBr.w>.5){vec2 c=uBr.xy+off*(.03+uBr.z);sh=max(seg(vP.xy,c-vec2(.0,.02),c+vec2(0.,-.14),.13+uBr.z*.25,.07+uBr.z*.2)*.62,seg(vP.xy,c+vec2(0.,-.12),uHand.xy+off*uHand.z,.028+uBr.z*.1,.17)*.36);}
 float ao=mix(.62,1.,smoothstep(0.,.34,vP.y))*mix(.68,1.,smoothstep(0.,.3,2.8-vP.y))*mix(.72,1.,smoothstep(0.,.28,1.3-abs(vP.x)));
 vec3 amb=vec3(.58,.58,.60)*ao*(.75+.25*N.y);
 vec3 lit=amb+vec3(1.,.93,.80)*df*(.60+.82*sun)*(1.-sh);lit*=mix(1.,.80,sh);
 if(uLamp>.01){vec3 lp=vec3(uLampP,.20)-vec3(vP.xy,0.);float d=length(lp);vec3 ld=lp/d;float r=max(dot(N,ld),0.);lit=mix(lit,lit*.34,uLamp);lit+=uLamp*vec3(1.,.90,.66)*(r*.42/(d*d*2.2+.10)+.10*exp(-d*2.4));}
 col*=lit*1.17;
 vec3 Vv=normalize(cameraPosition-vP),Hh=normalize(L+Vv);float g=max(wet,uGloss*uTrim*(1.-cd));
 col+=vec3(1.,.97,.9)*pow(max(dot(N,Hh),0.),mix(18.,90.,wet))*g*.5*(1.-sh)*ao;
 col+=vec3(.55,.65,.78)*pow(1.-max(dot(N,Vv),0.),4.)*g*.35;
 col=col/(1.+max(0.,max(col.r,max(col.g,col.b))-.88)*.62);gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);
}`;

function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, rep) { const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return t; }

class Scene3 {
  constructor(canvas, sim) {
    this.sim = sim; this.canvas = canvas;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.outputEncoding = THREE.sRGBEncoding; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.setClearColor(0x2b2f31);
    this.s = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(40, 1, .1, 30); this.ray = new THREE.Raycaster();
    this.s.add(new THREE.HemisphereLight(0xdfe9f2, 0x8a6a4c, .78));
    const sun = new THREE.DirectionalLight(0xffecc8, .95); sun.position.set(-2.4, 3.6, 3.4); sun.target.position.set(0, 0, .9); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 9 }); sun.shadow.radius = 4; sun.shadow.bias = -.002; this.s.add(sun, sun.target);
    const dt = (a) => { const t = new THREE.DataTexture(a, NX, NY, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; };
    this.tA = dt(sim.ta); this.tB = dt(sim.tb);
    this.U = { tA: { value: this.tA }, tB: { value: this.tB }, tBase: { value: null }, uLime: { value: new THREE.Color(1, 1, 1) }, uTime: { value: 0 }, uLamp: { value: 0 }, uLampP: { value: new THREE.Vector2(0, 1.4) }, uBr: { value: new THREE.Vector4(0, 0, 0, 0) }, uHand: { value: new V3() }, uHint: { value: 0 } };
    this.wall = new THREE.Mesh(new THREE.PlaneGeometry(WALL_W, WALL_H), this.wallMat()); this.wall.position.set(0, WALL_H / 2, 0); this.s.add(this.wall);
    this.room = new THREE.Group(); this.s.add(this.room);
    const plain = c => new THREE.MeshStandardMaterial({ color: lin(c), roughness: .95 });
    const [gc, gq] = cv(256, 128); { const im = gq.createImageData(256, 128), n = makeNoise(31); for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) { const k = (y * 256 + x) * 4, v = 255 * clamp(.82 + (n(x / 24, y / 18) - .5) * .42) * (y > 119 ? .45 : 1) * (.72 + .28 * clamp(y / 22)) * (.7 + .3 * clamp((118 - y) / 26)); im.data[k] = v; im.data[k + 1] = v * .98; im.data[k + 2] = v * .94; im.data[k + 3] = 255; } gq.putImageData(im, 0, 0); } const gt = tex(gc);
    const side = (x, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(6, WALL_H), plain('#b9a98c')); m.material.map = gt; m.position.set(x, WALL_H / 2, 3); m.rotation.y = ry; this.s.add(m); return m; };
    this.sideL = side(-1.3, Math.PI / 2); this.sideR = side(1.3, -Math.PI / 2);
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 6), plain('#c9c2b2')); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, WALL_H, 3); this.s.add(ceil);
    // sàn gạch bông
    this.floorMat = new THREE.MeshStandardMaterial({ roughness: .42, metalness: .02 }); const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 6), this.floorMat); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, 3); fl.receiveShadow = true; this.s.add(fl);
    // vết vôi trên sàn: 2.6 x 2.6 m
    this.FP = 300; [this.fc, this.fx] = cv(780, 780); this.ft = tex(this.fc); this.FG = new Float32Array(130 * 130); this.FA = new Float32Array(130 * 130);
    const ov = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshStandardMaterial({ map: this.ft, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 })); ov.rotation.x = -Math.PI / 2; ov.position.set(0, .002, 1.3); ov.receiveShadow = true; this.s.add(ov);
    // bạt dứa ba màu
    [this.bc, this.bx] = cv(780, 300); this.bt = tex(this.bc); this.tarpZ = 1.0;
    const tg = new THREE.PlaneGeometry(2.56, this.tarpZ, 40, 14), pa = tg.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, .008 + .012 * Math.abs(Math.sin(pa.getX(i) * 9 + pa.getY(i) * 4) * Math.sin(pa.getY(i) * 11 + pa.getX(i) * 2))); tg.computeVertexNormals();
    this.tarp = new THREE.Mesh(tg, new THREE.MeshStandardMaterial({ map: this.bt, roughness: .5, side: THREE.DoubleSide })); this.tarp.rotation.x = -Math.PI / 2; this.tarp.position.set(0, .004, this.tarpZ / 2 + .01); this.tarp.receiveShadow = true; this.s.add(this.tarp);
    this.props = []; this.pg = new THREE.Group(); this.s.add(this.pg);
    this.makeBucket(); this.makeBroom(); this.makeTools(); this.makeCat();
    // giọt vôi và vết bám trên đồ đạc
    this.dropM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .3 });
    this.di = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), this.dropM, 260); this.di.frustumCulled = false; this.di.castShadow = true; this.s.add(this.di); this.drops = [];
    this.ci = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), plain('#cdbd98'), 120); this.ci.frustumCulled = false; this.s.add(this.ci); this.chips = [];
    this.mt = new THREE.Matrix4(); this.qt = new THREE.Quaternion(); this.sc = new V3(); this.ps = new V3();
    { // tia nắng xiên và bụi trong nắng
      const [c, q] = cv(128, 256), g = q.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, 'rgba(255,226,160,.62)'); g.addColorStop(1, 'rgba(255,214,130,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 256); q.globalCompositeOperation = 'destination-in'; const e = q.createLinearGradient(0, 0, 128, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(.35, '#000'); e.addColorStop(.7, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.fillRect(0, 0, 128, 256);
      const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .34, side: THREE.DoubleSide }); this.rays = m;
      for (const [x, z, w] of [[-.55, .35, .5], [-.12, .6, .34], [.3, .9, .46]]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(w, 3.6), m); r.position.set(x, 1.35, z); r.rotation.z = .5; this.s.add(r); }
      const n = 70, P = this.dustP = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); for (let i = 0; i < n; i++) { P[i * 3] = rnd(-1.2, 1.2); P[i * 3 + 1] = rnd(.1, 2.7); P[i * 3 + 2] = rnd(.2, 2.2); } geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); const [d, k] = cv(32, 32), gr = k.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = gr; k.fillRect(0, 0, 32, 32);
      this.dust = new THREE.Points(geo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(d), size: .022, transparent: true, opacity: .6, color: 0xffe9b8, blending: THREE.AdditiveBlending, depthWrite: false })); this.dust.frustumCulled = false; this.s.add(this.dust);
    }
    this.strawG = new THREE.Group(); this.s.add(this.strawG); this.resize();
  }
  wallMat(col, gloss = .4) { const u = {}; for (const k in this.U) u[k] = this.U[k]; u.uTrim = { value: col ? 1 : 0 }; u.uCol = { value: lin(col || '#fff') }; u.uGloss = { value: gloss }; return new THREE.ShaderMaterial({ uniforms: u, vertexShader: WALL_VS, fragmentShader: WALL_FS }); }
  resize(top, bot) {
    const play = top === undefined; top ??= 104; bot ??= 100;
    const W = this.canvas.clientWidth || innerWidth, H = this.canvas.clientHeight || innerHeight, d = 5.2, cy = 1.7; this.W = W; this.Hh = H;
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, this.lowRes ? 1.25 : 2)); this.r.setSize(W, H, false);
    const side = play && W > H && H <= 600; // điện thoại xoay ngang: đồ nghề dạt hai bên, tường ăn hết chiều cao
    if (side) top = 6;
    const ppm = this.ppm = side ? Math.min((W - 290) / WALL_W, (H - 8) / 3.42) : Math.min(W * .97 / WALL_W, (H - top - bot) * (W > H ? .78 : .72) / WALL_H); this.cam.fov = 2 * Math.atan(H / 2 / (ppm * d)) * 57.29578; this.cam.aspect = W / H; this.cam.position.set(0, cy, d);
    const wallTop = H / 2 - (WALL_H - cy) * ppm; this.cam.setViewOffset(W, H, 0, wallTop - top, W, H); this.cam.updateMatrixWorld();
  }
  project(x, y, z) { this.ps.set(x, y, z).project(this.cam); return [(this.ps.x + 1) / 2 * this.W, (1 - this.ps.y) / 2 * this.Hh]; }
  pick(sx, sy) { // điểm chạm -> tường (z=0) hoặc sàn (y=0)
    this.ray.setFromCamera({ x: sx / this.W * 2 - 1, y: 1 - sy / this.Hh * 2 }, this.cam); const o = this.ray.ray.origin, d = this.ray.ray.direction, t = -o.z / d.z, y = o.y + d.y * t, x = o.x + d.x * t;
    if (y >= 0) return { wall: true, x, y }; const f = -o.y / d.y; return { wall: false, x: o.x + d.x * f, z: o.z + d.z * f, wy: y, wx: x };
  }
  // ---------- dựng phòng theo công trình ----------
  build(job, opt) {
    this.lastJob = job; this.lastOpt = opt; this.swapCat();
    // trang tri phong gan mot lan, dung chung cho moi cong trinh
    if (!this.roomAsset && typeof ASSETS !== 'undefined' && ASSETS.room) { this.roomAsset = ASSETS.room.clone(true); this.s.add(this.roomAsset); }
    const g = this.room; while (g.children.length) { const m = g.children[0]; g.remove(m); m.geometry?.dispose(); m.material?.map?.dispose(); m.material?.dispose(); } while (this.pg.children.length) this.pg.remove(this.pg.children[0]); this.props = []; this.strawG.clear(); this.fanHead = this.fanBlade = null;
    this.U.uLime.value.copy(lin(job.lime)); this.dropM.color.copy(lin(job.lime)); this.limeCss = job.lime; this.U.tBase.value?.dispose(); this.U.tBase.value = this.baseTex(job); this.U.uLamp.value = 0;
    this.floorMat.map = this.floorTex(job.floor); this.floorMat.needsUpdate = true; [this.sideL, this.sideR].forEach((m, i) => { m.material.map?.dispose(); m.material.map = sideTex(job, (job.seed || 5) * 7 + i * 131); m.material.color.set(0xffffff); m.material.needsUpdate = true; });
    const box = (x, y, w, h, z0, dp, col, gl) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dp), this.wallMat(col, gl)); m.position.set(wx(x + w / 2), y + h / 2, z0 + dp / 2); g.add(m); return m; };
    box(0, 0, 2.6, .1, 0, .018, job.trim, .5); box(0, 2.74, 2.6, .06, 0, .03, '#e6dfcf', .1);
    for (const o of job.objs) {
      const { x, y, w, h } = o;
      if (o.k === 'door') {
        box(x, y, w, h, 0, .015, '#3a2413'); for (const [a, b, c, d] of [[x, y, .07, h], [x + w - .07, y, .07, h], [x, y + h - .07, w, .07]]) box(a, b, c, d, .01, .045, o.c, .7);
        const lw = (w - .14) / 2; for (let i = 0; i < 2; i++) { const lx = x + .07 + i * lw + .006; box(lx, y, lw - .012, h - .08, .012, .02, o.c, .6); for (const [py, ph] of [[.14, .5], [.76, .5], [1.38, h - 1.62]]) if (ph > .1) { box(lx + .05, y + py, lw - .112, ph, .03, .012, o.c2, .6); } }
        const kn = new THREE.Mesh(new THREE.SphereGeometry(.024, 12, 10), new THREE.MeshStandardMaterial({ color: lin('#c9a24a'), metalness: .8, roughness: .3 })); kn.position.set(wx(x + w / 2 + .05), y + 1, .07); g.add(kn);
      } else if (o.k === 'window') {
        box(x, y, w, h, .001, .004, '#cfe6ee', 1); for (const [a, b, c, d] of [[x, y, .06, h], [x + w - .06, y, .06, h], [x, y + h - .06, w, .06], [x - .03, y - .02, w + .06, .06], [x + w / 2 - .02, y, .04, h]]) box(a, b, c, d, .004, .05, o.c, .7);
        for (let i = 1; i < 6; i++) box(x + w * i / 6 - .006, y + .06, .012, h - .1, .02, .012, '#6d7376', .8);
      } else if (o.k === 'outlet') { box(x, y, w, h, 0, .012, '#f0ede2', .8); for (const sx of [.3, .7]) box(x + w * sx - .006, y + h * .38, .012, .03, .012, .002, '#222', .2); }
      else if (o.k === 'switch') { box(x, y, w, h, 0, .012, '#f0ede2', .8); box(x + w * .28, y + h * .22, w * .44, h * .56, .012, .008, '#fff', .9); }
      else if (o.k === 'clock') { box(x, y, w, h, 0, .03, '#8b2f23', .7); const [c, q] = cv(128, 128); q.fillStyle = '#fbf6e6'; q.fillRect(0, 0, 128, 128); q.fillStyle = '#222'; for (let i = 0; i < 12; i++) { q.save(); q.translate(64, 64); q.rotate(i * Math.PI / 6); q.fillRect(-3, -56, 6, i % 3 ? 8 : 15); q.restore(); } q.fillRect(61, 24, 6, 42); q.fillRect(61, 61, 30, 6); const m = new THREE.Mesh(new THREE.PlaneGeometry(w * .82, h * .82), new THREE.MeshStandardMaterial({ map: tex(c), roughness: .3 })); m.position.set(wx(x + w / 2), y + h / 2, .032); g.add(m); }
      else if (o.k === 'frame') { box(x, y, w, h, 0, .025, '#7a4a1e', .8); const [c, q] = cv(160, 200); const gr = q.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, '#f0b35a'); gr.addColorStop(.6, '#d9683c'); q.fillStyle = gr; q.fillRect(0, 0, 160, 200); q.fillStyle = '#fff0c8'; q.beginPath(); q.arc(110, 62, 22, 0, 7); q.fill(); q.fillStyle = '#7b4a5e'; q.beginPath(); q.moveTo(0, 130); q.quadraticCurveTo(40, 70, 80, 122); q.quadraticCurveTo(120, 80, 160, 128); q.lineTo(160, 200); q.lineTo(0, 200); q.fill(); q.fillStyle = '#2f5d63'; q.fillRect(0, 150, 160, 50); q.fillStyle = '#17333a'; q.beginPath(); q.moveTo(40, 168); q.quadraticCurveTo(66, 184, 96, 166); q.lineTo(88, 178); q.lineTo(50, 178); q.fill(); const m = new THREE.Mesh(new THREE.PlaneGeometry(w - .06, h - .06), new THREE.MeshStandardMaterial({ map: tex(c), roughness: .25 })); m.position.set(wx(x + w / 2), y + h / 2, .027); g.add(m); }
    }
    wallFixtures(job, box, g);
    for (const p of job.props) this.addProp(...p);
    this.fx.clearRect(0, 0, 780, 780); this.ft.needsUpdate = true; this.FG.fill(0); this.FA.fill(0); this.tarp.visible = !!opt.tarp;
    const q = this.bx; q.clearRect(0, 0, 780, 300); let x = 0; const cs = ['#2c62b4', '#eef0f2', '#cf3a32', '#eef0f2']; for (let i = 0; x < 780; i++) { q.fillStyle = cs[i % 4]; const w = i % 2 ? 34 : 46; q.fillRect(x, 0, w, 300); x += w; } q.globalAlpha = .09; q.fillStyle = '#000'; for (let y = 0; y < 300; y += 4) q.fillRect(0, y, 780, 1); for (let k = 0; k < 780; k += 4) q.fillRect(k, 0, 1, 300); q.globalAlpha = 1; this.bt.needsUpdate = true;
    this.drops = []; this.chips = []; this.cat.visible = false; this.objHits = 0; this.limeM.color.copy(lin(job.lime));
  }
  baseTex(job) { // lớp tường cũ
    const w = 780, h = 840, [c, q] = cv(w, h), n = makeNoise(job.seed || 5), id = q.createImageData(w, h), A = new THREE.Color(job.base[0]), B = new THREE.Color(job.base[1]), S = new THREE.Color(job.stain || '#5b4a32');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4, a = n(x / 90, y / 90), b = n(x / 26 + 30, y / 26), dm = clamp((n(x / 70 + 11, y / 70 + 40) - .56) * 5), low = clamp((y / h - .8) * 4) * clamp(b * 2 - .5), sm = job.smoke ? clamp(1.1 - Math.hypot((x / w - .36) * 1.5, (y / h - .34) * 1.15) * 1.9 + (a - .5) * .7) * .85 : 0;
      const t = clamp(a * 1.5 - .25), d = clamp(dm * .3 + low * .45 + sm), g = .93 + b * .12;
      id.data[k] = 255 * lerp(lerp(A.r, B.r, t), S.r, d) * g; id.data[k + 1] = 255 * lerp(lerp(A.g, B.g, t), S.g, d) * g; id.data[k + 2] = 255 * lerp(lerp(A.b, B.b, t), S.b, d) * g; id.data[k + 3] = 255;
    }
    q.putImageData(id, 0, 0); q.lineCap = 'round';
    for (let i = 0; i < 5; i++) { let x = rnd(w), y = rnd(h * .7); q.strokeStyle = 'rgba(50,38,26,.5)'; q.lineWidth = 1.2; q.beginPath(); q.moveTo(x, y); for (let k = 0; k < 14; k++) q.lineTo(x += rnd(-9, 12), y += rnd(3, 14)); q.stroke(); }
    wallDetail(q, job, w, h);
    const px = m => m * 300, py = m => h - m * 300;
    for (const t of job.marks || []) {
      q.save(); q.translate(px(t.x), py(t.y)); q.rotate(t.r || 0); q.globalAlpha = t.a || .8; q.fillStyle = q.strokeStyle = t.c || '#a5281f'; q.lineWidth = 3.4;
      if (t.t === 'text') { q.textAlign = 'center'; q.font = `${t.s}px "Saira Stencil One","Arial Black",sans-serif`; t.v.split('\n').forEach((s, i) => q.fillText(s, 0, i * t.s * 1.05)); }
      else if (t.t === 'kid') { q.beginPath(); q.arc(0, 0, 24, 0, 7); q.moveTo(0, 24); q.lineTo(0, 82); q.moveTo(-28, 44); q.lineTo(28, 40); q.moveTo(0, 82); q.lineTo(-20, 118); q.moveTo(0, 82); q.lineTo(22, 116); q.moveTo(-8, 8); q.quadraticCurveTo(0, 16, 9, 7); q.moveTo(-9, -5); q.lineTo(-8, -4); q.moveTo(9, -5); q.lineTo(8, -4); q.stroke(); q.strokeStyle = '#2458a8'; q.strokeRect(60, 40, 66, 74); q.beginPath(); q.moveTo(52, 42); q.lineTo(93, 2); q.lineTo(134, 42); q.stroke(); }
      else if (t.t === 'tally') { for (let i = 0; i < 9; i++) { q.beginPath(); if (i % 5 === 4) { q.moveTo(i * 9 - 42, 26); q.lineTo(i * 9 - 4, 2); } else { q.moveTo(i * 9, 0); q.lineTo(i * 9 + 1, 30); } q.stroke(); } }
      else if (t.t === 'ghost') { q.globalAlpha = .28; q.fillStyle = '#fff6dc'; q.fillRect(0, 0, px(t.w), px(t.h)); q.globalAlpha = .4; q.strokeStyle = '#3f3222'; q.strokeRect(0, 0, px(t.w), px(t.h)); }
      q.restore();
    }
    const T = new THREE.CanvasTexture(c); T.generateMipmaps = false; T.minFilter = THREE.LinearFilter; return T;
  }
  floorTex(p) {
    const [c, q] = cv(256, 256); q.fillStyle = p[0]; q.fillRect(0, 0, 256, 256); // mỗi ô = 4 viên ghép thành hoa
    q.fillStyle = p[1]; for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { q.beginPath(); q.arc(x, y, 74, 0, 7); q.fill(); } q.fillStyle = p[0]; for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { q.beginPath(); q.arc(x, y, 52, 0, 7); q.fill(); }
    q.fillStyle = p[2]; q.save(); q.translate(128, 128); for (let i = 0; i < 8; i++) { q.rotate(Math.PI / 4); q.beginPath(); q.ellipse(0, -44, 14, 34, 0, 0, 7); q.fill(); } q.fillStyle = p[1]; q.beginPath(); q.arc(0, 0, 21, 0, 7); q.fill(); q.fillStyle = p[0]; q.beginPath(); q.arc(0, 0, 9, 0, 7); q.fill(); q.restore();
    q.fillStyle = p[2]; for (const [x, y] of [[0, 0], [256, 0], [0, 256], [256, 256]]) { q.save(); q.translate(x, y); q.rotate(Math.PI / 4); q.fillRect(-20, -20, 40, 40); q.restore(); }
    q.strokeStyle = 'rgba(40,30,24,.45)'; q.lineWidth = 2; q.strokeRect(0, 0, 256, 256); q.beginPath(); q.moveTo(128, 0); q.lineTo(128, 256); q.moveTo(0, 128); q.lineTo(256, 128); q.stroke(); return tex(c, [6.5, 15]);
  }
  addProp(kind, x, z, ry = 0) {
    const g = new THREE.Group(), M = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ color: lin(c), roughness: r, metalness: m }), add = (geo, mat, px = 0, py = 0, pz = 0, rx = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.rotation.set(rx, 0, rz); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
    const B = (a, b, c) => new THREE.BoxGeometry(a, b, c), C = (a, b, h, s = 24) => new THREE.CylinderGeometry(a, b, h, s), la = pts => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), 28); let hw = .15, h = .3;
    // Có model Blender thì dùng, không thì rơi về hình ghép từ khối cơ bản ở dưới.
    const src = typeof ASSETS !== 'undefined' && ASSETS.props[kind];
    if (src) {
      [hw, h] = PROP_DIM[kind] || [hw, h]; g.add(src.clone(true));
      g.position.set(x, 0, z); g.rotation.y = ry; this.pg.add(g);
      if (kind === 'fan') { this.fanHead = partOf(g, 'fan_head'); this.fanBlade = partOf(g, 'fan_blade'); this.fanAxis = this.fanBlade ? spinAxis(this.fanBlade) : 'z'; }
      const p = { kind, g, x, z, hw, h, spots: [] }; this.props.push(p); return p;
    }
    if (kind === 'stool') { const m = M('#d3271f', .35); add(B(.26, .025, .26), m, 0, .3); for (const a of [-1, 1]) for (const b of [-1, 1]) add(B(.04, .3, .04), m, a * .115, .15, b * .115, b * -.05, a * .05); for (const a of [-1, 1]) { add(B(.24, .05, .015), m, 0, .25, a * .12); add(B(.015, .05, .24), m, a * .12, .25); } h = .31; }
    if (kind === 'sandals') { const m = M('#e7dcae', .7), d = M('#c9b877', .7); for (const s of [-1, 1]) { const o = add(C(.05, .05, .026, 20), m, s * .075, .013, 0); o.scale.z = 2.3; const st = add(new THREE.TorusGeometry(.043, .011, 8, 16, Math.PI), d, s * .075, .02, -.045); st.scale.z = 2.6; } hw = .13; h = .06; }
    if (kind === 'pot') { add(la([[0, 0], [.1, 0], [.14, .2], [.155, .22], [.155, .25], [.13, .25], [.125, .22], [0, .22]]), M('#b4552f', .8)); const lf = M('#2f7a3a', .55); lf.side = THREE.DoubleSide; for (let i = 0; i < 17; i++) { const a = i * 2.4, r = .12 + .1 * (i % 3) / 2, l = add(new THREE.SphereGeometry(.075, 8, 6), lf, Math.cos(a) * r, .38 + .035 * (i % 7), Math.sin(a) * r * .8); l.scale.set(1, .16, .55); l.rotation.set(Math.sin(a) * .7, -a, .55); add(C(.004, .004, .28, 5), lf, Math.cos(a) * r * .45, .33, Math.sin(a) * r * .4, Math.sin(a) * .5, -Math.cos(a) * .5); } h = .6; }
    if (kind === 'vase') { add(la([[0, 0], [.07, 0], [.075, .02], [.13, .16], [.125, .26], [.055, .37], [.05, .42], [.075, .46], [.06, .46], [.04, .42], [0, .4]]), M('#e9eef2', .12)); const bl = M('#2456a6', .15); for (const [r, y] of [[.124, .12], [.131, .2], [.113, .29], [.054, .38]]) { const t = add(new THREE.TorusGeometry(r, .005, 6, 40), bl, 0, y); t.rotation.x = Math.PI / 2; } for (let i = 0; i < 9; i++) { const a = i * .7; const s = add(new THREE.SphereGeometry(.02, 8, 6), bl, Math.cos(a) * .127, .165, Math.sin(a) * .127); s.scale.set(.9, 1.1, .9); } h = .47; hw = .13; }
    if (kind === 'fan') { const w = M('#4fa3b8', .4), k = M('#dfe6e8', .4); add(C(.13, .15, .04), w, 0, .02); add(C(.018, .018, .5), k, 0, .28); const hd = this.fanHead = new THREE.Group(); hd.position.set(0, .6, .06); const cage = new THREE.MeshStandardMaterial({ color: lin('#dfe6e8'), roughness: .3 }); for (const r of [.19, .14, .08]) hd.add(new THREE.Mesh(new THREE.TorusGeometry(r, .004, 6, 32), cage)); for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(B(.004, .38, .004), cage); b.rotation.z = i * Math.PI / 12; hd.add(b); } const bl = this.fanBlade = new THREE.Group(); for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(.075, 10, 6), w); p.scale.set(.75, 1, .12); p.position.set(0, .085, 0); const o = new THREE.Group(); o.rotation.z = i * 2.094; o.add(p); bl.add(o); } bl.position.z = -.02; hd.add(bl); g.add(hd); h = .8; }
    if (kind === 'tea') { add(C(.17, .17, .015), M('#b9bfc2', .3, .6), 0, .012); for (const [a, b] of [[-.06, .02], [.07, .05]]) { const gl = add(C(.036, .028, .11), new THREE.MeshStandardMaterial({ color: lin('#c98a3a'), roughness: .1, transparent: true, opacity: .82 }), a, .075, b); gl.castShadow = false; add(B(.022, .022, .022), M('#ffffff', .1), a, .125, b); } add(la([[0, 0], [.055, 0], [.06, .1], [.03, .15], [.03, .19], [0, .2]]), M('#2f6f8f', .3), .01, .015, -.08); h = .2; hw = .17; }
    if (kind === 'gift') { add(B(.3, .24, .24), M('#c8231f', .4), 0, .12); add(B(.05, .245, .245), M('#f0c04a', .3), 0, .121); add(B(.305, .245, .05), M('#f0c04a', .3), 0, .121); add(new THREE.TorusGeometry(.05, .014, 8, 16), M('#f0c04a', .3), -.045, .28); add(new THREE.TorusGeometry(.05, .014, 8, 16), M('#f0c04a', .3), .045, .28); h = .33; }
    if (kind === 'box') { add(B(.38, .28, .28), M('#b88a55', .9), 0, .14); add(B(.385, .02, .06), M('#dcc79a', .4), 0, .275); h = .29; hw = .19; }
    g.position.set(x, 0, z); g.rotation.y = ry; this.pg.add(g); if (!['sandals'].includes(kind)) { }
    const p = { kind, g, x, z, hw, h, spots: [] }; this.props.push(p); return p;
  }
  makeBucket() {
    const g = this.bucket = new THREE.Group(), w = new THREE.MeshStandardMaterial({ color: lin('#e8e6dd'), roughness: .4, side: THREE.DoubleSide }), pts = [[.128, 0], [.16, .33], [.168, .33], [.168, .345], [.155, .345]].map(p => new THREE.Vector2(...p));
    const b = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), w); b.castShadow = true; g.add(b);
    const [c, q] = cv(512, 160); q.fillStyle = '#b32509'; q.fillRect(0, 0, 512, 160); q.fillStyle = '#eaa92c'; q.fillRect(0, 122, 512, 38); q.fillStyle = '#fff'; q.font = '700 74px "Saira Stencil One","Arial Black",sans-serif'; q.textAlign = 'center'; for (const x of [128, 384]) q.fillText('VÔI', x, 92); this.bLabel = c;
    const l = new THREE.Mesh(new THREE.CylinderGeometry(.1545, .1395, .15, 32, 1, true), new THREE.MeshStandardMaterial({ map: tex(c), roughness: .5 })); l.position.y = .165; l.rotation.y = .75; g.add(l);
    this.limeM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .18 }); this.limeS = new THREE.Mesh(new THREE.CircleGeometry(.152, 32), this.limeM); this.limeS.rotation.x = -Math.PI / 2; this.limeS.position.y = .27; g.add(this.limeS);
    const h = new THREE.Mesh(new THREE.TorusGeometry(.165, .005, 6, 28, Math.PI), new THREE.MeshStandardMaterial({ color: lin('#80888b'), roughness: .3, metalness: .7 })); h.position.y = .32; h.rotation.x = 1.9; g.add(h);
    g.position.set(.66, 0, 1.55); this.s.add(g);
  }
  makeBroom() {
    const g = this.broom = new THREE.Group(); this.s.add(g);
    this.stick = new THREE.Mesh(new THREE.CylinderGeometry(.0125, .015, 1, 10), new THREE.MeshStandardMaterial({ color: lin('#b98a4e'), roughness: .6 })); this.stick.castShadow = true; g.add(this.stick);
    this.band = []; for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(.03, .005, 6, 18), new THREE.MeshStandardMaterial({ color: lin(i % 2 ? '#c8402b' : '#e2482d'), roughness: .5 })); g.add(b); this.band.push(b); }
    this.nS = 210; const n = this.nS, geo = new THREE.BufferGeometry(); this.sp = new Float32Array(n * 8 * 3); this.scol = new Float32Array(n * 8 * 3); const ix = [];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const o = i * 8 + k * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    geo.setAttribute('position', new THREE.BufferAttribute(this.sp, 3)); geo.setAttribute('color', new THREE.BufferAttribute(this.scol, 3)); geo.setIndex(ix);
    this.straw = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide })); this.straw.frustumCulled = false; g.add(this.straw);
    this.sr = Array.from({ length: n }, (_, i) => ({ c: i % 42, a: rnd(6.28), r: Math.sqrt(rnd()), l: rnd(-.02, .03), t: rnd(.7, 1.12), w: rnd(.0016, .0036), jx: rnd(-.012, .012), jy: rnd(-.02, .02) }));
    this.bp = { x: 0, y: 1.2, z: .22, mode: 'air', lagx: 0, lagy: 0, dip: 0 };
  }
  // st: {x,y (m, toạ độ cảnh), press, dip 0..1, hx,hy,hz}
  poseBroom(st, dt) {
    const b = this.bp, f = 1 - Math.exp(-dt * 24), sim = this.sim, k = 1 - Math.exp(-dt * 11);
    const ox = b.x, oy = b.y; b.x = lerp(b.x, st.x, st.press ? 1 : f); b.y = lerp(b.y, st.y, st.press ? 1 : f); b.z = lerp(b.z, st.z, f); b.dip = lerp(b.dip, st.dip, k);
    b.lagx = lerp(b.lagx, clamp((b.x - ox) / Math.max(dt, .008) * .03, -.075, .075), k); b.lagy = lerp(b.lagy, clamp((b.y - oy) / Math.max(dt, .008) * .03, -.075, .075), k);
    const D = b.dip, ld = Math.min(1, sim.load), ang = sim.ang, ca = Math.cos(ang), sa = Math.sin(ang);
    const tie = this.v1 ??= new V3(), end = this.v2 ??= new V3(), tip = this.v3 ??= new V3(), up = this.v4 ??= new V3(0, 1, 0), dir = this.v5 ??= new V3();
    tie.set(b.x + b.lagx * .9, b.y - .15 + b.lagy * .7, b.z + .085); end.set(lerp(b.x + .12, .9, .25), b.y - 1.15, b.z + 1.05);
    if (D > .01) { const bx = this.bucket.position; tie.lerp(tip.set(bx.x + st.sx, .47 - .1 * D, bx.z), D); end.lerp(tip.set(bx.x + .16 + st.sx * .4, 1.5, bx.z + .28), D); }
    dir.copy(end).sub(tie); const len = dir.length(); dir.normalize(); this.stick.position.copy(tie).addScaledVector(dir, len / 2 - .05); this.stick.scale.y = len; this.stick.quaternion.setFromUnitVectors(up, dir);
    this.band.forEach((m, i) => { m.position.copy(tie).addScaledVector(dir, -.012 + i * .016); m.quaternion.setFromUnitVectors(tip.set(0, 0, 1), dir); });
    const P = this.sp, C = this.scol, l = lin(this.limeCss || '#fff'); const col = [.62, .43, .17], wet = b.z < .03 ? 1 : 0;
    for (let i = 0; i < this.nS; i++) {
      const s = this.sr[i], rx = tie.x + Math.cos(s.a) * .026 * s.r, ry = tie.y + Math.sin(s.a) * .02 * s.r, rz = tie.z + Math.sin(s.a) * .022 * s.r;
      const o = sim.ox[s.c] * CS + s.jx, al = sim.oa[s.c] * CS + s.jy; // đầu cọng bám đúng vị trí túm cọng trong mô phỏng
      let tx, ty, tz; if (wet) { tx = b.x + ca * o - sa * al - b.lagx * .25; ty = b.y + sa * o + ca * al - b.lagy * .25; tz = .006 + s.r * .008; } else { const w = .78; tx = b.x + ca * o * w - sa * al + b.lagx * -.8; ty = b.y + sa * o * w * .55 + ca * al + s.l - b.lagy * .8; tz = b.z * .75 + s.r * .02 - .02; }
      if (D > .01) { tx = lerp(tx, tie.x + Math.cos(s.a) * .06 * s.r - st.sx * .15, D); ty = lerp(ty, tie.y - .21 * s.t, D); tz = lerp(tz, tie.z + Math.sin(s.a) * .06 * s.r, D); }
      const mx = (rx + tx) / 2 + b.lagx * .45, my = (ry + ty) / 2 + b.lagy * .45, mz = Math.max(.012, (rz + tz) / 2 + (wet ? .028 : .008)), dL = clamp((sim.L[s.c] - .1) * 1.3), sh = .72 + .28 * Math.sin(s.a * 3 + i);
      for (let j = 0; j < 4; j++) {
        const t = j / 3, u = 1 - t, X = u * u * rx + 2 * u * t * mx + t * t * tx, Y = u * u * ry + 2 * u * t * my + t * t * ty, Z = u * u * rz + 2 * u * t * mz + t * t * tz, n = (i * 8 + j * 2) * 3, w = s.w * (1 - t * .45) / 2;
        const px = D > .5 ? 1 : Math.abs(ty - ry) > Math.abs(tx - rx) ? 1 : .3, py = px === 1 ? 0 : .95; P[n] = X - w * px; P[n + 1] = Y - w * py; P[n + 2] = Z; P[n + 3] = X + w * px; P[n + 4] = Y + w * py; P[n + 5] = Z;
        const m = clamp((t - .42 + .2 * (s.t - .9)) * 2.6) * dL * .95, g = sh * (.62 + .38 * t); for (let q = 0; q < 2; q++) { C[n + q * 3] = lerp(col[0] * g, l.r * .88, m); C[n + q * 3 + 1] = lerp(col[1] * g, l.g * .88, m); C[n + q * 3 + 2] = lerp(col[2] * g, l.b * .88, m); }
      }
    }
    this.straw.geometry.attributes.position.needsUpdate = this.straw.geometry.attributes.color.needsUpdate = true;
    this.U.uBr.value.set(b.x, b.y, b.z, D < .5 && this.broom.visible ? 1 : 0); this.U.uHand.value.copy(end);
  }
  makeTools() {
    const M = (c, r = .5, m = 0) => new THREE.MeshStandardMaterial({ color: lin(c), roughness: r, metalness: m }), T = this.tool = {}; const mk = (k, ...ms) => { const g = T[k] = new THREE.Group(); ms.forEach(([geo, mat, x, y, z, rx = 0, rz = 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; g.add(m); }); g.visible = false; this.s.add(g); };
    const B = (a, b, c) => new THREE.BoxGeometry(a, b, c), C = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 18);
    mk('scrape', [B(.13, .075, .003), M('#c9d0d3', .25, .7), 0, -.035, .02, .35], [C(.013, .019, .14), M('#c8402b'), 0, -.15, .075, .6]);
    mk('spray', [C(.045, .05, .15), new THREE.MeshStandardMaterial({ color: lin('#5fb6d9'), roughness: .15, transparent: true, opacity: .8 }), .02, -.23, .2], [C(.018, .03, .05), M('#fff'), .02, -.13, .2], [B(.03, .035, .09), M('#d3271f'), .02, -.1, .17], [B(.014, .055, .012), M('#d3271f'), .02, -.135, .135, -.4]);
    const cl = new THREE.PlaneGeometry(.2, .16, 12, 10), p = cl.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .012 + .012 * Math.sin(p.getX(i) * 50 + 1) * Math.cos(p.getY(i) * 44)); cl.computeVertexNormals(); const [c, q] = cv(64, 64); q.fillStyle = '#f0ede4'; q.fillRect(0, 0, 64, 64); q.fillStyle = 'rgba(200,64,43,.55)'; q.fillRect(0, 10, 64, 14); q.fillRect(10, 0, 14, 64); q.fillStyle = 'rgba(29,92,99,.5)'; q.fillRect(0, 40, 64, 8); q.fillRect(40, 0, 8, 64);
    const rm = new THREE.MeshStandardMaterial({ map: tex(c, [2, 2]), roughness: .95, side: THREE.DoubleSide }); mk('rag', [cl, rm, 0, 0, .012]);
    mk('lamp', [C(.022, .03, .13), M('#2b2f31', .3, .4), .02, -.12, .28, .9], [C(.04, .026, .05), M('#eaa92c', .3), .02, -.07, .23, .9]);
  }
  makeCat() {
    const g = this.cat = new THREE.Group(), f = new THREE.MeshStandardMaterial({ color: lin('#8b7355'), roughness: .95 }), d = new THREE.MeshStandardMaterial({ color: lin('#4a3a29'), roughness: .95 }), w = new THREE.MeshStandardMaterial({ color: lin('#efe6d6'), roughness: .95 });
    const S = (r, m, x, y, z, a = 1, b = 1, c = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), m); o.position.set(x, y, z); o.scale.set(a, b, c); o.castShadow = true; g.add(o); return o; };
    S(.085, f, 0, .19, 0, 1.75, .95, .85); for (let i = -2; i < 3; i++) S(.082, d, i * .05, .2, 0, .16, 1 - Math.abs(i) * .06, .88); this.catHead = S(.066, f, .17, .265, 0); S(.03, w, .215, .245, 0, 1, .8, 1.1);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.ConeGeometry(.024, .05, 4), d); e.position.set(.16, .33, s * .036); g.add(e); S(.0095, new THREE.MeshStandardMaterial({ color: lin('#d6d43a'), roughness: .1 }), .224, .28, s * .026); }
    this.legs = [[.1, .035], [.1, -.035], [-.1, .035], [-.1, -.035]].map(([x, z]) => { const p = new THREE.Group(); p.position.set(x, .15, z); const l = new THREE.Mesh(new THREE.CylinderGeometry(.019, .016, .14, 8), f); l.position.y = -.07; l.castShadow = true; p.add(l); g.add(p); return p; });
    const tp = new THREE.CatmullRomCurve3([new V3(-.13, .2, 0), new V3(-.21, .24, 0), new V3(-.23, .34, 0), new V3(-.2, .42, .01)]), t = new THREE.Mesh(new THREE.TubeGeometry(tp, 12, .014, 8), d); t.castShadow = true; g.add(t);
    this.catSpots = []; g.visible = false; this.s.add(g);
  }
  // Co cat.glb thi vut het hinh cau cu, dung model Blender va noi lai 4 chan.
  swapCat() {
    if (this.catSwapped || typeof ASSETS === 'undefined' || !ASSETS.cat) return;
    this.catSwapped = true; const g = this.cat; g.clear(); this.catSpots = [];
    const m = ASSETS.cat.clone(true); g.add(m);
    const L = [0, 1, 2, 3].map(i => partOf(m, 'leg' + i)).filter(Boolean);
    if (L.length === 4) { this.legs = L; this.catAxis = spinAxis(L[0]); }
  }
  // ---------- chủ nhà 3D ----------
  // Hiện lúc nghiệm thu và lúc đuổi thợ: khi đó không ai quét nên đứng che tường cũng không sao.
  person(key) { // bản sao một nhân vật, kèm sẵn các khớp
    const g = ASSETS.people[key].clone(true), P = n => partOf(g, n);
    g.J = { head: P('head'), armL: P('arm_l'), armR: P('arm_r'), foreL: P('fore_l'), foreR: P('fore_r'), legL: P('leg_l'), legR: P('leg_r'), bl: P('brow_l'), br: P('brow_r'), smile: P('mouth_smile'), frown: P('mouth_frown'), open: P('mouth_open') };
    const J = g.J; J.blY = J.bl?.position.y; J.brY = J.br?.position.y; J.rest = J.foreL?.position.clone().normalize();
    const skin = new Map(); g.traverse(o => { if (o.isMesh && o.material.name?.startsWith('skin_')) { if (!skin.has(o.material)) { const m = o.material.clone(); skin.set(o.material, m); } o.material = skin.get(o.material); } });
    J.skin = [...skin].map(([a, m]) => [m, a.color]);
    this.express(g, 'ok', false, 0); this.s.add(g); return g;
  }
  express(g, mood, talk, t) { // mặt: miệng, lông mày, đỏ mặt
    const J = g.J, mad = mood === 'mad', rage = mood === 'rage', open = talk && Math.sin(t * 19) > -.1;
    if (J.open) J.open.visible = open;
    if (J.frown) J.frown.visible = !open && (mad || rage);
    if (J.smile) J.smile.visible = !open && !mad && !rage;
    const tilt = rage ? .5 : mad ? .36 : 0, lift = mood === 'happy' ? .012 : mad || rage ? -.007 : 0;
    if (J.bl) { J.bl.rotation.z = tilt; J.bl.position.y = J.blY + lift; }
    if (J.br) { J.br.rotation.z = -tilt; J.br.position.y = J.brY + lift; }
    const flush = rage ? .6 : mad ? .32 : 0;
    for (const [m, base] of J.skin) m.color.copy(base).lerp(this.RED ??= new THREE.Color(.7, .05, .02), flush);
  }
  setOwner(who) {
    if (typeof ASSETS === 'undefined' || !ASSETS.people[who]) return null;
    if (this.ownerWho !== who) { if (this.owner) this.s.remove(this.owner); this.owner = this.person(who); this.ownerWho = who; }
    this.owner.visible = false; return this.owner;
  }
  // aim: điểm trên tường cần chỉ vào. mood: 'happy' giơ ngón cái, 'mad' chống nạnh dậm chân, 'rage' nhảy dựng hai tay
  poseOwner(x, z, ry, aim, t = 0, mood = 'ok', talk = false) {
    const g = this.owner; if (!g) return;
    const J = g.J, rage = mood === 'rage', mad = mood === 'mad', happy = mood === 'happy';
    const hop = rage ? Math.abs(Math.sin(t * 11)) * .085 : mad ? Math.abs(Math.sin(t * 8)) * .016 : happy ? Math.abs(Math.sin(t * 5)) * .016 : 0;
    g.visible = true; g.position.set(x + (rage ? Math.sin(t * 37) * .01 : 0), hop, z); g.rotation.set(0, ry + Math.sin(t * .7) * .05, mad ? Math.sin(t * 16) * .02 : 0);
    this.express(g, mood, talk, t);
    if (J.head) J.head.rotation.set(happy ? Math.sin(t * 7) * .18 : rage ? -.1 : Math.sin(t * 1.7) * .02, mad ? Math.sin(t * 9) * .3 : 0, Math.sin(t * 1.1) * .03);
    for (const a of [J.armL, J.armR, J.foreL, J.foreR, J.legL, J.legR]) a?.rotation.set(0, 0, 0);
    if (rage) { // vung cả hai tay lên trời, giậm chân
      J.armL?.rotation.set(Math.sin(t * 17) * .4, 0, 2.35 + Math.sin(t * 14) * .3); J.armR?.rotation.set(Math.cos(t * 17) * .4, 0, -2.35 - Math.sin(t * 14) * .3);
      J.foreL?.rotation.set(0, 0, .35); J.foreR?.rotation.set(0, 0, -.35);
      J.legL?.rotation.set(-Math.max(0, Math.sin(t * 11)) * .5, 0, 0); return;
    }
    if (mad) { J.armR?.rotation.set(0, 0, -.62); J.foreR?.rotation.set(-.25, 0, 1.75); } // chống nạnh
    else if (happy) { J.armR?.rotation.set(-.35, 0, -.1); J.foreR?.rotation.set(-1.7, 0, 0); } // giơ tay khen
    else if (talk) J.foreR?.rotation.set(-.7 - Math.sin(t * 6) * .35, 0, 0);
    if (J.armL && aim) {
      g.updateMatrixWorld(true);
      const d = g.worldToLocal(aim.clone()).sub(J.armL.position).normalize();
      J.armL.quaternion.setFromUnitVectors(J.rest, d);
    } else if (mad) { J.armL?.rotation.set(0, 0, .62); J.foreL?.rotation.set(-.25, 0, -1.75); }
  }
  hideOwner() { if (this.owner) this.owner.visible = false; }
  // ---------- cu Tí ----------
  // run: đang chạy (vung tay, sải chân); reach: giơ tay đập tường
  poseKid(x, z, ry, t, run, reach) {
    if (!this.kid) { if (typeof ASSETS === 'undefined' || !ASSETS.people.kid) return false; this.kid = this.person('kid'); }
    const J = this.kid.J, w = Math.sin(t * 14);
    this.kid.visible = true; this.kid.position.set(x, run ? Math.abs(w) * .05 : 0, z); this.kid.rotation.y = ry;
    this.express(this.kid, 'ok', run, t);
    J.armL?.rotation.set(reach ? -1.9 : run ? w * 1.0 : 0, 0, 0); J.armR?.rotation.set(reach ? -1.9 : run ? -w * 1.0 : 0, 0, 0);
    J.foreL?.rotation.set(reach ? -.3 : run ? -.9 : 0, 0, 0); J.foreR?.rotation.set(reach ? -.3 : run ? -.9 : 0, 0, 0);
    J.legL?.rotation.set(run ? -w * .75 : 0, 0, 0); J.legR?.rotation.set(run ? w * .75 : 0, 0, 0);
    return true;
  }
  hideKid() { if (this.kid) this.kid.visible = false; }
  shakeOffCat() { for (const m of this.catSpots) m.parent?.remove(m); this.catSpots.length = 0; }
  hideOwner() { if (this.owner) this.owner.visible = false; }

  // ---------- giọt rơi ----------
  drop(x, y, z, vx, vy, vz, r, water) { if (this.drops.length < 250) this.drops.push({ x, y, z, vx, vy, vz, r, water }); }
  chip(x, y, n) { for (let i = 0; i < n && this.chips.length < 118; i++) this.chips.push({ x: x + rnd(-.05, .05), y, z: .02, vx: rnd(-.3, .3), vy: rnd(-.2, .4), vz: rnd(.1, .7), r: rnd(.004, .013), a: rnd(6), life: 0 }); }
  splat(x, z, r, ang = null) { // trả về 'floor' | 'tarp'
    x = clamp(x, -1.28, 1.28); if (z < 0 || z > 2.55) return 'out'; const onT = this.tarp.visible && z < this.tarpZ - .01 && Math.abs(x) < 1.27, q = onT ? this.bx : this.fx, S = this.FP, X = (x + 1.3) * S, Y = z * S, R = r * S;
    q.save(); q.translate(X, Y); q.rotate(ang ?? rnd(6)); q.fillStyle = this.limeCss; q.globalAlpha = .93; q.beginPath(); const n = 11; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, k = R * (1 + (i % n % 2 ? .22 : -.12) * rnd(.4, 1)); q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k * (ang === null ? 1 : 2.2), Math.sin(a) * k); } q.fill();
    for (let i = 0; i < 5; i++) { const a = rnd(6.28), d = R * rnd(1.3, 2.4); q.beginPath(); q.arc(Math.cos(a) * d, Math.sin(a) * d, R * rnd(.08, .24), 0, 7); q.fill(); }
    q.globalAlpha = .35; q.fillStyle = '#fff'; q.beginPath(); q.arc(-R * .25, -R * .25, R * .3, 0, 7); q.fill(); q.restore();
    if (onT) { this.bt.needsUpdate = true; return 'tarp'; } this.ft.needsUpdate = true;
    const c = 50, g = Math.ceil(r * c), gx = (x + 1.3) * c, gz = z * c; for (let j = -g; j <= g; j++) for (let i = -g; i <= g; i++) { const a = Math.floor(gx + i), b = Math.floor(gz + j); if (a < 0 || b < 0 || a > 129 || b > 129 || Math.hypot(i, j) > r * c + .5) continue; const k = b * 130 + a; this.FG[k] = Math.min(1, this.FG[k] + Math.min(1, r * c)); this.FA[k] = this.time; }
    return 'floor';
  }
  wipeFloor(x, z, r, dt) {
    const q = this.fx, S = this.FP; let got = 0, dry = 0, n = 0; const c = 50, g = Math.ceil(r * c), gx = (x + 1.3) * c, gz = z * c;
    for (let j = -g; j <= g; j++) for (let i = -g; i <= g; i++) { const a = Math.floor(gx + i), b = Math.floor(gz + j); if (a < 0 || b < 0 || a > 129 || b > 129 || Math.hypot(i, j) > g) continue; const k = b * 130 + a; if (this.FG[k] > 0) { n++; const old = this.time - this.FA[k] > 14; dry += old; const m = this.FG[k] * (1 - Math.exp(-dt * (old ? 4 : 15))); this.FG[k] -= m; got += m; if (this.FG[k] < .06) this.FG[k] = 0; } }
    q.save(); q.globalCompositeOperation = 'destination-out'; const al = 1 - Math.exp(-dt * (dry > n / 2 ? 5 : 17)); const gr = q.createRadialGradient((x + 1.3) * S, z * S, r * S * .55, (x + 1.3) * S, z * S, r * S * 1.12); gr.addColorStop(0, `rgba(0,0,0,${al})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = gr; q.beginPath(); q.arc((x + 1.3) * S, z * S, r * S * 1.12, 0, 7); q.fill(); q.restore();
    if (n) this.ft.needsUpdate = true; return got;
  }
  floorDirt() { let s = 0; for (const v of this.FG) s += v > .1 ? 1 : 0; return s * 4; } // cm²
  stick2(p, x, y, z, r) { const m = new THREE.Mesh(this.spG ??= new THREE.SphereGeometry(1, 8, 6), this.dropM); m.scale.set(r * 1.5, r * .8, r * 1.5); p.g.updateMatrixWorld(); m.position.copy(p.g.worldToLocal(this.ps.set(x, y, z))); p.g.add(m); p.spots.push(m); }
  stepDrops(dt, hit) {
    for (const d of this.drops) {
      d.vy -= 9.8 * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; if (d.z < .01) { d.z = .01; d.vz = 0; } if (Math.abs(d.x) > 1.29) { d.dead = 1; continue; }
      if (d.water) { if (d.y <= 0) d.dead = 1; continue; } // hạt nước xịt: không dính bẩn
      for (const p of this.props) if (d.y < p.h && d.y > .02 && Math.abs(d.x - p.x) < p.hw && Math.abs(d.z - p.z) < p.hw) { this.stick2(p, d.x, Math.min(p.h, d.y), d.z, d.r); d.dead = 1; this.objHits++; hit('prop', d, p); break; }
      if (!d.dead && this.cat.visible && d.y < .32 && Math.abs(d.x - this.cat.position.x) < .2 && Math.abs(d.z - this.cat.position.z) < .11) { d.dead = 1; if (this.catSpots.length < 24) { const p = { g: this.cat, spots: this.catSpots }; this.stick2(p, d.x, Math.max(.2, Math.min(.27, d.y)), d.z, d.r * 1.3); } hit('cat', d); }
      if (!d.dead && d.y <= 0) { d.dead = 1; hit(this.splat(d.x, d.z, d.r * rnd(2, 3)), d); }
    }
    this.drops = this.drops.filter(d => !d.dead);
    for (const c of this.chips) { if (c.y > .006) { c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y = Math.max(.006, c.y + c.vy * dt); c.z += c.vz * dt; c.a += dt * 9; } else c.life += dt; } this.chips = this.chips.filter(c => c.life < 14);
    const put = (im, a, f) => { a.forEach((d, i) => { f(d); im.setMatrixAt(i, this.mt.compose(this.ps, this.qt, this.sc)); }); im.count = a.length; im.instanceMatrix.needsUpdate = true; };
    put(this.di, this.drops, d => { this.ps.set(d.x, d.y, d.z); this.qt.identity(); this.sc.set(d.r, d.r * (1 + Math.min(1.6, Math.abs(d.vy) * .3)), d.r); });
    put(this.ci, this.chips, d => { this.ps.set(d.x, d.y, d.z); this.qt.setFromAxisAngle(this.sc.set(.6, .5, .62), d.a); this.sc.setScalar(d.r); });
  }
  syncStraws() { const L = this.sim.straws; if (this.strawG.children.length === L.length) return; this.strawG.clear(); this.stM ??= new THREE.MeshStandardMaterial({ color: lin('#a8752d'), roughness: .8 }); for (const s of L) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.0022, .0016, s.l * CS, 5), this.stM); m.position.set(s.x * CS - 1.3, s.y * CS, .008); m.rotation.z = s.a; this.strawG.add(m); } }
  render(dt, time) { this.time = time; this.U.uTime.value += dt; { const P = this.dustP, t = this.U.uTime.value; for (let i = 0; i < P.length; i += 3) { P[i] += Math.sin(t * .5 + i) * .0005; P[i + 1] -= dt * .018; if (P[i + 1] < .05) P[i + 1] = 2.7; } this.dust.geometry.attributes.position.needsUpdate = true; this.rays.opacity = .34 * (1 - this.U.uLamp.value) * (.85 + .15 * Math.sin(t * .4)); } this.tA.needsUpdate = this.tB.needsUpdate = true; this.syncStraws(); if (this.fanBlade) this.fanBlade.rotation[this.fanAxis || 'z'] += dt * (this.fanOn ? 26 : 0); this.r.render(this.s, this.cam); }
}
