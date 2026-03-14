/* ═══════════════════════════════════════════════
   VELOCE — three-cars.js
   3D Car Models using Three.js primitives
   ═══════════════════════════════════════════════ */

'use strict';

// ── ACTIVE SCENES registry (for cleanup) ──
window._veloceScenes = window._veloceScenes || [];

// ─────────────────────────────────────────────
// CORE: Build a detailed car from THREE primitives
// ─────────────────────────────────────────────
function buildCarGroup(color = '#cc0000', modelType = 'ferrari') {
  const group = new THREE.Group();

  const bodyColor  = new THREE.MeshStandardMaterial({ color: new THREE.Color(color), roughness: 0.2, metalness: 0.8 });
  const black      = new THREE.MeshStandardMaterial({ color: 0x0a0a0a, roughness: 0.6, metalness: 0.3 });
  const glass      = new THREE.MeshStandardMaterial({ color: 0x88ccff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.5 });
  const chrome     = new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 0.1, metalness: 1.0 });
  const wheel      = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.9 });
  const rim        = new THREE.MeshStandardMaterial({ color: 0xaaaaaa, roughness: 0.1, metalness: 1.0 });
  const redLight   = new THREE.MeshStandardMaterial({ color: 0xff2200, emissive: 0xff1100, emissiveIntensity: 0.8 });
  const whiteLight = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffcc, emissiveIntensity: 0.5 });

  // ── Body shape (varies by model) ──
  let bodyW = 2, bodyH = 0.45, bodyL = 4.2;
  let roofH = 0.55, roofL = 2.0;
  let roofOffsetZ = 0.1;

  if (modelType === 'lambo' || modelType === 'lambo2') {
    bodyH = 0.38; bodyL = 4.4; roofH = 0.42; roofL = 1.8;
  } else if (modelType === 'mclaren') {
    bodyH = 0.36; bodyL = 4.0; roofH = 0.5; roofL = 1.6;
  } else if (modelType === 'porsche') {
    bodyH = 0.5; bodyL = 3.9; roofH = 0.6; roofL = 2.2; roofOffsetZ = 0.15;
  }

  // Main body
  const bodyGeo = new THREE.BoxGeometry(bodyW, bodyH, bodyL);
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyColor);
  bodyMesh.position.y = 0.2;
  bodyMesh.castShadow = true;
  group.add(bodyMesh);

  // Body side curves (cylinders as side skirts)
  [-0.95, 0.95].forEach(x => {
    const sideGeo = new THREE.CylinderGeometry(0.12, 0.12, bodyL * 0.85, 8);
    const side    = new THREE.Mesh(sideGeo, bodyColor);
    side.rotation.x = Math.PI / 2;
    side.position.set(x, 0.1, 0);
    group.add(side);
  });

  // Roof / cabin
  const roofGeo  = new THREE.BoxGeometry(bodyW * 0.82, roofH, roofL);
  const roofMesh = new THREE.Mesh(roofGeo, bodyColor);
  roofMesh.position.set(0, bodyH / 2 + roofH / 2 + 0.15, roofOffsetZ);
  group.add(roofMesh);

  // Windshield (front)
  const windGeo  = new THREE.BoxGeometry(bodyW * 0.78, roofH * 0.85, 0.06);
  const windMesh = new THREE.Mesh(windGeo, glass);
  windMesh.position.set(0, bodyH / 2 + roofH * 0.4 + 0.1, roofOffsetZ + roofL / 2);
  windMesh.rotation.x = -0.5;
  group.add(windMesh);

  // Rear window
  const rearGeo  = new THREE.BoxGeometry(bodyW * 0.72, roofH * 0.8, 0.06);
  const rearMesh = new THREE.Mesh(rearGeo, glass);
  rearMesh.position.set(0, bodyH / 2 + roofH * 0.35 + 0.1, roofOffsetZ - roofL / 2);
  rearMesh.rotation.x = 0.5;
  group.add(rearMesh);

  // Side windows
  [-bodyW * 0.41, bodyW * 0.41].forEach(x => {
    const sideWinGeo  = new THREE.BoxGeometry(0.05, roofH * 0.7, roofL * 0.75);
    const sideWinMesh = new THREE.Mesh(sideWinGeo, glass);
    sideWinMesh.position.set(x, bodyH / 2 + roofH * 0.4 + 0.08, roofOffsetZ);
    group.add(sideWinMesh);
  });

  // Hood
  const hoodGeo  = new THREE.BoxGeometry(bodyW * 0.96, 0.06, bodyL * 0.35);
  const hoodMesh = new THREE.Mesh(hoodGeo, bodyColor);
  hoodMesh.position.set(0, bodyH / 2 + 0.22, bodyL * 0.3);
  hoodMesh.rotation.x = 0.1;
  group.add(hoodMesh);

  // Trunk
  const trunkGeo  = new THREE.BoxGeometry(bodyW * 0.9, 0.06, bodyL * 0.22);
  const trunkMesh = new THREE.Mesh(trunkGeo, bodyColor);
  trunkMesh.position.set(0, bodyH / 2 + 0.22, -bodyL * 0.32);
  trunkMesh.rotation.x = -0.08;
  group.add(trunkMesh);

  // Front bumper
  const fBumperGeo  = new THREE.BoxGeometry(bodyW * 1.0, bodyH * 0.6, 0.15);
  const fBumperMesh = new THREE.Mesh(fBumperGeo, bodyColor);
  fBumperMesh.position.set(0, 0.1, bodyL / 2 + 0.07);
  group.add(fBumperMesh);

  // Rear bumper + diffuser
  const rBumperGeo  = new THREE.BoxGeometry(bodyW * 1.0, bodyH * 0.6, 0.15);
  const rBumperMesh = new THREE.Mesh(rBumperGeo, black);
  rBumperMesh.position.set(0, 0.08, -bodyL / 2 - 0.07);
  group.add(rBumperMesh);

  // Front grille
  const grilleGeo  = new THREE.BoxGeometry(bodyW * 0.5, bodyH * 0.35, 0.06);
  const grilleMesh = new THREE.Mesh(grilleGeo, black);
  grilleMesh.position.set(0, 0.1, bodyL / 2 + 0.15);
  group.add(grilleMesh);

  // Headlights
  [[-0.65, 0.22], [0.65, 0.22]].forEach(([x, y]) => {
    const hlGeo  = new THREE.BoxGeometry(0.3, 0.1, 0.04);
    const hlMesh = new THREE.Mesh(hlGeo, whiteLight);
    hlMesh.position.set(x, y, bodyL / 2 + 0.1);
    group.add(hlMesh);
  });

  // Taillights
  [[-0.7, 0.22], [0.7, 0.22]].forEach(([x, y]) => {
    const tlGeo  = new THREE.BoxGeometry(0.35, 0.09, 0.04);
    const tlMesh = new THREE.Mesh(tlGeo, redLight);
    tlMesh.position.set(x, y, -bodyL / 2 - 0.1);
    group.add(tlMesh);
  });

  // Exhaust pipes
  [-0.28, 0.28].forEach(x => {
    const exGeo  = new THREE.CylinderGeometry(0.05, 0.06, 0.2, 10);
    const exMesh = new THREE.Mesh(exGeo, chrome);
    exMesh.rotation.x = Math.PI / 2;
    exMesh.position.set(x, -0.02, -bodyL / 2 - 0.15);
    group.add(exMesh);
  });

  // Side mirrors
  [-bodyW / 2 - 0.05, bodyW / 2 + 0.05].forEach((x, i) => {
    const mirrorGeo  = new THREE.BoxGeometry(0.06, 0.1, 0.2);
    const mirrorMesh = new THREE.Mesh(mirrorGeo, bodyColor);
    mirrorMesh.position.set(x, bodyH / 2 + 0.35, roofOffsetZ + roofL * 0.38);
    group.add(mirrorMesh);
  });

  // ── WHEELS (4 corners) ──
  const wheelPositions = [
    [bodyW / 2 + 0.02, -0.08,  bodyL * 0.32],
    [-bodyW / 2 - 0.02, -0.08, bodyL * 0.32],
    [bodyW / 2 + 0.02, -0.08, -bodyL * 0.32],
    [-bodyW / 2 - 0.02, -0.08,-bodyL * 0.32],
  ];

  wheelPositions.forEach(([wx, wy, wz]) => {
    const tyreGeo  = new THREE.CylinderGeometry(0.32, 0.32, 0.26, 24);
    const tyreMesh = new THREE.Mesh(tyreGeo, wheel);
    tyreMesh.rotation.z = Math.PI / 2;
    tyreMesh.position.set(wx, wy, wz);
    group.add(tyreMesh);

    // Rim
    const rimGeo  = new THREE.CylinderGeometry(0.22, 0.22, 0.28, 16);
    const rimMesh = new THREE.Mesh(rimGeo, rim);
    rimMesh.rotation.z = Math.PI / 2;
    rimMesh.position.set(wx, wy, wz);
    group.add(rimMesh);

    // Rim spokes
    for (let s = 0; s < 5; s++) {
      const spokeGeo  = new THREE.BoxGeometry(0.04, 0.04, 0.38);
      const spokeMesh = new THREE.Mesh(spokeGeo, chrome);
      spokeMesh.rotation.set(0, 0, (s / 5) * Math.PI * 2);
      spokeMesh.position.set(wx + (s % 2 === 0 ? 0.08 : -0.08), wy, wz);
      group.add(spokeMesh);
    }

    // Wheel arch
    const archGeo  = new THREE.TorusGeometry(0.34, 0.04, 8, 20, Math.PI);
    const archMesh = new THREE.Mesh(archGeo, bodyColor);
    archMesh.rotation.set(0, 0, Math.PI / 2);
    archMesh.position.set(wx, wy + 0.34, wz);
    group.add(archMesh);
  });

  // ── Underbody / Floor ──
  const floorGeo  = new THREE.BoxGeometry(bodyW * 0.9, 0.06, bodyL * 0.9);
  const floorMesh = new THREE.Mesh(floorGeo, black);
  floorMesh.position.y = -0.15;
  group.add(floorMesh);

  // ── Spoiler / Wing (for sporty models) ──
  if (modelType !== 'porsche') {
    const spoilerGeo  = new THREE.BoxGeometry(bodyW * 0.85, 0.05, 0.35);
    const spoilerMesh = new THREE.Mesh(spoilerGeo, bodyColor);
    spoilerMesh.position.set(0, bodyH / 2 + 0.45, -bodyL / 2 + 0.15);
    group.add(spoilerMesh);

    // Spoiler mounts
    [-0.5, 0.5].forEach(x => {
      const mountGeo  = new THREE.BoxGeometry(0.06, 0.3, 0.06);
      const mountMesh = new THREE.Mesh(mountGeo, chrome);
      mountMesh.position.set(x * bodyW * 0.4, bodyH / 2 + 0.3, -bodyL / 2 + 0.15);
      group.add(mountMesh);
    });
  }

  return group;
}

