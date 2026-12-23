/**
 * PlusUltra 의 달을 웹으로 옮긴 것.
 *
 * 표면과 고도는 NASA CGI Moon Kit(LROC, LOLA), 지질시대와 암석층은 USGS 지질도,
 * 격자는 앱과 같은 S2 방식(구를 정육면체 여섯 면에 투영해 넷씩 나눔)으로 그린다.
 *
 * mountMoon(host)           서비스 페이지. 왼쪽 목록이 달의 층을 바꾼다
 * mountStory(host)          프로젝트 페이지. 스크롤이 달을 돌린다
 */
import {
  BufferAttribute, BufferGeometry, Group, LineBasicMaterial, LineSegments, LinearFilter,
  LinearMipmapLinearFilter, Mesh, PerspectiveCamera, Points, RepeatWrapping, Scene,
  ShaderMaterial, SphereGeometry, SRGBColorSpace, TextureLoader, Vector3, WebGLRenderer,
} from 'three';
import { SITES } from './moon-sites.js';

const RAD = Math.PI / 180;
const FOV = 26;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/** 이름을 늘 달아 두는 곳. 나머지는 손을 올리면 보인다 */
const NAMED = ['아폴로 11호', '아폴로 15호', '루나 9호', '창어 3호', '찬드라얀 3호', '서베이어 7호', '블루고스트 M1'];

/** 층마다 달이 취하는 자세. 값은 모두 부드럽게 따라간다 */
export const LAYERS = {
  surface: { lat: 6, lon: -18, sites: 0, age: 0, units: 0, grid: 0, flat: 0 },
  sites: { lat: 8, lon: 6, sites: 1, age: 0, units: 0, grid: 0, flat: 0.35 },
  age: { lat: 12, lon: -28, sites: 0, age: 1, units: 0, grid: 0, flat: 0.7 },
  units: { lat: -8, lon: -62, sites: 0, age: 0, units: 1, grid: 0, flat: 0.7 },
  grid: { lat: 20, lon: -12, sites: 0, age: 0, units: 0, grid: 1, flat: 0.2 },
};

const toXYZ = (lat, lon, r = 1, out = new Vector3()) => out.set(
  r * Math.cos(lat * RAD) * Math.cos(lon * RAD),
  r * Math.sin(lat * RAD),
  -r * Math.cos(lat * RAD) * Math.sin(lon * RAD),
);

/* ── S2 격자 ── */
const stToUv = (s) => (s >= 0.5 ? (4 * s * s - 1) / 3 : (1 - 4 * (1 - s) * (1 - s)) / 3);
const FACES = [
  (u, v) => [1, u, v], (u, v) => [-u, 1, v], (u, v) => [-u, -v, 1],
  (u, v) => [-1, -v, -u], (u, v) => [v, -1, -u], (u, v) => [v, u, -1],
];

