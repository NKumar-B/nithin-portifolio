/* Fixed full-screen WebGL backdrop: a displaced iridescent core, wireframe
   shell, orbital rings, a particle galaxy and floating shards. The camera
   and core react to the mouse and travel with page scroll. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const canvas = document.getElementById('webgl');
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = () => window.innerWidth < 900;
const lowPower = window.innerWidth < 600 || (navigator.hardwareConcurrency || 8) <= 4;

const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, lowPower ? 1.25 : 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x05060f, 0.035);
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 9);

  const palette = {
    c1: new THREE.Color('#22d3ee'),
    c2: new THREE.Color('#8b5cf6'),
    c3: new THREE.Color('#ec4899')
  };

  /* ---------- Core ---------- */
  const rig = new THREE.Group();
  scene.add(rig);

  const coreUniforms = {
    uTime: { value: 0 },
    uDistort: { value: 0.32 },
    uFreq: { value: 1.35 },
    uC1: { value: palette.c1.clone() },
    uC2: { value: palette.c2.clone() },
    uC3: { value: palette.c3.clone() },
    uGlow: { value: 1 }
  };
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.35, lowPower ? 48 : 96),
    new THREE.ShaderMaterial({
      uniforms: coreUniforms,
      vertexShader: NOISE + /* glsl */`
        uniform float uTime; uniform float uDistort; uniform float uFreq;
        varying vec3 vPos; varying float vNoise; varying vec3 vWorldN;
        void main(){
          float n = snoise(normal * uFreq + vec3(uTime * 0.28));
          float n2 = snoise(normal * uFreq * 3.0 - vec3(uTime * 0.4)) * 0.25;
          float d = (n + n2);
          vNoise = d;
          vec3 pos = position + normal * d * uDistort;
          vec4 mv = modelViewMatrix * vec4(pos, 1.0);
          vPos = mv.xyz;
          vWorldN = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */`
        uniform vec3 uC1; uniform vec3 uC2; uniform vec3 uC3; uniform float uTime; uniform float uGlow;
        varying vec3 vPos; varying float vNoise; varying vec3 vWorldN;
        void main(){
          vec3 n = normalize(cross(dFdx(vPos), dFdy(vPos)));
          vec3 v = normalize(-vPos);
          float fres = pow(1.0 - clamp(abs(dot(n, v)), 0.0, 1.0), 2.2);
          float t = clamp(vNoise * 0.5 + 0.5, 0.0, 1.0);
          vec3 base = mix(uC2, uC1, smoothstep(0.15, 0.75, t));
          base = mix(base, uC3, smoothstep(0.7, 1.0, t) * 0.85);
          float bands = sin(vNoise * 18.0 + uTime * 1.2) * 0.5 + 0.5;
          vec3 col = base * 0.12;
          col += base * fres * 1.6 * uGlow;
          col += uC1 * pow(bands, 12.0) * 0.35 * uGlow;
          col += vec3(1.0) * pow(fres, 7.0) * 0.5;
          float scan = smoothstep(0.985, 1.0, sin(vWorldN.y * 30.0 - uTime * 2.2) * 0.5 + 0.5);
          col += uC1 * scan * 0.5;
          gl_FragColor = vec4(col, 1.0);
        }`
    })
  );
  rig.add(core);

  const shellGeo = new THREE.IcosahedronGeometry(1.95, 1);
  const shell = new THREE.LineSegments(
    new THREE.WireframeGeometry(shellGeo),
    new THREE.LineBasicMaterial({ color: palette.c1, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  rig.add(shell);

  const vertsMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.05, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const shellPts = new THREE.Points(shellGeo, vertsMat);
  shell.add(shellPts);

  /* ---------- Rings ---------- */
  const rings = new THREE.Group();
  rig.add(rings);
  const ringDefs = [
    { r: 2.55, t: 0.006, c: palette.c1, rx: 1.25, ry: 0.2, o: 0.85 },
    { r: 2.95, t: 0.004, c: palette.c2, rx: 1.0, ry: -0.5, o: 0.7 },
    { r: 3.45, t: 0.003, c: palette.c3, rx: 1.75, ry: 0.6, o: 0.45 }
  ];
  const ringMeshes = ringDefs.map(d => {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(d.r, d.t, 6, 240),
      new THREE.MeshBasicMaterial({ color: d.c, transparent: true, opacity: d.o, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    m.rotation.set(d.rx, d.ry, 0);
    rings.add(m);
    // a bright "satellite" riding each ring
    const sat = new THREE.Mesh(
      new THREE.SphereGeometry(0.045, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    m.add(sat);
    m.userData = { sat, r: d.r, speed: 0.4 + Math.random() * 0.5, phase: Math.random() * 6.28 };
    return m;
  });

  /* ---------- Particle galaxy ---------- */
  const COUNT = lowPower ? 1400 : 4200;
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  const sizes = new Float32Array(COUNT);
  const seeds = new Float32Array(COUNT);
  const cols = [palette.c1, palette.c2, palette.c3, new THREE.Color('#ffffff')];
  for (let i = 0; i < COUNT; i++) {
    const galaxy = i < COUNT * 0.55;
    let x, y, z;
    if (galaxy) {
      // spiral arms around the core
      const arm = i % 3;
      const r = 3.8 + Math.pow(Math.random(), 1.6) * 16;
      const ang = arm * (Math.PI * 2 / 3) + r * 0.32;
      const spread = 0.35 + r * 0.09;
      x = Math.cos(ang) * r + (Math.random() - 0.5) * spread * 2;
      z = Math.sin(ang) * r + (Math.random() - 0.5) * spread * 2;
      y = (Math.random() - 0.5) * spread * 0.9;
    } else {
      // deep-space dust sphere
      const r = 12 + Math.random() * 40;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      x = r * Math.sin(ph) * Math.cos(th);
      y = r * Math.sin(ph) * Math.sin(th);
      z = r * Math.cos(ph);
    }
    pos.set([x, y, z], i * 3);
    const c = cols[Math.random() < 0.18 ? 3 : (Math.random() * 3) | 0];
    col.set([c.r, c.g, c.b], i * 3);
    sizes[i] = Math.random() * 1.6 + 0.4;
    seeds[i] = Math.random() * 100;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  pGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
  pGeo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));
  const pUniforms = { uTime: { value: 0 }, uPR: { value: renderer.getPixelRatio() } };
  const particles = new THREE.Points(pGeo, new THREE.ShaderMaterial({
    uniforms: pUniforms,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */`
      attribute float aSize; attribute float aSeed;
      uniform float uTime; uniform float uPR;
      varying vec3 vColor; varying float vTw;
      void main(){
        vColor = color;
        vTw = 0.55 + 0.45 * sin(uTime * 1.6 + aSeed);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uPR * (34.0 / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */`
      varying vec3 vColor; varying float vTw;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        a = pow(a, 1.8);
        gl_FragColor = vec4(vColor, a * vTw);
      }`
  }));
  particles.rotation.x = 0.35;
  scene.add(particles);

  /* ---------- Floating shards ---------- */
  const shards = new THREE.Group();
  scene.add(shards);
  const shardGeos = [new THREE.OctahedronGeometry(0.16), new THREE.TetrahedronGeometry(0.18), new THREE.IcosahedronGeometry(0.13, 0)];
  const SHARDS = lowPower ? 10 : 22;
  for (let i = 0; i < SHARDS; i++) {
    const g = shardGeos[i % shardGeos.length];
    const c = cols[i % 3];
    const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, wireframe: true, transparent: true, opacity: 0.6 }));
    const r = 5.5 + Math.random() * 7;
    m.userData = { r, a: Math.random() * Math.PI * 2, s: (0.05 + Math.random() * 0.12) * (Math.random() < 0.5 ? -1 : 1), y: (Math.random() - 0.5) * 6, spin: Math.random() * 0.02 + 0.005 };
    m.scale.setScalar(0.6 + Math.random() * 1.4);
    shards.add(m);
  }

  /* ---------- Post ---------- */
  let composer = null, bloom = null;
  if (!lowPower) {
    composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(window.innerWidth, window.innerHeight), 0.95, 0.75, 0.12);
    composer.addPass(bloom);
    composer.addPass(new OutputPass());
  }

  /* ---------- Interaction ---------- */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0, speed: 0 };
  let lastMX = 0, lastMY = 0;
  window.addEventListener('pointermove', e => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    const dx = e.clientX - lastMX, dy = e.clientY - lastMY;
    mouse.speed = Math.min(1, mouse.speed + Math.sqrt(dx * dx + dy * dy) / 600);
    lastMX = e.clientX; lastMY = e.clientY;
  }, { passive: true });

  let scrollP = 0, lastScrollY = window.scrollY, scrollVel = 0;
  const readScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    scrollP = max > 0 ? window.scrollY / max : 0;
  };
  window.addEventListener('scroll', readScroll, { passive: true });
  readScroll();

  // Keyframes for the core's journey down the page (p = scroll progress)
  // After the hero the core recedes into deep space (z) and drifts between the
  // far edges, dimmed, so it never competes with readable content.
  // `rel` keyframes give x as a fraction of the visible half-width at that depth,
  // so the core hugs the screen edges whatever the aspect ratio.
  const KF = [
    { p: 0.00, x: 2.35, y: 0.05, z: 0, s: 1.0, g: 1.0 },
    { p: 0.05, x: 0.93, y: 1.5, z: -9, s: 0.9, g: 0.32, rel: 1 },
    { p: 0.30, x: 0.93, y: -1.0, z: -9, s: 0.9, g: 0.32, rel: 1 },
    { p: 0.36, x: -0.93, y: 1.0, z: -9, s: 0.9, g: 0.32, rel: 1 },
    { p: 0.62, x: -0.93, y: -1.0, z: -9, s: 0.9, g: 0.32, rel: 1 },
    { p: 0.68, x: 0.93, y: 1.0, z: -9, s: 0.9, g: 0.32, rel: 1 },
    { p: 0.93, x: 0.93, y: 0.0, z: -9, s: 0.9, g: 0.32, rel: 1 },
    { p: 1.00, x: 0.0, y: 0.6, z: -6, s: 1.0, g: 0.85 }
  ];
  const TAN = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const absX = kf => kf.rel ? kf.x * (camera.position.z - kf.z) * TAN * camera.aspect : kf.x;
  const sample = p => {
    for (let i = 0; i < KF.length - 1; i++) {
      const a = KF[i], b = KF[i + 1];
      if (p >= a.p && p <= b.p) {
        let t = (p - a.p) / (b.p - a.p);
        t = t * t * (3 - 2 * t);
        const L = k => a[k] + (b[k] - a[k]) * t;
        const ax = absX(a), bx = absX(b);
        return { x: ax + (bx - ax) * t, y: L('y'), z: L('z'), s: L('s'), g: L('g') };
      }
    }
    return KF[KF.length - 1];
  };

  const hueA = palette.c1.clone(), hueB = palette.c2.clone(), hueC = palette.c3.clone();
  const tmp = new THREE.Color();

  /* ---------- Loop ---------- */
  const clock = new THREE.Clock();
  let intro = 0; // 0→1 entrance scale
  window.addEventListener('app:intro', () => { introStart = clock.getElapsedTime(); });
  let introStart = -1;

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const tScale = reduced ? 0.25 : 1;
    const t = clock.getElapsedTime() * tScale;

    // entrance
    if (introStart >= 0) intro = Math.min(1, (clock.getElapsedTime() - introStart) / 1.8);
    const introE = 1 - Math.pow(1 - intro, 3);

    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    mouse.speed *= 0.94;

    const sy = window.scrollY;
    scrollVel += ((sy - lastScrollY) - scrollVel) * 0.2;
    lastScrollY = sy;
    const sv = Math.min(1, Math.abs(scrollVel) / 60);

    const k = sample(scrollP);
    const mob = isMobile();
    const inHero = scrollP < 0.035;
    const tx = mob ? 0 : k.x;
    const ty = mob ? (inHero ? 1.75 : 0) : k.y;
    const tz = mob ? (inHero ? 0 : -16) : k.z;
    const ts = (mob ? k.s * 0.75 : k.s) * (0.35 + 0.65 * introE);
    const tg = mob && !inHero ? 0.16 : k.g;
    rig.position.x += (tx - rig.position.x) * 0.06;
    rig.position.y += (ty + Math.sin(t * 0.8) * 0.08 - rig.position.y) * 0.06;
    rig.position.z += (tz - rig.position.z) * 0.06;
    const cs = rig.scale.x + (ts - rig.scale.x) * 0.06;
    rig.scale.setScalar(cs);

    coreUniforms.uTime.value = t;
    coreUniforms.uDistort.value += ((0.28 + mouse.speed * 0.35 + sv * 0.35) - coreUniforms.uDistort.value) * 0.08;
    coreUniforms.uGlow.value += (tg - coreUniforms.uGlow.value) * 0.06;
    const glow = coreUniforms.uGlow.value;
    shell.material.opacity = 0.22 * glow;
    vertsMat.opacity = 0.9 * glow;
    ringMeshes.forEach((m, i) => { m.material.opacity = ringDefs[i].o * (0.25 + 0.75 * glow); });
    if (bloom) bloom.strength = 0.45 + 0.5 * glow;

    // slow palette drift along the page
    const shift = scrollP * 0.35 + Math.sin(t * 0.1) * 0.03;
    tmp.copy(hueA).offsetHSL(shift, 0, 0); coreUniforms.uC1.value.copy(tmp);
    tmp.copy(hueB).offsetHSL(shift, 0, 0); coreUniforms.uC2.value.copy(tmp);
    tmp.copy(hueC).offsetHSL(shift, 0, 0); coreUniforms.uC3.value.copy(tmp);
    shell.material.color.copy(coreUniforms.uC1.value);

    core.rotation.y = t * 0.15 + mouse.x * 0.4;
    core.rotation.x = t * 0.08 - mouse.y * 0.3;
    shell.rotation.y = -t * 0.12 + scrollP * 4;
    shell.rotation.z = t * 0.05;
    rings.rotation.y = t * 0.1 + scrollP * 3;
    rings.rotation.x = mouse.y * 0.25;
    ringMeshes.forEach((m, i) => {
      m.rotation.z = t * (0.2 + i * 0.08) * (i % 2 ? -1 : 1);
      const u = m.userData, a = t * u.speed + u.phase;
      u.sat.position.set(Math.cos(a) * u.r, Math.sin(a) * u.r, 0);
    });

    particles.rotation.y = t * 0.02 + scrollP * 1.6;
    particles.rotation.z = scrollP * 0.4;
    pUniforms.uTime.value = t;

    shards.children.forEach(m => {
      const u = m.userData;
      u.a += u.s * dt;
      m.position.set(Math.cos(u.a) * u.r, u.y + Math.sin(t + u.r) * 0.3, Math.sin(u.a) * u.r - 4);
      m.rotation.x += u.spin; m.rotation.y += u.spin * 1.3;
    });
    shards.position.copy(rig.position).multiplyScalar(0.4);

    // camera: parallax + scroll dolly
    const camZ = (mob ? 11 : 9) + Math.sin(scrollP * Math.PI) * 1.2 - (1 - introE) * -4;
    camera.position.x += (mouse.x * 0.7 - camera.position.x) * 0.04;
    camera.position.y += (mouse.y * 0.45 - scrollP * 0.6 - camera.position.y) * 0.04;
    camera.position.z += (camZ - camera.position.z) * 0.05;
    camera.lookAt(0, -scrollP * 0.6, 0);

    if (composer) composer.render(); else renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }

  function onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    if (composer) { composer.setSize(w, h); bloom.setSize(w, h); }
    pUniforms.uPR.value = renderer.getPixelRatio();
    readScroll();
  }
  window.addEventListener('resize', onResize);

  frame();
  document.documentElement.classList.add('webgl-ready');
}

try {
  init();
} catch (err) {
  console.warn('WebGL unavailable, using CSS fallback.', err);
  document.documentElement.classList.add('no-webgl');
}
