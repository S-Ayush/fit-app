import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const V = a => new THREE.Vector3(...a);
const UP = V([0, 1, 0]);
const mirror = a => [-a[0], a[1], a[2]];

// Fill in the left side and defaults so two poses can be blended value by value.
function full(p) {
  const lean = THREE.MathUtils.degToRad(p.lean || 0);
  return {
    pelvis: p.pelvis,
    spine: p.spine || [0, Math.cos(lean), Math.sin(lean)],
    front: p.front || [0, -Math.sin(lean), Math.cos(lean)],
    hR: p.hR, hL: p.hL || mirror(p.hR), fR: p.fR, fL: p.fL || mirror(p.fR),
    e: p.e, eL: p.eL || mirror(p.e), k: p.k, kL: p.kL || mirror(p.k),
    toe: p.toe || [0, -.04, .14], toeL: p.toeL || p.toe || [0, -.04, .14],
    arch: p.arch || 0, shrug: p.shrug || 0, headFwd: p.headFwd || 0
  };
}
const blend = (a, b, t) => Object.fromEntries(Object.keys(a).map(k =>
  [k, Array.isArray(a[k]) ? a[k].map((v, i) => v + (b[k][i] - v) * t) : a[k] + (b[k] - a[k]) * t]));

// Two-bone reach: returns the middle joint and the end point.
function reach(root, target, l1, l2, pole) {
  const d = target.clone().sub(root);
  const dist = THREE.MathUtils.clamp(d.length(), Math.abs(l1 - l2) + .001, l1 + l2 - .001);
  const dir = d.normalize();
  const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
  const side = pole.clone().addScaledVector(dir, -pole.dot(dir)).normalize();
  const mid = root.clone().addScaledVector(dir, a).addScaledVector(side, Math.sqrt(Math.max(0, l1 * l1 - a * a)));
  return [mid, root.clone().addScaledVector(dir, dist)];
}