// ─────────────────────────────────────────────
// SCENE SETUP (reusable for any canvas)
// ─────────────────────────────────────────────
function createCarScene(canvas, options = {}) {
  const {
    color       = '#cc0000',
    modelType   = 'ferrari',
    autoRotate  = true,
    bg          = 0x0f0f0f,
    interactive = false,
    small       = false,
  } = options;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setSize(canvas.clientWidth || 400, canvas.clientHeight || 300);

  const scene  = new THREE.Scene();
  scene.background = bg !== null ? new THREE.Color(bg) : null;

  const aspect = (canvas.clientWidth || 400) / (canvas.clientHeight || 300);
  const camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
  camera.position.set(small ? 4 : 5, small ? 2 : 2.5, small ? 5 : 6);
  camera.lookAt(0, 0, 0);

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(5, 8, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width  = 1024;
  keyLight.shadow.mapSize.height = 1024;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x4488ff, 0.4);
  fillLight.position.set(-5, 3, -5);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xff2200, 0.3);
  rimLight.position.set(0, -2, -6);
  scene.add(rimLight);

  // Ground plane (reflection)
  const groundGeo  = new THREE.PlaneGeometry(20, 20);
  const groundMat  = new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.8, metalness: 0.2 });
  const ground     = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.42;
  ground.receiveShadow = true;
  scene.add(ground);

  // Ground grid
  const gridHelper = new THREE.GridHelper(10, 20, 0x330000, 0x1a0000);
  gridHelper.position.y = -0.41;
  scene.add(gridHelper);

  // Car
  const car = buildCarGroup(color, modelType);
  scene.add(car);

  // Interaction state
  let isDragging   = false;
  let prevMouseX   = 0;
  let rotationY    = 0;
  let targetRotY   = 0;
  let currentRotY  = 0;

  if (interactive) {
    canvas.addEventListener('mousedown', (e) => { isDragging = true; prevMouseX = e.clientX; });
    window.addEventListener('mouseup',   ()  => { isDragging = false; });
    canvas.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - prevMouseX;
      targetRotY += dx * 0.01;
      prevMouseX = e.clientX;
    });
    // Touch
    canvas.addEventListener('touchstart', (e) => { isDragging = true; prevMouseX = e.touches[0].clientX; });
    window.addEventListener('touchend',   ()  => { isDragging = false; });
    canvas.addEventListener('touchmove',  (e) => {
      if (!isDragging) return;
      const dx = e.touches[0].clientX - prevMouseX;
      targetRotY += dx * 0.012;
      prevMouseX = e.touches[0].clientX;
    });
  }

  // Animation loop
  let frameId;
  let time = 0;
  function animate() {
    frameId = requestAnimationFrame(animate);
    time += 0.016;

    if (interactive) {
      currentRotY += (targetRotY - currentRotY) * 0.08;
      car.rotation.y = currentRotY;
    } else if (autoRotate) {
      car.rotation.y += 0.008;
    }

    // Subtle float
    car.position.y = Math.sin(time * 0.8) * 0.04;

    // Resize check
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== w || canvas.height !== h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    renderer.render(scene, camera);
  }
  animate();

  // Store for cleanup
  const sceneObj = { renderer, scene, camera, car, frameId };
  window._veloceScenes.push(sceneObj);

  return {
    scene, camera, renderer, car, frameId,
    setColor: (newColor) => {
      car.traverse(child => {
        if (child.isMesh && child.material.color) {
          const col = new THREE.Color(child.material.color);
          // Only update body-colored parts (not black, glass, chrome, etc.)
          const r = col.r, g = col.g, b = col.b;
          if (!(r < 0.1 && g < 0.1 && b < 0.1) && !(r > 0.8 && g > 0.8 && b > 0.8) && !(r < 0.5 && g > 0.6 && b > 0.8)) {
            child.material.color.set(new THREE.Color(newColor));
          }
        }
      });
    },
    destroy: () => {
      cancelAnimationFrame(frameId);
      renderer.dispose();
    }
  };
}

