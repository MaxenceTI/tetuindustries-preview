/* =========================================================
   TETU Industries v7a — three.js (notre code, pas la lib)
   « Lumière d'atelier » : un plan plein écran, un fragment shader.
   Rayon de fenêtre oblique, lames de store, feuillage qui bouge,
   petite lampe chaude qui suit la souris, sur papier ivoire.
   - desktop (≥900px) uniquement, jamais en reduced-motion
   - un seul canvas, pixelRatio ≤ 2 (rendu à mi-résolution, le shader est doux)
   - boucle en pause hors écran / onglet caché, destruction sur pagehide
   - Three.js chargé via import() dynamique (fonctionne aussi en file://)
   - si WebGL ou le CDN manque : le fond CSS .hero-light reste
   ========================================================= */
(function () {
  'use strict';
  var d = document;
  var w = window;
  var host = d.querySelector('[data-hero] [data-gl]');
  if (!host) return;
  if (w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!w.matchMedia('(min-width: 900px)').matches) return;
  try {
    var probe = d.createElement('canvas');
    if (!(probe.getContext('webgl2') || probe.getContext('webgl'))) return;
  } catch (e) { return; }

  // Copie locale (G1 03/12, plus de CDN) : chemin résolu depuis l'URL de ce script (js/three.js), pas depuis la page.
  var selfSrc = (d.currentScript && d.currentScript.src) || (d.querySelector('script[src*="three.js"]') || {}).src;
  var THREE_URL = selfSrc ? new URL('../assets/vendor/three.module.min.js', selfSrc).href : new URL('assets/vendor/three.module.min.js', location.href).href;

  var FRAG = [
    'uniform float uTime;',
    'uniform vec2 uRes;',
    'uniform vec2 uMouse;',
    'uniform float uScroll;',
    'varying vec2 vUv;',
    'float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'float fbm(vec2 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; } return v; }',
    'void main(){',
    '  vec2 uv = vUv;',
    '  float asp = uRes.x / max(uRes.y, 1.0);',
    '  vec2 p = vec2(uv.x * asp, uv.y);',
    '  float t = uTime * 0.05;',
    '  vec2 q = vec2(p.x - asp * 0.95, p.y - 1.05);',
    '  float ang = 0.96;',
    '  vec2 r = vec2(cos(ang) * q.x - sin(ang) * q.y, sin(ang) * q.x + cos(ang) * q.y);',
    '  float beam = (1.0 - smoothstep(0.05, 0.5, abs(r.x + 0.12 * sin(t * 2.0)))) * smoothstep(-2.3, -0.2, r.y);',
    '  float blinds = smoothstep(0.25, 0.75, 0.5 + 0.5 * sin(r.y * 26.0 + t * 6.0));',
    '  float leaf = fbm(p * 2.6 + vec2(t * 1.4, -t * 0.8) + uScroll * 0.6);',
    '  float dapple = smoothstep(0.42, 0.72, leaf);',
    '  float light = beam * mix(0.45, 1.0, blinds) * mix(0.55, 1.0, dapple);',
    '  vec2 m = vec2(uMouse.x * asp, uMouse.y);',
    '  float lamp = 1.0 - smoothstep(0.0, 0.55, distance(p, m));',
    '  vec3 shade = vec3(0.929, 0.890, 0.820);',
    '  vec3 paper = vec3(0.973, 0.945, 0.890);',
    '  vec3 sun = vec3(1.0, 0.835, 0.38);',
    '  vec3 rose = vec3(1.0, 0.66, 0.74);',
    '  vec3 verm = vec3(0.98, 0.45, 0.30);',
    '  vec3 col = mix(shade, paper, 0.35 + 0.65 * clamp(light * 1.2, 0.0, 1.0));',
    '  col = mix(col, sun, clamp(light, 0.0, 1.0) * 0.38);',
    '  float bloom = fbm(p * 1.2 - vec2(t, t * 0.5));',
    '  col = mix(col, rose, smoothstep(0.55, 0.85, bloom) * 0.22 * (1.0 - uv.y));',
    '  col = mix(col, verm, smoothstep(0.7, 0.95, bloom) * 0.10 * uv.x * (1.0 - uv.y));',
    '  col += sun * lamp * 0.10;',
    '  float v = length((uv - vec2(0.5, 0.55)) * vec2(1.0, 1.2));',
    '  col *= 1.0 - 0.10 * smoothstep(0.35, 0.95, v);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  var VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

  function run(THREE) {
    if (!host.isConnected) return;
    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'low-power' });
    } catch (e) { return; }
    var dpr = Math.min(w.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr * 0.5);
    var canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.opacity = '0';
    canvas.style.transition = 'opacity 1.2s ease';
    host.appendChild(canvas);

    var scene = new THREE.Scene();
    var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    var uniforms = {
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(1, 1) },
      uMouse: { value: new THREE.Vector2(0.72, 0.7) },
      uScroll: { value: 0 }
    };
    var geo = new THREE.PlaneGeometry(2, 2);
    var mat = new THREE.ShaderMaterial({ uniforms: uniforms, vertexShader: VERT, fragmentShader: FRAG, depthTest: false, depthWrite: false });
    var mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);

    var size = new THREE.Vector2();
    function resize() {
      var cw = host.clientWidth || 1, ch = host.clientHeight || 1;
      renderer.setSize(cw, ch, false);
      renderer.getDrawingBufferSize(size);
      uniforms.uRes.value.copy(size);
    }
    resize();
    var ro = 'ResizeObserver' in w ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(host); else w.addEventListener('resize', resize);

    var target = { x: 0.72, y: 0.7 };
    function onMove(e) {
      var r = host.getBoundingClientRect();
      target.x = (e.clientX - r.left) / Math.max(r.width, 1);
      target.y = 1 - (e.clientY - r.top) / Math.max(r.height, 1);
    }
    w.addEventListener('pointermove', onMove, { passive: true });

    var visible = true, raf = 0, last = performance.now(), time = 0, first = true;
    function frame(now) {
      raf = 0;
      if (!visible || d.hidden) return;
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      uniforms.uTime.value = time;
      var m = uniforms.uMouse.value;
      m.x += (target.x - m.x) * 0.05;
      m.y += (target.y - m.y) * 0.05;
      var r = host.getBoundingClientRect();
      uniforms.uScroll.value = Math.max(0, Math.min(1, -r.top / Math.max(r.height, 1)));
      renderer.render(scene, camera);
      if (first) { first = false; canvas.style.opacity = '1'; d.documentElement.classList.add('has-gl'); }
      raf = w.requestAnimationFrame(frame);
    }
    function play() { if (!raf && visible && !d.hidden) { last = performance.now(); raf = w.requestAnimationFrame(frame); } }

    var io = 'IntersectionObserver' in w ? new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) play();
    }, { rootMargin: '80px' }) : null;
    if (io) io.observe(host);
    d.addEventListener('visibilitychange', play);
    play();

    function destroy() {
      if (raf) w.cancelAnimationFrame(raf);
      raf = 0; visible = false;
      if (io) io.disconnect();
      if (ro) ro.disconnect(); else w.removeEventListener('resize', resize);
      w.removeEventListener('pointermove', onMove);
      d.removeEventListener('visibilitychange', play);
      geo.dispose(); mat.dispose(); renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
      d.documentElement.classList.remove('has-gl');
    }
    w.addEventListener('pagehide', destroy, { once: true });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); destroy(); }, { once: true });
  }

  function load() {
    import(THREE_URL).then(run).catch(function () { /* le fond CSS reste */ });
  }
  if ('requestIdleCallback' in w) w.requestIdleCallback(load, { timeout: 1200 });
  else w.setTimeout(load, 300);
})();
