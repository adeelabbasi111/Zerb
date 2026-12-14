/* ============================================================================
   ZERB 3D WEBGL ARCHITECTURAL SCULPTURE ENGINE (v5.0)
   Interactive Geodesic Gold Gyroscope + Volumetric Dust Field
   IntersectionObserver + Visibility Lifecycle Guard & Reduced Motion Support
   ============================================================================ */

(function () {
  'use strict';

  function initWebGLSculpture() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || typeof THREE === 'undefined') return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, canvas.clientWidth / Math.max(1, canvas.clientHeight), 0.1, 100);
    camera.position.set(0, 0, isMobile ? 10.5 : 8.6);

    const resize = () => {
      const w = canvas.parentElement ? canvas.parentElement.clientWidth : window.innerWidth;
      const h = canvas.parentElement ? canvas.parentElement.clientHeight : window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    // Sculptural Anchor Group positioned gracefully on the right editorial axis
    const sculpture = new THREE.Group();
    sculpture.position.set(isMobile ? 0 : 2.35, isMobile ? -0.4 : 0.15, 0);
    scene.add(sculpture);

    // 1. Inner Faceted Geodesic Wireframe (Champagne Gold)
    const coreGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const coreWire = new THREE.WireframeGeometry(coreGeo);
    const coreMat = new THREE.LineBasicMaterial({
      color: 0xdfba8f,
      transparent: true,
      opacity: 0.28
    });
    const coreMesh = new THREE.LineSegments(coreWire, coreMat);
    sculpture.add(coreMesh);

    // 2. Outer Architectural Orbital Rings (Brushed Champagne & Warm Bronze)
    const ring1Geo = new THREE.TorusGeometry(2.55, 0.012, 12, 128);
    const ring1Mat = new THREE.MeshBasicMaterial({
      color: 0xc89d6c,
      transparent: true,
      opacity: 0.42
    });
    const ring1 = new THREE.Mesh(ring1Geo, ring1Mat);
    ring1.rotation.set(Math.PI * 0.36, Math.PI * 0.12, 0);
    sculpture.add(ring1);

    const ring2Geo = new THREE.TorusGeometry(3.15, 0.008, 12, 128);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xfbe6c9,
      transparent: true,
      opacity: 0.22
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    ring2.rotation.set(-Math.PI * 0.28, Math.PI * 0.44, 0.3);
    sculpture.add(ring2);

    // 3. Precision Volumetric Dust & Nodal Constellation
    const count = isMobile ? 160 : 420;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      new THREE.Color(0xfbe6c9),
      new THREE.Color(0xdfba8f),
      new THREE.Color(0xc89d6c),
      new THREE.Color(0x7c5b37)
    ];

    for (let i = 0; i < count; i++) {
      const radius = 2.4 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = (radius * Math.cos(phi)) * 0.65;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.0;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    dustGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const dustMat = new THREE.PointsMaterial({
      size: isMobile ? 0.032 : 0.038,
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const dustField = new THREE.Points(dustGeo, dustMat);
    scene.add(dustField);

    // Interactive Pointer & Scroll State
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let isHeroVisible = true;
    let isPageVisible = !document.hidden;
    let rafId = null;

    if (!prefersReduced) {
      window.addEventListener('pointermove', (e) => {
        targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetY = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    const clock = new THREE.Clock();

    function renderFrame() {
      if (!isHeroVisible || !isPageVisible) {
        rafId = null;
        return;
      }

      const elapsed = clock.getElapsedTime();
      const scrollRatio = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));

      currentX += (targetX - currentX) * 0.045;
      currentY += (targetY - currentY) * 0.045;

      coreMesh.rotation.y = elapsed * 0.14 + currentX * 0.35;
      coreMesh.rotation.x = elapsed * 0.08 + currentY * 0.25;

      ring1.rotation.z = elapsed * 0.11;
      ring1.rotation.x = Math.PI * 0.36 + currentY * 0.22;

      ring2.rotation.z = -elapsed * 0.075;
      ring2.rotation.y = Math.PI * 0.44 + currentX * 0.28;

      sculpture.position.y = (isMobile ? -0.4 : 0.15) + scrollRatio * 1.15;
      dustField.rotation.y = elapsed * 0.025 + currentX * 0.08;
      dustField.rotation.x = currentY * 0.05;

      renderer.render(scene, camera);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(renderFrame);
      }
    }

    function startLoop() {
      if (!rafId && isHeroVisible && isPageVisible) {
        if (prefersReduced) {
          renderer.render(scene, camera);
        } else {
          rafId = requestAnimationFrame(renderFrame);
        }
      }
    }

    if ('IntersectionObserver' in window) {
      const heroEl = canvas.closest('section') || canvas;
      const io = new IntersectionObserver((entries) => {
        isHeroVisible = entries[0].isIntersecting;
        if (isHeroVisible) startLoop();
      }, { threshold: 0.02 });
      io.observe(heroEl);
    }

    document.addEventListener('visibilitychange', () => {
      isPageVisible = !document.hidden;
      if (isPageVisible) startLoop();
    });

    startLoop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWebGLSculpture);
  } else {
    initWebGLSculpture();
  }
})();
