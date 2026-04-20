// public/js/heart3d.js
(async () => {
  const THREE = await import('https://unpkg.com/three@0.158.0/build/three.module.js');

  const canvas = document.getElementById('heart-canvas');
  if (!canvas) return;

  let scene, camera, renderer, heart, particles;
  let bpm = 72;
  let riskLevel = 'low';

  function init() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x080d1c);
    scene.fog = new THREE.Fog(0x080d1c, 8, 20);

    camera = new THREE.PerspectiveCamera(60, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 4);

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.shadowMap.enabled = true;

    createLights();
    createHeart();
    createParticles();
    createGrid();

    window.addEventListener('resize', onResize);
    canvas.addEventListener('mousemove', onMouseMove);
  }

  function createHeart() {
    const shape = new THREE.Shape();
    // Heart bezier curve
    shape.moveTo(0, 0.4);
    shape.bezierCurveTo( 0,    0.75,  -0.75, 0.75,  -0.75, 0.15);
    shape.bezierCurveTo(-0.75, -0.35,  0,   -0.65,   0,   -0.95);
    shape.bezierCurveTo( 0,   -0.65,   0.75, -0.35,  0.75, 0.15);
    shape.bezierCurveTo( 0.75, 0.75,   0,    0.75,   0,    0.4);

    const extrudeSettings = {
      depth: 0.4, bevelEnabled: true,
      bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 8, steps: 2
    };

    const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geometry.center();

    const material = new THREE.MeshPhongMaterial({
      color: 0xDC2626, emissive: 0x7f0000,
      shininess: 120, specular: 0xff8888,
    });

    heart = new THREE.Mesh(geometry, material);
    heart.castShadow = true;
    scene.add(heart);
  }

  function createParticles() {
    const geo = new THREE.BufferGeometry();
    const count = 200;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 10;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({ color: 0xDC2626, size: 0.02, opacity: 0.4, transparent: true });
    particles = new THREE.Points(geo, mat);
    scene.add(particles);
  }

  function createGrid() {
    const gridHelper = new THREE.GridHelper(10, 20, 0x1a2540, 0x111827);
    gridHelper.position.y = -2;
    scene.add(gridHelper);
  }

  function createLights() {
    scene.add(new THREE.AmbientLight(0x404060, 1.5));
    const pLight = new THREE.PointLight(0xFF3333, 3, 8);
    pLight.position.set(2, 2, 2);
    pLight.castShadow = true;
    scene.add(pLight);
    const pLight2 = new THREE.PointLight(0xFF6666, 1.5, 6);
    pLight2.position.set(-2, -1, 1);
    scene.add(pLight2);
    const dLight = new THREE.DirectionalLight(0xFFAAAA, 0.8);
    dLight.position.set(0, 5, 5);
    scene.add(dLight);
  }

  let mouseX = 0, mouseY = 0;
  function onMouseMove(e) {
    const rect = canvas.getBoundingClientRect();
    mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    mouseY = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
  }

  function onResize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  const riskColors = { low: 0x10b981, medium: 0xf59e0b, high: 0xDC2626 };
  const riskEmissive = { low: 0x064e3b, medium: 0x78350f, high: 0x7f1d1d };

  window.setHeartBPM = (val) => { bpm = val; };
  window.setHeartRisk = (level) => {
    riskLevel = level;
    if (heart) {
      heart.material.color.setHex(riskColors[level]);
      heart.material.emissive.setHex(riskEmissive[level]);
    }
  };

  function animate() {
    requestAnimationFrame(animate);
    const t = Date.now();
    const interval = 60000 / bpm;
    const phase = (t % interval) / interval;

    // Double beat
    let scale;
    if (phase < 0.12) scale = 1 + Math.sin(phase / 0.12 * Math.PI) * 0.14;
    else if (phase < 0.22) scale = 1 + Math.sin((phase - 0.12) / 0.1 * Math.PI) * 0.07;
    else scale = 1;

    if (heart) {
      heart.scale.setScalar(scale);
      heart.rotation.y += 0.006;
      heart.rotation.x += (mouseY * 0.3 - heart.rotation.x) * 0.05;
      heart.rotation.y += (mouseX * 0.2 - heart.rotation.y * 0.5) * 0.02;
    }
    if (particles) {
      particles.rotation.y += 0.001;
      particles.rotation.x += 0.0005;
    }
    renderer.render(scene, camera);
  }

  init();
  animate();
})();