// ─────────────────────────────────────────────
// INIT: Hero Page — Big interactive 3D car
// ─────────────────────────────────────────────
function initHero3DCar() {
  const canvas = document.getElementById('car3dCanvas');
  if (!canvas) return;

  const cars = [
    { model: 'ferrari', color: '#cc0000' },
    { model: 'lambo',   color: '#ff6600' },
    { model: 'mclaren', color: '#ff8000' },
  ];
  let currentCar = 0;
  let scene = createCarScene(canvas, { color: cars[0].color, modelType: cars[0].model, interactive: true, bg: null, small: false });

  // Dot navigation
  document.querySelectorAll('.dot').forEach(dot => {
    dot.addEventListener('click', () => {
      const idx = parseInt(dot.dataset.car);
      currentCar = idx;
      document.querySelectorAll('.dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      scene.destroy();
      scene = createCarScene(canvas, { color: cars[idx].color, modelType: cars[idx].model, interactive: true, bg: null });
    });
  });
}

// ─────────────────────────────────────────────
// INIT: Mini cards on home page
// ─────────────────────────────────────────────
function initMiniCarCanvases() {
  document.querySelectorAll('.mini-car-canvas').forEach(canvas => {
    const model = canvas.dataset.model || 'ferrari';
    const colors = { ferrari: '#cc0000', lambo: '#ff6600', mclaren: '#ff8000', porsche: '#c0c0c0', ferrari2: '#ff6600', lambo2: '#ffdd00' };
    createCarScene(canvas, { color: colors[model] || '#cc0000', modelType: model, autoRotate: true, bg: 0x111111, small: true });
  });
}

// ─────────────────────────────────────────────
// INIT: Showroom canvases with color change
// ─────────────────────────────────────────────
function initShowroomCanvases() {
  document.querySelectorAll('.showroom-canvas').forEach(canvas => {
    const model = canvas.dataset.model || 'ferrari';
    const initColor = canvas.dataset.color || '#cc0000';
    const sceneRef = createCarScene(canvas, { color: initColor, modelType: model, autoRotate: true, bg: null, small: false });

    // Color dots inside same card
    const card = canvas.closest('.showroom-card');
    if (!card) return;
    card.querySelectorAll('.color-dot').forEach(dot => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        card.querySelectorAll('.color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        sceneRef.setColor(dot.dataset.color);
      });
    });
  });
}

// ─────────────────────────────────────────────
// EXPORT: Single function to init all canvases
// ─────────────────────────────────────────────
window.VeloceThree = {
  createCarScene,
  buildCarGroup,
  initHero3DCar,
  initMiniCarCanvases,
  initShowroomCanvases,
};