function gridLines(div, skip, radius) {
  const pts = [];
  const seg = 40;
  const put = (face, s, t) => {
    const [x, y, z] = face(stToUv(s), stToUv(t));
    const l = radius / Math.hypot(x, y, z);
    pts.push(x * l, z * l, -y * l);
  };
  for (const face of FACES) {
    for (let i = 0; i <= div; i++) {
      if (skip && i % skip === 0) continue;
      for (let k = 0; k < seg; k++) {
        put(face, i / div, k / seg); put(face, i / div, (k + 1) / seg);
        put(face, k / seg, i / div); put(face, (k + 1) / seg, i / div);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pts), 3));
  return g;
}

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN, vE, vU, vP;
  void main() {
    vUv = uv;
    vec3 n = normalize(position);
    vec3 e = normalize(vec3(n.z, 0.0, -n.x) + vec3(1e-5, 0.0, 0.0));
    vN = normalize(normalMatrix * n);
    vE = normalize(normalMatrix * e);
    vU = normalize(normalMatrix * cross(n, e));
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vP = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }`;

const FRAG = /* glsl */ `
  uniform sampler2D tColor, tNormal, tAge, tUnits;
  uniform float uAge, uUnits, uGrid, uFlat;
  uniform vec3 uLight;
  varying vec2 vUv;
  varying vec3 vN, vE, vU, vP;
  void main() {
    vec3 nm = texture2D(tNormal, vUv).xyz;
    nm.xy = nm.xy * 2.0 - 1.0;
    vec3 n = normalize(vE * nm.x + vU * nm.y + vN * max(nm.z, 0.05));
    vec3 base = texture2D(tColor, vUv).rgb;
    float l = dot(base, vec3(0.2126, 0.7152, 0.0722));
    /* 원본 색 지도는 밝게 보정돼 있다. 바다와 고지대의 차이를 되살린다 */
    base = mix(vec3(l), base, 0.55) * smoothstep(0.02, 0.85, l) * 1.35;
    vec3 over = mix(texture2D(tAge, vUv).rgb, texture2D(tUnits, vUv).rgb, uUnits / max(uAge + uUnits, 0.001));
    float amt = clamp(uAge + uUnits, 0.0, 1.0);
    base = mix(base, over * (0.55 + 0.6 * l), amt * 0.92);
    base *= mix(1.0, 0.5, uGrid);
    float d = dot(n, uLight);
    float side = dot(vN, uLight);
    float lit = max(d, 0.0) * smoothstep(-0.12, 0.2, side);
    float relief = clamp(0.62 + (d - side) * 0.9, 0.0, 1.4);
    float shade = mix(lit * 1.55, relief * mix(0.35, 1.0, smoothstep(-0.5, 0.5, side)), uFlat);
    float rim = smoothstep(0.0, 0.22, dot(vN, normalize(vP)));
    gl_FragColor = vec4(base * (shade + 0.012) * mix(0.55, 1.0, rim), 1.0);
    #include <colorspace_fragment>
  }`;

function build(canvas, root, small) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75));
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const tilt = new Group();
  const spin = new Group();
  tilt.add(spin);
  scene.add(tilt);

  const loader = new TextureLoader();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const load = (name, color = true) => new Promise((ok, no) => {
    loader.load(`${root}images/plusultra/${name}.webp`, (t) => {
      t.wrapS = RepeatWrapping;
      t.anisotropy = aniso;
      t.minFilter = LinearMipmapLinearFilter;
      t.magFilter = LinearFilter;
      if (color) t.colorSpace = SRGBColorSpace;
      ok(t);
    }, undefined, no);
  });

  const u = {
    tColor: { value: null }, tNormal: { value: null }, tAge: { value: null }, tUnits: { value: null },
    uAge: { value: 0 }, uUnits: { value: 0 }, uGrid: { value: 0 }, uFlat: { value: 0 },
    uLight: { value: new Vector3(-0.8, 0.34, 0.5).normalize() },
  };
  spin.add(new Mesh(new SphereGeometry(1, 160, 96), new ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG })));

  const fine = new LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false });
  const bold = fine.clone();
  const gridFine = new LineSegments(gridLines(32, 4, 1.0015), fine);
  const gridBold = new LineSegments(gridLines(8, 0, 1.002), bold);
  spin.add(gridFine, gridBold);

  const pos = new Float32Array(SITES.length * 3);
  const at = SITES.map(([, lat, lon], i) => {
    const p = toXYZ(lat, lon, 1.006);
    p.toArray(pos, i * 3);
    return p;
  });
  const dotGeo = new BufferGeometry();
  dotGeo.setAttribute('position', new BufferAttribute(pos, 3));
  const dots = new Points(dotGeo, new ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uA: { value: 0 }, uS: { value: 11 * renderer.getPixelRatio() } },
    vertexShader: 'uniform float uS; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_PointSize = uS; }',
    fragmentShader: `uniform float uA; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0;
      float c = smoothstep(0.62, 0.5, r); float o = smoothstep(1.0, 0.85, r) * 0.45;
      gl_FragColor = vec4(mix(vec3(0.0), vec3(1.0), c), max(c, o) * uA); }`,
  }));
  spin.add(dots);

  return { renderer, scene, camera, tilt, spin, u, fine, bold, gridFine, gridBold, dots, at, load };
}

/** 달 하나를 세우고, 목표 자세를 바꾸는 손잡이를 돌려준다 */
async function createMoon(host, first, { drift = 0 } = {}) {
  const canvas = host.querySelector('canvas');
  const labels = host.querySelector('.moon-labels');
  const root = document.body.dataset.root ?? './';
  const small = Math.min(innerWidth, innerHeight) < 700;
  const m = build(canvas, root, small);
  const tail = small ? '-2k' : '';
  [m.u.tColor.value, m.u.tNormal.value] = await Promise.all([m.load('moon-color' + tail), m.load('moon-normal' + tail, false)]);
  m.u.tAge.value = m.u.tUnits.value = m.u.tColor.value;

  /* 색 지도는 처음 필요할 때 받는다 */
  const lazy = {};
  const need = (key, name) => {
    lazy[key] ??= m.load(name).then((t) => { m.u[key].value = t; wake(); });
    return lazy[key];
  };

  const goal = { size: 0.84, x: 0, y: 0, ...LAYERS.surface, ...first };
  const now = { ...goal };
  let free = 0;            /* 끌어서 더 돌린 경도 */
  let freeLat = 0;
  let velocity = 0;
  let dragging = false;
  let hover = -1;
  let visible = false;
  let raf = 0;
  let last = 0;
  let W = 0, H = 0;

  /* 이름표 */
  const tags = NAMED.filter((name) => !small || name !== '블루고스트 M1').map((name) => {
    const i = SITES.findIndex((s) => s[0] === name);
    const el = document.createElement('span');
    el.textContent = name;
    labels.append(el);
    return { i, el };
  });
  const tip = document.createElement('span');
  tip.className = 'tip';
  labels.append(tip);

  const size = () => {
    W = host.clientWidth; H = host.clientHeight;
    m.renderer.setSize(W, H, false);
    m.camera.aspect = W / H;
  };
  new ResizeObserver(() => { size(); wake(); }).observe(host);
  size();

  const v = new Vector3();
  const c = new Vector3();
  const project = (i) => {
    v.copy(m.at[i]).applyMatrix4(m.spin.matrixWorld);
    c.copy(m.camera.position).sub(v).normalize();
    const facing = v.clone().normalize().dot(c);
    v.project(m.camera);
    return { x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H, facing };
  };

  const place = (el, i, on) => {
    const p = project(i);
    const show = on && p.facing > 0.12;
    el.style.opacity = show ? 1 : 0;
    if (show) {
      /* .flip 은 오른쪽 기준이라 화면 폭만큼 되돌려 놓는다 */
      const flip = p.x > W - 190;
      el.classList.toggle('flip', flip);
      el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
    }
    return p;
  };

  function frame(t) {
    raf = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const k = REDUCED ? 1 : 1 - Math.exp(-dt * 4.2);
    let moving = 0;
    for (const key in goal) {
      const d = goal[key] - now[key];
      now[key] += d * k;
      moving += Math.abs(d);
    }
    if (!dragging) {
      free += velocity * dt;
      velocity *= Math.exp(-dt * 2.6);
      freeLat += (0 - freeLat) * (1 - Math.exp(-dt * 0.8));
      if (drift && !REDUCED && hover < 0) free += drift * dt;
    }

    const f = Math.tan((FOV / 2) * RAD) * now.size;
    m.camera.position.z = Math.sqrt(1 + 1 / (f * f));
    m.camera.setViewOffset(W, H, -now.x * W, now.y * H, W, H);
    m.spin.rotation.y = -Math.PI / 2 - (now.lon + free) * RAD;
    m.tilt.rotation.x = Math.max(-80, Math.min(80, now.lat + freeLat)) * RAD;

    m.u.uAge.value = now.age;
    m.u.uUnits.value = now.units;
    m.u.uGrid.value = now.grid;
    m.u.uFlat.value = now.flat;
    m.fine.opacity = now.grid * 0.3;
    m.bold.opacity = now.grid * 0.8;
    m.gridFine.visible = m.gridBold.visible = now.grid > 0.01;
    m.dots.material.uniforms.uA.value = now.sites;
    m.dots.visible = now.sites > 0.01;

    m.renderer.render(m.scene, m.camera);
    const on = now.sites > 0.6;
    for (const { i, el } of tags) place(el, i, on && i !== hover);
    if (hover >= 0) place(tip, hover, on); else tip.style.opacity = 0;

    if (visible && (moving > 0.002 || drift || dragging || Math.abs(velocity) > 0.05)) wake();
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(frame); }

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; last = performance.now(); wake(); }).observe(host);

  /* 돌리기. 세로 스크롤은 막지 않는다 */
  const grab = host.querySelector('[data-grab]');
  if (grab) {
    let px = 0, py = 0, pt = 0;
    grab.addEventListener('pointerdown', (e) => {
      dragging = true; velocity = 0; px = e.clientX; py = e.clientY; pt = e.timeStamp;
      grab.setPointerCapture(e.pointerId);
      grab.classList.add('held');
    });
    grab.addEventListener('pointermove', (e) => {
      if (dragging) {
        const per = 115 / (now.size * H);
        const dx = (e.clientX - px) * per;
        free -= dx;
        if (e.pointerType === 'mouse') freeLat += (e.clientY - py) * per;
        velocity = -dx / Math.max(0.008, (e.timeStamp - pt) / 1000) * 0.6;
        px = e.clientX; py = e.clientY; pt = e.timeStamp;
      } 
      pick(e);
      wake();
    });
    const drop = () => { dragging = false; grab.classList.remove('held'); wake(); };
    grab.addEventListener('pointerup', drop);
    grab.addEventListener('pointercancel', drop);
    grab.addEventListener('pointerleave', () => { hover = -1; wake(); });
    grab.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: -12, ArrowRight: 12 }[e.key];
      if (!step) return;
      e.preventDefault();
      velocity = step * 3;
      wake();
    });
    const pick = (e) => {
      if (now.sites < 0.5) { hover = -1; return; }
      const b = host.getBoundingClientRect();
      const x = e.clientX - b.left, y = e.clientY - b.top;
      let best = e.pointerType === 'mouse' ? 18 : 30;
      let hit = -1;
      SITES.forEach((_, i) => {
        const p = project(i);
        if (p.facing < 0.12) return;
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < best) { best = d; hit = i; }
      });
      if (hit !== hover && hit >= 0) {
        const [name, , , place_, date] = SITES[hit];
        const [yy, mm, dd] = date.split('.');
        tip.innerHTML = `<b>${name}</b>${yy}년 ${mm}월 ${dd}일, ${place_}`;
      }
      hover = hit;
    };
    grab.addEventListener('pointerdown', pick);
  }

  host.classList.add('live');
  return {
    set(next) {
      if (next.age > 0) need('tAge', 'moon-age');
      if (next.units > 0) need('tUnits', 'moon-units');
      Object.assign(goal, next);
      wake();
    },
    /** 층을 바꾸면 끌어 돌린 만큼을 접어, 가장 가까운 길로 돌아온다 */
    face(next) {
      now.lon += free;
      free = 0; velocity = 0;
      now.lon = next.lon + ((((now.lon - next.lon) % 360) + 540) % 360) - 180;
      this.set(next);
    },
    wake,
  };
}

const wide = () => matchMedia('(min-width: 60.01rem)').matches;

/* ── 서비스 페이지: 목록이 층을 바꾼다 ── */
export async function mountMoon(host) {
  const moon = await createMoon(host.querySelector('.moon-view'), { ...LAYERS.surface }, { drift: 1.6 });
  const stage = host.querySelector('.moon-view');
  const fit = () => moon.set(wide() ? { x: 0.2, y: 0, size: 0.84 } : { x: 0, y: 0, size: Math.min(0.94, (stage.clientWidth / stage.clientHeight) * 0.94) });
  fit();
  addEventListener('resize', fit, { passive: true });

  const buttons = [...host.querySelectorAll('[data-layer]')];
  const show = (key) => {
    for (const b of buttons) {
      const on = b.dataset.layer === key;
      b.setAttribute('aria-expanded', on);
      b.closest('li').classList.toggle('on', on);
    }
    moon.face(LAYERS[key]);
  };
  for (const b of buttons) b.addEventListener('click', () => show(b.dataset.layer));
}

/* ── 프로젝트 페이지: 스크롤이 달을 돌린다 ── */
export async function mountStory(host) {
  const view = host.querySelector('.moon-view');
  const chapters = [...host.querySelectorAll('[data-pose]')];
  const poses = () => (wide() ? {
    open: { ...LAYERS.surface, lat: 26, lon: -30, x: 0.3, y: -0.47, size: 1.7 },
    sites: { ...LAYERS.sites, x: 0.06, y: 0, size: 0.74 },
    units: { ...LAYERS.units, x: 0.06, y: 0, size: 0.74 },
    grid: { ...LAYERS.grid, x: 0.06, y: 0, size: 0.74 },
  } : {
    open: { ...LAYERS.surface, lat: 26, lon: -30, x: 0, y: -0.36, size: 0.95 },
    sites: { ...LAYERS.sites, x: 0, y: 0.2, size: 0.42 },
    units: { ...LAYERS.units, x: 0, y: 0.2, size: 0.42 },
    grid: { ...LAYERS.grid, x: 0, y: 0.2, size: 0.42 },
  });
  const moon = await createMoon(view, poses().open, { drift: 0.8 });
  let current = '';
  const pick = () => {
    const mid = innerHeight * 0.55;
    const el = chapters.find((c) => { const r = c.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
    if (!el || el.dataset.pose === current) return;
    current = el.dataset.pose;
    chapters.forEach((c) => c.classList.toggle('on', c === el));
    moon.face(poses()[current]);
  };
  pick();
  addEventListener('scroll', pick, { passive: true });
  addEventListener('resize', () => { current = ''; pick(); }, { passive: true });
}
