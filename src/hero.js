import * as THREE from 'three';

/**
 * Ink & Light — hero scene.
 * One artwork floats in a dark room. Under the cursor a noise-warped mask
 * dissolves the finished piece into Reem's pencil sketch, with a yellow ink rim.
 * Everything is drawn in a single fragment shader, so the effect stays at 60fps.
 */

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;

  uniform sampler2D uFinal;
  uniform sampler2D uSketch;
  uniform vec2  uRes;
  uniform vec2  uPointer;   // 0..1 in plane space
  uniform float uTime;
  uniform float uRadius;
  uniform float uHover;     // 0..1 pointer presence
  uniform float uScroll;    // 0..1 page scroll
  uniform vec3  uInk;
  uniform vec3  uYellow;

  varying vec2 vUv;

  // --- noise helpers -------------------------------------------------------
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uRes.x / uRes.y;

    // the sketch sits on the same plane, slightly offset for an "ink bleed"
    float n = fbm(uv * vec2(aspect, 1.0) * 7.0 + uTime * 0.06);
    float n2 = fbm(uv * vec2(aspect, 1.0) * 3.0 - uTime * 0.03);

    vec2 sketchUv = uv + (vec2(n, n2) - 0.5) * 0.006;

    vec3 finalCol  = texture2D(uFinal,  uv).rgb;
    vec3 sketchCol = texture2D(uSketch, sketchUv).rgb;

    // radial reveal around the pointer, edge chewed up by noise
    vec2 p = vec2(uv.x * aspect, uv.y);
    vec2 m = vec2(uPointer.x * aspect, uPointer.y);
    float d = distance(p, m);
    float r = uRadius * (0.82 + 0.36 * n);
    float edge = 0.032 + 0.03 * n2;
    float mask = 1.0 - smoothstep(r - edge, r + edge, d);
    mask *= uHover;

    sketchCol *= vec3(0.93, 0.91, 0.86);
    vec3 col = mix(finalCol, sketchCol, mask);

    // yellow ink rim at the reveal edge
    float rim = smoothstep(r - edge * 2.2, r - edge, d) * (1.0 - smoothstep(r, r + edge * 0.8, d));
    col += uYellow * rim * 0.22 * uHover;

    // paper grain + a slow breathing exposure
    float g = hash(uv * uRes + fract(uTime) * 100.0);
    col += (g - 0.5) * 0.045;

    // vignette so the artwork melts into the room
    float v = smoothstep(0.0, 0.14, uv.x) * smoothstep(1.0, 0.86, uv.x)
            * smoothstep(0.0, 0.1, uv.y)  * smoothstep(1.0, 0.9, uv.y);
    col *= mix(0.72, 1.0, v);

    // fade the whole plane slightly into the ink as the page scrolls
    col = mix(col, uInk, uScroll * 0.35);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function createHero(canvas, opts) {
  const { finalSrc, sketchSrc, reduced } = opts;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const uniforms = {
    uFinal: { value: null },
    uSketch: { value: null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uPointer: { value: new THREE.Vector2(0.5, 0.5) },
    uTime: { value: 0 },
    uRadius: { value: 0.3 },
    uHover: { value: 0 },
    uScroll: { value: 0 },
    uInk: { value: new THREE.Color('#0b0e2b') },
    uYellow: { value: new THREE.Color('#f4e41a') },
  };

  const geometry = new THREE.PlaneGeometry(2, 2);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms,
    transparent: true,
  });
  const mesh = new THREE.Mesh(geometry, material);
  scene.add(mesh);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');
  let loaded = 0;
  const onLoaded = () => {
    loaded += 1;
    if (loaded === 2 && opts.onReady) opts.onReady();
  };
  const prep = (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
    return tex;
  };
  loader.load(finalSrc, (t) => { uniforms.uFinal.value = prep(t); onLoaded(); });
  loader.load(sketchSrc, (t) => { uniforms.uSketch.value = prep(t); onLoaded(); });

  // pointer state, smoothed
  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, hover: 0 };
  const plane = { center: new THREE.Vector2(0.5, 0.5), size: new THREE.Vector2(0.5, 0.7) };
  let artAspect = 0.75; // width / height of the artwork

  const sizeTo = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    const dpr = renderer.getPixelRatio();
    uniforms.uRes.value.set(w * dpr, h * dpr);
    layout();
  };

  // Keep the artwork at a comfortable size inside the viewport, right of centre.
  // The camera spans -1..1, so a mesh scale of 1 covers the whole viewport.
  const layout = () => {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    const mobile = w < 860;
    let targetH = mobile ? h * 0.86 : h * 0.74;
    let targetW = targetH * artAspect;
    const maxW = w * (mobile ? 0.94 : 0.44);
    if (targetW > maxW) { targetW = maxW; targetH = targetW / artAspect; }
    const sx = targetW / w;
    const sy = targetH / h;
    const px = mobile ? 0 : 0.44;
    const py = mobile ? 0 : 0;
    mesh.scale.set(sx, sy, 1);
    mesh.position.set(px, py, 0);
    plane.center.set((px + 1) / 2, (py + 1) / 2);
    plane.size.set(sx, sy);
  };

  const onPointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    pointer.tx = (e.clientX - rect.left) / rect.width;
    pointer.ty = 1 - (e.clientY - rect.top) / rect.height;
    pointer.hover = 1;
  };
  const onLeave = () => { pointer.hover = 0; };

  const t0 = performance.now();
  let raf = 0;
  let visible = true;

  const render = () => {
    raf = requestAnimationFrame(render);
    if (!visible) return;
    const t = (performance.now() - t0) / 1000;
    uniforms.uTime.value = t;

    // ease the pointer toward the target
    pointer.x += (pointer.tx - pointer.x) * 0.075;
    pointer.y += (pointer.ty - pointer.y) * 0.075;

    // idle drift so the piece is never completely still
    const drift = reduced ? 0 : Math.sin(t * 0.35) * 0.012;
    // map the canvas pointer into the artwork's own uv space
    const localX = (pointer.x - (plane.center.x - plane.size.x / 2)) / plane.size.x;
    const localY = (pointer.y - (plane.center.y - plane.size.y / 2)) / plane.size.y;
    uniforms.uPointer.value.set(localX, localY + drift);
    uniforms.uHover.value += ((reduced ? 0 : pointer.hover) - uniforms.uHover.value) * 0.08;
    uniforms.uRadius.value = 0.26 + Math.sin(t * 0.6) * 0.02;

    // gentle float
    if (!reduced) mesh.rotation.z = Math.sin(t * 0.25) * 0.004;
    renderer.render(scene, camera);
  };

  window.addEventListener('pointermove', onPointer, { passive: true });
  window.addEventListener('pointerleave', onLeave);
  window.addEventListener('resize', sizeTo);
  const ro = new ResizeObserver(sizeTo);
  ro.observe(canvas);

  const io = new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
  }, { threshold: 0.01 });
  io.observe(canvas);

  sizeTo();
  render();

  // wait for the image aspect ratio before first layout
  const probe = new Image();
  probe.onload = () => {
    artAspect = probe.naturalWidth / probe.naturalHeight;
    layout();
  };
  probe.src = finalSrc;

  return {
    setScroll(v) { uniforms.uScroll.value = v; },
    dispose() {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', sizeTo);
      ro.disconnect();
      io.disconnect();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