export function createScene(host, demo, colors) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, .1, 20);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445550, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(2, 3, 2);
  scene.add(sun);
  scene.add(new THREE.GridHelper(4, 16, colors.grid, colors.grid));

  const mat = color => new THREE.MeshStandardMaterial({ color, roughness: .7 });
  const skin = mat(colors.body), limbL = mat(colors.far), bad = mat(colors.bad), gear = mat(colors.gear), steel = mat(colors.steel);

  const cylinder = new THREE.CylinderGeometry(1, 1, 1, 16);
  const sphere = new THREE.SphereGeometry(1, 18, 14);
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const add = (geometry, material) => { const m = new THREE.Mesh(geometry, material); scene.add(m); return m; };
  const place = (mesh, a, b, r) => {
    const d = b.clone().sub(a), len = d.length();
    mesh.position.copy(a).addScaledVector(d, .5);
    mesh.scale.set(r, Math.max(len, .001), r);
    mesh.quaternion.setFromUnitVectors(UP, d.normalize());
  };
  const bone = (r, part) => ({ mesh: add(cylinder, skin), r, part });
  const ball = (r, part) => { const m = add(sphere, skin); m.scale.setScalar(r); return { mesh: m, part }; };

  const torso = [bone(.11, 'torso'), bone(.13, 'torso')];
  const bars = [bone(.06, 'torso'), bone(.075, 'torso')];
  const neck = bone(.04, 'head'), head = ball(.105, 'head'), nose = ball(.032, 'head'), mid = ball(.115, 'torso');
  const arms = [0, 1].map(() => ({ upper: bone(.048, 'arms'), fore: bone(.038, 'arms'), sh: ball(.062, 'arms'), el: ball(.047, 'arms'), hand: ball(.045, 'arms') }));
  const legs = [0, 1].map(() => ({ thigh: bone(.075, 'legs'), shin: bone(.052, 'legs'), foot: bone(.042, 'legs'), hip: ball(.082, 'legs'), kn: ball(.064, 'legs'), an: ball(.047, 'legs') }));

  const props = demo.props.map(spec => {
    if (spec.type === 'box') {
      const m = add(cube, gear); m.scale.set(...spec.size); m.position.set(...spec.pos); m.rotation.x = spec.rx; return null;
    }
    if (spec.type === 'mat') { const m = add(cube, gear); m.scale.set(.75, .02, 2); m.position.set(0, .01, 0); return null; }
    if (spec.type === 'dumbbells' || spec.type === 'grips') {
      return { spec, sets: [0, 1].map(() => ({ bar: add(cylinder, steel), ends: spec.type === 'grips' ? [] : [add(cylinder, gear), add(cylinder, gear)] })) };
    }
    if (spec.type === 'cable') return { spec, line: add(cylinder, steel) };
    if (spec.type === 'footplate') return { spec, mesh: add(cube, steel) };
    return { spec, mesh: add(cylinder, steel) }; // bar, ankleRoll, goblet
  }).filter(Boolean);

  function draw(p) {
    const pelvis = V(p.pelvis), spine = V(p.spine).normalize(), front = V(p.front).normalize();
    const right = spine.clone().cross(front).normalize();
    const chest = pelvis.clone().addScaledVector(spine, .52);
    const middle = pelvis.clone().addScaledVector(spine, .26).addScaledVector(front, p.arch);
    place(torso[0].mesh, pelvis, middle, torso[0].r);
    place(torso[1].mesh, middle, chest, torso[1].r);
    mid.mesh.position.copy(middle);
    const neckTop = chest.clone().addScaledVector(spine, .1).addScaledVector(front, p.headFwd * .7);
    const headAt = chest.clone().addScaledVector(spine, .2).addScaledVector(front, p.headFwd);
    place(neck.mesh, chest, neckTop, neck.r);
    head.mesh.position.copy(headAt);
    nose.mesh.position.copy(headAt).addScaledVector(front, .105);

    const hands = [], ankles = [], shoulders = [], hips = [];
    [1, -1].forEach((s, i) => {
      const shoulder = chest.clone().addScaledVector(right, .2 * s).addScaledVector(spine, p.shrug - .02);
      const [elbow, hand] = reach(shoulder, V(i ? p.hL : p.hR), .3, .29, V(i ? p.eL : p.e));
      const hip = pelvis.clone().addScaledVector(right, .1 * s);
      const [knee, ankle] = reach(hip, V(i ? p.fL : p.fR), .44, .43, V(i ? p.kL : p.k));
      const a = arms[i], l = legs[i];
      a.sh.mesh.position.copy(shoulder); a.el.mesh.position.copy(elbow); a.hand.mesh.position.copy(hand);
      place(a.upper.mesh, shoulder, elbow, a.upper.r); place(a.fore.mesh, elbow, hand, a.fore.r);
      l.hip.mesh.position.copy(hip); l.kn.mesh.position.copy(knee); l.an.mesh.position.copy(ankle);
      place(l.thigh.mesh, hip, knee, l.thigh.r); place(l.shin.mesh, knee, ankle, l.shin.r);
      place(l.foot.mesh, ankle, ankle.clone().add(V(i ? p.toeL : p.toe)), l.foot.r);
      hands.push(hand); ankles.push(ankle); shoulders.push(shoulder); hips.push(hip);
    });
    place(bars[0].mesh, shoulders[0], shoulders[1], bars[0].r);
    place(bars[1].mesh, hips[0], hips[1], bars[1].r);

    const between = hands[0].clone().add(hands[1]).multiplyScalar(.5);
    const X = V([1, 0, 0]);
    for (const q of props) {
      const type = q.spec.type;
      if (type === 'dumbbells' || type === 'grips') q.sets.forEach((set, i) => {
        const axis = q.spec.side ? V([0, 0, 1]) : q.spec.upright ? V([0, .5, 1]).normalize() : X;
        const a = hands[i].clone().addScaledVector(axis, -.09), b = hands[i].clone().addScaledVector(axis, .09);
        place(set.bar, a, b, .017);
        set.ends.forEach((end, n) => { const at = n ? b : a; place(end, at.clone().addScaledVector(axis, -.025), at.clone().addScaledVector(axis, .025), .055); });
      });
      if (type === 'bar') place(q.mesh, between.clone().addScaledVector(X, -Math.max(.3, hands[0].x + .1)), between.clone().addScaledVector(X, Math.max(.3, hands[0].x + .1)), .02);
      if (type === 'goblet') place(q.mesh, between.clone().add(V([0, -.12, .03])), between.clone().add(V([0, .08, .03])), .075);
      if (type === 'cable') place(q.line, V(q.spec.anchor), between, .007);
      if (type === 'ankleRoll') place(q.mesh, V([-.26, ankles[0].y, ankles[0].z]), V([.26, ankles[0].y, ankles[0].z]), .055);
      if (type === 'footplate') {
        const f = ankles[0].clone().add(ankles[1]).multiplyScalar(.5), normal = f.clone().sub(pelvis).normalize();
        q.mesh.position.copy(f).addScaledVector(normal, .08); q.mesh.scale.set(.55, .04, .42); q.mesh.quaternion.setFromUnitVectors(UP, normal);
      }
    }
  }

  const poseA = full(demo.a), poseB = demo.b ? full(demo.b) : poseA;
  const wrongA = full({ ...demo.a, ...demo.mistake.a }), wrongB = full({ ...(demo.b || demo.a), ...demo.mistake.b, ...(demo.b ? {} : demo.mistake.a) });
  const all = [...torso, ...bars, neck, head, mid, ...arms.flatMap(Object.values), ...legs.flatMap(Object.values)];
  let wrong = false, position = 0;
  const paint = () => {
    for (const x of all) x.mesh.material = wrong && x.part === demo.mistake.part ? bad : skin;
    if (!wrong) for (const limb of [arms[1], legs[1]]) Object.values(limb).forEach(x => { x.mesh.material = limbL; });
    draw(blend(wrong ? wrongA : poseA, wrong ? wrongB : poseB, position));
  };

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false; controls.enablePan = false;
  controls.minPolarAngle = .5; controls.maxPolarAngle = 1.62;
  renderer.domElement.style.touchAction = 'pan-y'; // the page can still be scrolled
  const low = Math.max(demo.a.pelvis[1], demo.b?.pelvis[1] ?? 0) < .75 && !demo.a.hR.some((v, i) => i === 1 && v > 1.2);
  const height = low ? .5 : .9;
  const view = name => {
    const angle = { Front: 0, Angle: .9, Side: Math.PI / 2 }[name];
    const dist = 3.5;
    controls.target.set(0, height, 0);
    camera.position.set(Math.sin(angle) * dist, height + .5, Math.cos(angle) * dist);
    controls.update();
  };
  const size = () => {
    const w = host.clientWidth, h = host.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const watch = new ResizeObserver(size);
  watch.observe(host); size(); view(demo.view || 'Angle');
  let frame;
  const loop = time => { frame = requestAnimationFrame(loop); api.onFrame?.(time); controls.update(); renderer.render(scene, camera); };

  const api = {
    view,
    set(t, isWrong) { position = t; wrong = isWrong; paint(); },
    dispose() {
      cancelAnimationFrame(frame); watch.disconnect(); controls.dispose();
      [cylinder, sphere, cube, skin, limbL, bad, gear, steel].forEach(x => x.dispose());
      renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove();
    }
  };
  paint();
  frame = requestAnimationFrame(loop);
  return api;
}
