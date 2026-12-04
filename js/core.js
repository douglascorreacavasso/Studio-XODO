/* ==========================================================================
       1. STATE & CONSTANTS
       ========================================================================== */
    let GRID_SIZE = 6; // 3 construction units = 1 Xodó unit
    const STORAGE_SCENES_KEY = 'xodo_studio_3d_scenarios_v5';
    const STORAGE_TEXTURES_KEY = 'xodo_studio_3d_textures_v5';
    const STORAGE_SURFACES_KEY = 'xodo_studio_3d_surface_presets_v5';

    let interactionMode = 'build'; // 'build' | 'pullwall' | 'select' | 'erase'
    let activeTab = 'construir';
    let selectedPieceType = 'cube'; // 'cube' | 'slab' | 'step' | 'ramp' | furniture id
    let currentRotation = 0; // 0, 1, 2, 3 (* 90 deg)
    let activeWallId = 'Parede 1';
    let selectedObjectKey = null; // block key or wallId

    // Named walls registry: wallId -> { name, dataUrl, baseColor }
    let namedWalls = {};
    // Placed blocks/items map: key "x,y,z,slot" -> { x, y, z, slot, type, rotation, wallId, customDataUrl, color }
    let worldBlocks = new Map();

    // Quick material colors
    const QUICK_MATERIALS = [
      { id: 'pastel_white', name: 'Branco Ovo', color: '#f4effa' },
      { id: 'wood', name: 'Madeira', color: '#b57c52' },
      { id: 'pink_candy', name: 'Rosa Doce', color: '#ff87c8' },
      { id: 'cyan_crystal', name: 'Cristal', color: '#71f4ed' },
      { id: 'stone', name: 'Pedra', color: '#6b647d' },
      { id: 'grass', name: 'Grama', color: '#58c472' },
      { id: 'gold', name: 'Dourado', color: '#ffd879' },
      { id: 'dark_metal', name: 'Metal', color: '#383247' },
      { id: 'lilac', name: 'Lilás', color: '#9c7ae8' },
      { id: 'terracotta', name: 'Tijolo', color: '#c95f55' }
    ];
    let selectedQuickColor = QUICK_MATERIALS[0].color;
    let selectedPaintTargetMode = 'whole'; // whole | face | part
    let selectedFace = 'top';
    let selectedSpecialMaterial = 'solid';
    let selectedSurfaceTextureDataUrl = null;
    let selectedPartIndex = null;
    let selectedKeys = new Set();
    let groupDefs = {};
    let selectionSubmode = 'normal'; // normal | area | pathwall
    let isAreaSelecting = false;
    let areaSelectStart = null;
    let isDrawingPathWall = false;
    let pathWallCells = [];
    let animatedMaterials = [];

    // Xodó Base Furniture Catalog
    const XODO_ITEMS = [
      { id: 'cama_simples', name: 'Cama Simples', icon: '🛏️', desc: 'Repouso inicial do Xodó', color: '#ff87c8' },
      { id: 'abajur_pequeno', name: 'Abajur Pequeno', icon: '🪔', desc: 'Luz suave de cabeceira', color: '#ffd879' },
      { id: 'estacao_carga', name: 'Estação de Carga', icon: '🔌', desc: 'Base elétrica de recarga', color: '#71f4ed' },
      { id: 'porta_mundos', name: 'Porta dos Mundos', icon: '🚪', desc: 'Moldura + folha articulada', color: '#b57c52' },
      { id: 'mesa_madeira', name: 'Mesa de Madeira', icon: '🪑', desc: 'Apoio para refeições/itens', color: '#c68b59' },
      { id: 'estante_livros', name: 'Estante de Livros', icon: '📚', desc: 'Grafos de conhecimento', color: '#8f5d3b' },
      { id: 'tapete_macio', name: 'Tapete Macio', icon: '🧶', desc: 'Conforto e amortecimento', color: '#b88cff' },
      { id: 'notebook', name: 'Notebook Trabalho', icon: '💻', desc: 'Estudo e tarefas remuneradas', color: '#9aa5b8' },
      { id: 'bolinha_tenis', name: 'Bolinha de Tênis', icon: '🎾', desc: 'Brinquedo físico quicante', color: '#c8f542' },
      { id: 'planta_vaso', name: 'Planta no Vaso', icon: '🪴', desc: 'Folhas decorativas', color: '#58c472' },
      { id: 'flor_touceira', name: 'Touceira de Flores', icon: '🌸', desc: 'Flores pequenas', color: '#ff87c8' },
      { id: 'arbusto_fofo', name: 'Arbusto Fofo', icon: '🌿', desc: 'Moita arredondada', color: '#71c46f' },
      { id: 'folha_pendente', name: 'Folha Pendente', icon: '🍃', desc: 'Planta pendurada', color: '#71f4ed' }
    ];

    // Built-in Stickers for Wall Texture Editor
    const STICKERS = [
      { icon: '🪟', label: 'Janela' },
      { icon: '🖼️', label: 'Pôster' },
      { icon: '🧱', label: 'Tijolos' },
      { icon: '⚙️', label: 'Engrenagem' },
      { icon: '⭐', label: 'Estrela' },
      { icon: '🌿', label: 'Planta' },
      { icon: '🔋', label: 'Bateria' },
      { icon: '💎', label: 'Cristal' },
      { icon: '🧁', label: 'Doce' },
      { icon: '🔌', label: 'Circuito' },
      { icon: '🌙', label: 'Lua' },
      { icon: '❤️', label: 'Coração' },
      { icon: '📚', label: 'Livros' },
      { icon: '🚪', label: 'Arco' }
    ];

    /* ==========================================================================
       2. THREE.JS 3D SCENE SETUP & TOUCH/MOUSE ORBIT CONTROLS
       ========================================================================== */
    let scene, camera, renderer, raycaster, pointer;
    let groundPlane, hoverGhost, pullLineGroup;
    let meshesGroup = new THREE.Group();
    let textureCache = new Map();

    // Orbit state
    let camSpherical = { radius: 13, theta: Math.PI / 4, phi: Math.PI / 3.1 };
    let camTarget = new THREE.Vector3(0, 1.2, 0);
    let isOrbiting = false;
    let orbitStart = { x: 0, y: 0 };
    let pointerDownPos = { x: 0, y: 0 };
    let pinchStartDist = 0;

    // Wall pulling state
    let isPullingWall = false;
    let pullStartCell = null;

    function init3D() {
      const container = document.getElementById('viewportContainer');
      const canvas = document.getElementById('viewport3d');

      scene = new THREE.Scene();
      scene.background = new THREE.Color('#120e1c');
      scene.fog = new THREE.FogExp2('#120e1c', 0.008);

      camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 500);
      updateCameraPosition();

      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      // Lighting
      const ambientLight = new THREE.AmbientLight('#dcd0f5', 0.72);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight('#fff8eb', 0.85);
      dirLight.position.set(8, 15, 10);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 1024;
      dirLight.shadow.mapSize.height = 1024;
      dirLight.shadow.camera.near = 1;
      dirLight.shadow.camera.far = 35;
      const d = 9;
      dirLight.shadow.camera.left = -d;
      dirLight.shadow.camera.right = d;
      dirLight.shadow.camera.top = d;
      dirLight.shadow.camera.bottom = -d;
      scene.add(dirLight);

      const rimLight = new THREE.DirectionalLight('#71f4ed', 0.28);
      rimLight.position.set(-8, 6, -8);
      scene.add(rimLight);

      // Floor & Grid
      const floorGeo = new THREE.PlaneGeometry(GRID_SIZE, GRID_SIZE);
      const floorMat = new THREE.MeshStandardMaterial({ color: '#1e182c', roughness: 0.9, metalness: 0.05 });
      groundPlane = new THREE.Mesh(floorGeo, floorMat);
      groundPlane.rotation.x = -Math.PI / 2;
      groundPlane.receiveShadow = true;
      groundPlane.userData = { isGround: true };
      scene.add(groundPlane);

      const gridHelper = new THREE.GridHelper(GRID_SIZE, GRID_SIZE, '#57466b', '#2f2542');
      gridHelper.position.y = 0.005; gridHelper.name = 'workspace-grid';
      scene.add(gridHelper);

      // Hover preview ghost
      const ghostGeo = new THREE.BoxGeometry(1.02, 1.02, 1.02);
      const ghostMat = new THREE.MeshBasicMaterial({ color: '#71f4ed', wireframe: true, transparent: true, opacity: 0.65 });
      hoverGhost = new THREE.Mesh(ghostGeo, ghostMat);
      hoverGhost.visible = false;
      scene.add(hoverGhost);

      pullLineGroup = new THREE.Group();
      scene.add(pullLineGroup);
      scene.add(meshesGroup);

      raycaster = new THREE.Raycaster();
      pointer = new THREE.Vector2();

      bindViewportEvents(canvas);
      window.addEventListener('resize', onResize);

      requestAnimationFrame(animate);
    }

    function updateCameraPosition() {
      camSpherical.phi = Math.max(0.001, Math.min(Math.PI - 0.001, camSpherical.phi));
      camSpherical.radius = Math.max(0.7, Math.min(300, camSpherical.radius));
      camera.position.x = camTarget.x + camSpherical.radius * Math.sin(camSpherical.phi) * Math.sin(camSpherical.theta);
      camera.position.y = camTarget.y + camSpherical.radius * Math.cos(camSpherical.phi);
      camera.position.z = camTarget.z + camSpherical.radius * Math.sin(camSpherical.phi) * Math.cos(camSpherical.theta);
      camera.lookAt(camTarget);
    }

    function zoomCamera(delta) {
      camSpherical.radius += delta;
      updateCameraPosition();
    }

    function resetCamera() {
      camSpherical = { radius: 13, theta: Math.PI / 4, phi: Math.PI / 3.1 };
      camTarget.set(0, 1.2, 0);
      updateCameraPosition();
      showToast('Câmera centralizada');
    }

    function onResize() {
      const container = document.getElementById('viewportContainer');
      if (!container || !renderer) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    }

    function animate() {
      requestAnimationFrame(animate);
      const t = performance.now() * 0.001;
      animatedMaterials.forEach((item) => {
        if (!item.mat.map) return;
        if (item.dir === 'east') item.mat.map.offset.x = (t * item.speed * 0.35) % 1;
        else if (item.dir === 'west') item.mat.map.offset.x = (-t * item.speed * 0.35) % 1;
        else if (item.dir === 'north') item.mat.map.offset.y = (t * item.speed * 0.35) % 1;
        else if (item.dir === 'south') item.mat.map.offset.y = (-t * item.speed * 0.35) % 1;
      });
      renderer.render(scene, camera);
    }

    /* ==========================================================================
       3. 3D GEOMETRY FACTORY (VOXELS, PLATFORMS, RAMPS, XODÓ FURNITURE)
       ========================================================================== */
    function getThreeTexture(dataUrl) {
      if (!dataUrl) return null;
      if (textureCache.has(dataUrl)) return textureCache.get(dataUrl);
      const img = new Image();
      const tex = new THREE.Texture(img);
      img.onload = () => {
        tex.image = img; tex.needsUpdate = true;
      };
      img.src = dataUrl;
      textureCache.set(dataUrl, tex);
      return tex;
    }

    function getConveyorTexture(color = '#6b647d') {
      const key = 'conv:' + color;
      if (textureCache.has(key)) return textureCache.get(key);
      const c = document.createElement('canvas'); c.width = 128; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = color; ctx.fillRect(0,0,128,128);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 8;
      for(let i=-32;i<160;i+=28){ ctx.beginPath(); ctx.moveTo(i,96); ctx.lineTo(i+28,68); ctx.stroke(); }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(1,1);
      textureCache.set(key, tex);
      return tex;
    }

    function makeMaterial(color, dataUrl, materialType = 'solid', fx = {}) {
      const cfg = { color: color || '#f4effa', roughness: 0.78, metalness: 0.06 };
      if (dataUrl) {
        const tex = getThreeTexture(dataUrl);
        cfg.map = tex;
      }
      if (materialType === 'water') {
        cfg.color = color || '#71d9ff';
        cfg.transparent = true;
        cfg.opacity = fx.opacity ?? 0.72;
        cfg.roughness = 0.08;
        cfg.metalness = 0.12;
        cfg.emissive = new THREE.Color(color || '#1f6d9d');
        cfg.emissiveIntensity = 0.12;
      } else if (materialType === 'glass') {
        cfg.transparent = true;
        cfg.opacity = fx.opacity ?? 0.38;
        cfg.roughness = 0.05;
        cfg.metalness = 0.15;
      } else if (materialType === 'smoke') {
        cfg.transparent = true;
        cfg.opacity = fx.opacity ?? 0.42;
        cfg.roughness = 1;
        cfg.metalness = 0;
        cfg.depthWrite = false;
      } else if (materialType === 'light') {
        cfg.emissive = new THREE.Color(color || '#ffffff');
        cfg.emissiveIntensity = fx.lightIntensity ?? 1.5;
      } else if (materialType === 'conveyor') {
        cfg.map = getConveyorTexture(color || '#6b647d');
        cfg.roughness = 0.6;
      }
      const mat = new THREE.MeshStandardMaterial(cfg);
      if (materialType === 'conveyor' && mat.map) animatedMaterials.push({ mat, type: 'conveyor', speed: fx.conveyorSpeed ?? 1, dir: fx.conveyorDirection || 'east' });
      return mat;
    }

    const FACE_INDEX = { right: 0, left: 1, top: 2, bottom: 3, front: 4, back: 5 };
    const FACE_NAMES = ['right', 'left', 'top', 'bottom', 'front', 'back'];

    function makeBoxMaterials(data, baseColor, baseTex) {
      const colors = data.faceColors || {};
      const textures = data.faceTextures || {};
      const mats = [];
      FACE_NAMES.forEach((name) => {
        mats.push(makeMaterial(colors[name] || baseColor, textures[name] || baseTex, data.materialType || 'solid', data));
      });
      return mats;
    }

    function createBlockOrItemMesh(data) {
      const group = new THREE.Group();
      const wallObj = data.wallId ? namedWalls[data.wallId] : null;
      const effectiveTex = data.customDataUrl || (wallObj ? wallObj.dataUrl : null);
      const effectiveColor = data.color || (wallObj ? wallObj.baseColor : '#f4effa');
      const sx = data.sizeX || 1;
      const sy = data.sizeY || 1;
      const sz = data.sizeZ || 1;
      const roundness = data.roundness || 0.2;
      const type = data.type;
      let mat = makeMaterial(effectiveColor, effectiveTex, data.materialType || 'solid', data);

      if (type === 'cube' || type === 'rect' || type === 'water') {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), makeBoxMaterials(data, effectiveColor, effectiveTex));
        mesh.position.y = sy / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.partIndex = 0;
        group.add(mesh);
      } else if (type === 'slab') {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, (sy * 0.5), sz), makeBoxMaterials(data, effectiveColor, effectiveTex));
        mesh.position.y = (sy * 0.5) / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.partIndex = 0;
        group.add(mesh);
      } else if (type === 'step') {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, (sy * 0.25), sz), makeBoxMaterials(data, effectiveColor, effectiveTex));
        mesh.position.y = (sy * 0.25) / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.partIndex = 0;
        group.add(mesh);
      } else if (type === 'ramp' || type === 'tri') {
        const shape = new THREE.Shape();
        shape.moveTo(-sx / 2, 0);
        shape.lineTo(sx / 2, 0);
        shape.lineTo(sx / 2, sy);
        shape.closePath();
        const geo = new THREE.ExtrudeGeometry(shape, { depth: sz, bevelEnabled: false });
        geo.translate(0, 0, -sz / 2);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.partIndex = 0;
        group.add(mesh);
      } else if (type === 'cylinder') {
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(0.2, sx/2), Math.max(0.2, sx/2), sy, 28), mat);
        mesh.position.y = sy / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.partIndex = 0;
        group.add(mesh);
      } else if (type === 'sphere') {
        const mesh = new THREE.Mesh(new THREE.SphereGeometry(Math.max(0.2, sx/2), 26, 22), mat);
        mesh.position.y = Math.max(0.2, sx/2);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.partIndex = 0;
        group.add(mesh);
      } else if (type === 'rounded') {
        const radius = Math.max(0.05, Math.min(roundness, Math.min(sx, sy, sz) * 0.45));
        const geo = new THREE.CapsuleGeometry(Math.max(0.1, sx * 0.25), Math.max(0.1, sy * 0.45), 6, 12);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.scale.set(Math.max(0.55, sx), 1, Math.max(0.55, sz));
        mesh.position.y = sy / 2;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.partIndex = 0;
        group.add(mesh);
      } else {
        // Xodó Furniture Geometries
        buildFurnitureGeometry(group, type, effectiveColor, effectiveTex, data.partColors || {}, data.materialType || 'solid', data);
      }

      if (data.materialType === 'smoke') {
        const puffCount = Math.max(1, Math.round(data.smokeDensity || 4));
        const height = data.smokeHeight || 1.2;
        for (let i=0;i<puffCount;i++) {
          const r = 0.18 + (i % 3) * 0.06;
          const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), makeMaterial(data.color || '#888888', null, 'smoke', data));
          const angle = (i / puffCount) * Math.PI * 2;
          puff.position.set(Math.cos(angle)*0.18, 0.18 + (i/puffCount)*height, Math.sin(angle)*0.18);
          puff.userData.partIndex = 0;
          group.add(puff);
        }
      }
      if (data.materialType === 'light') {
        const light = new THREE.PointLight(data.color || '#ffffff', data.lightIntensity || 1.5, 5.5, 2);
        light.position.set(0, Math.max(0.4, sy), 0);
        group.add(light);
      }

      // Subtle selection outline if selected
      if ((selectedObjectKey && (selectedObjectKey === data.key || (data.wallId && selectedObjectKey === data.wallId))) || selectedKeys.has(data.key)) {
        const box = new THREE.BoxHelper(group, '#ffd879');
        group.add(box);
      }

      group.position.set(data.x + 0.5, data.y, data.z + 0.5);
      group.rotation.y = (data.rotation || 0) * (Math.PI / 2);
      group.userData.blockKey = data.key;
      return group;
    }

    function buildFurnitureGeometry(group, type, color, texUrl, partColors = {}, materialType = 'solid', data = {}) {
      const addPart = (geo, col, px, py, pz, customTex = null) => {
        const index = group.children.length;
        const finalColor = partColors[index] || col;
        const m = new THREE.Mesh(geo, makeMaterial(finalColor, customTex, materialType, data));
        m.position.set(px, py, pz);
        m.castShadow = true;
        m.receiveShadow = true;
        m.userData.partIndex = index;
        group.add(m);
        return m;
      };

      switch (type) {
        case 'cama_simples':
          addPart(new THREE.BoxGeometry(0.95, 0.22, 1.4), '#b57c52', 0, 0.11, 0.2);
          addPart(new THREE.BoxGeometry(0.88, 0.18, 1.32), texUrl ? '#ffffff' : color, 0, 0.28, 0.2, texUrl);
          addPart(new THREE.BoxGeometry(0.66, 0.12, 0.32), '#ffffff', 0, 0.4, -0.25);
          break;
        case 'abajur_pequeno':
          addPart(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 16), '#71f4ed', 0, 0.04, 0);
          addPart(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 12), '#d8cde8', 0, 0.22, 0);
          addPart(new THREE.ConeGeometry(0.24, 0.28, 16), texUrl ? '#ffffff' : '#ffd879', 0, 0.46, 0, texUrl);
          break;
        case 'estacao_carga':
          addPart(new THREE.BoxGeometry(0.85, 0.1, 0.85), '#2c253d', 0, 0.05, 0);
          addPart(new THREE.BoxGeometry(0.7, 0.04, 0.7), '#71f4ed', 0, 0.11, 0);
          addPart(new THREE.BoxGeometry(0.22, 0.55, 0.16), '#453b5e', 0, 0.32, -0.32);
          break;
        case 'porta_mundos':
          // Frame (moldura)
          addPart(new THREE.BoxGeometry(0.12, 1.9, 0.18), '#8a5a36', -0.44, 0.95, 0);
          addPart(new THREE.BoxGeometry(0.12, 1.9, 0.18), '#8a5a36', 0.44, 0.95, 0);
          addPart(new THREE.BoxGeometry(1.0, 0.14, 0.18), '#8a5a36', 0, 1.85, 0);
          // Hinged door leaf slightly open
          const leaf = addPart(new THREE.BoxGeometry(0.74, 1.75, 0.08), texUrl ? '#ffffff' : '#d69e6b', 0.04, 0.88, 0.14, texUrl);
          leaf.rotation.y = -0.35;
          break;
        case 'mesa_madeira':
          addPart(new THREE.BoxGeometry(0.96, 0.1, 0.96), texUrl ? '#ffffff' : '#c68b59', 0, 0.72, 0, texUrl);
          [[-0.38, -0.38], [0.38, -0.38], [-0.38, 0.38], [0.38, 0.38]].forEach(([lx, lz]) => {
            addPart(new THREE.BoxGeometry(0.1, 0.7, 0.1), '#8a5a36', lx, 0.35, lz);
          });
          break;
        case 'estante_livros':
          addPart(new THREE.BoxGeometry(0.92, 1.6, 0.36), '#7c4d2b', 0, 0.8, 0);
          addPart(new THREE.BoxGeometry(0.82, 0.18, 0.28), '#ff87c8', -0.02, 0.45, 0.04);
          addPart(new THREE.BoxGeometry(0.82, 0.18, 0.28), '#71f4ed', 0.01, 0.95, 0.04);
          addPart(new THREE.BoxGeometry(0.82, 0.18, 0.28), '#ffd879', -0.01, 1.38, 0.04);
          break;
        case 'tapete_macio':
          addPart(new THREE.BoxGeometry(1.6, 0.04, 1.6), texUrl ? '#ffffff' : '#b88cff', 0, 0.02, 0, texUrl);
          break;
        case 'notebook':
          addPart(new THREE.BoxGeometry(0.55, 0.04, 0.4), '#9aa5b8', 0, 0.02, 0.05);
          const screen = addPart(new THREE.BoxGeometry(0.55, 0.36, 0.03), '#71f4ed', 0, 0.2, -0.14);
          screen.rotation.x = -0.22;
          break;
        case 'bolinha_tenis':
          addPart(new THREE.SphereGeometry(0.22, 20, 20), '#c8f542', 0, 0.22, 0);
          break;
        default:
          addPart(new THREE.BoxGeometry(0.8, 0.8, 0.8), color, 0, 0.4, 0, texUrl);
      }
    }

    function rebuildAll3DMeshes() {
      animatedMaterials = [];
      while (meshesGroup.children.length > 0) {
        meshesGroup.remove(meshesGroup.children[0]);
      }
      worldBlocks.forEach((data) => {
        const mesh = createBlockOrItemMesh(data);
        meshesGroup.add(mesh);
      });
    }

    /* ==========================================================================
       4. 3D INTERACTION: BUILD, PULL WALL, SELECT/PAINT, ERASE
       ========================================================================== */
    function bindViewportEvents(canvas) {
      canvas.addEventListener('pointerdown', (e) => {
        pointerDownPos = { x: e.clientX, y: e.clientY };

        if (interactionMode === 'pullwall') {
          const hit = raycastGround(e);
          if (hit) {
            isPullingWall = true;
            pullStartCell = hit;
            updatePullPreview(hit, hit);
            return;
          }
        }
        if (interactionMode === 'pathwall' || (interactionMode === 'select' && selectionSubmode === 'pathwall')) {
          const hit = raycastGround(e);
          if (hit) {
            isDrawingPathWall = true;
            pathWallCells = [hit];
            updatePathWallPreview();
            return;
          }
        }
        if (interactionMode === 'select' && selectionSubmode === 'area') {
          const hit = raycastGround(e);
          if (hit) {
            isAreaSelecting = true;
            areaSelectStart = hit;
            updateAreaSelectionPreview(hit, hit);
            return;
          }
        }

        isOrbiting = true;
        orbitStart = { x: e.clientX, y: e.clientY };
      });

      canvas.addEventListener('pointermove', (e) => {
        if (isPullingWall && pullStartCell) {
          const hit = raycastGround(e);
          if (hit) updatePullPreview(pullStartCell, hit);
          return;
        }
        if (isAreaSelecting && areaSelectStart) {
          const hit = raycastGround(e);
          if (hit) updateAreaSelectionPreview(areaSelectStart, hit);
          return;
        }
        if (isDrawingPathWall) {
          const hit = raycastGround(e);
          if (hit) appendPathWallCell(hit);
          return;
        }

        if (isOrbiting) {
          const dx = e.clientX - orbitStart.x;
          const dy = e.clientY - orbitStart.y;
          orbitStart = { x: e.clientX, y: e.clientY };
          camSpherical.theta -= dx * 0.008;
          camSpherical.phi -= dy * 0.008;
          updateCameraPosition();
          return;
        }

        updateHoverGhost(e);
      });

      canvas.addEventListener('pointerup', (e) => {
        if (isPullingWall && pullStartCell) {
          const hit = raycastGround(e) || pullStartCell;
          commitPulledWall(pullStartCell, hit);
          isPullingWall = false;
          pullStartCell = null;
          clearPullPreview();
          return;
        }
        if (isAreaSelecting && areaSelectStart) {
          const hit = raycastGround(e) || areaSelectStart;
          commitAreaSelection(areaSelectStart, hit);
          isAreaSelecting = false;
          areaSelectStart = null;
          clearPullPreview();
          return;
        }
        if (isDrawingPathWall) {
          commitPathWall();
          isDrawingPathWall = false;
          pathWallCells = [];
          clearPullPreview();
          return;
        }

        const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
        isOrbiting = false;

        // Short tap/click executes action
        if (moveDist < 8) {
          handleViewportTap(e);
        }
      });

      // Wheel zoom on desktop
      canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        zoomCamera(e.deltaY * 0.005);
      }, { passive: false });

      // Pinch zoom on mobile
      canvas.addEventListener('touchstart', (e) => {
        if (e.touches.length === 2) {
          isOrbiting = false;
          pinchStartDist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
        }
      }, { passive: true });

      canvas.addEventListener('touchmove', (e) => {
        if (e.touches.length === 2) {
          const dist = Math.hypot(
            e.touches[0].clientX - e.touches[1].clientX,
            e.touches[0].clientY - e.touches[1].clientY
          );
          const diff = pinchStartDist - dist;
          pinchStartDist = dist;
          zoomCamera(diff * 0.03);
        }
      }, { passive: true });
    }

    function setPointerFromEvent(e) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
    }

    function raycastGround(e) {
      setPointerFromEvent(e);
      const hits = raycaster.intersectObject(groundPlane);
      if (hits.length === 0) return null;
      const p = hits[0].point;
      const gx = Math.max(-GRID_SIZE / 2, Math.min(GRID_SIZE / 2 - 1, Math.floor(p.x)));
      const gz = Math.max(-GRID_SIZE / 2, Math.min(GRID_SIZE / 2 - 1, Math.floor(p.z)));
      return { x: gx, z: gz };
    }

    function raycastSceneObjects(e) {
      setPointerFromEvent(e);
      const hits = raycaster.intersectObjects(meshesGroup.children, true);
      if (hits.length > 0) {
        const rawHit = hits[0];
        let obj = rawHit.object;
        let direct = rawHit.object;
        while (obj && !obj.userData.blockKey) obj = obj.parent;
        if (obj && obj.userData.blockKey) {
          let partIndex = null;
          let probe = direct;
          while (probe && probe !== obj) {
            if (probe.userData && probe.userData.partIndex !== undefined) { partIndex = probe.userData.partIndex; break; }
            probe = probe.parent;
          }
          const faceName = rawHit.face && rawHit.object.geometry && rawHit.object.geometry.type === 'BoxGeometry' ? FACE_NAMES[Math.floor(rawHit.face.materialIndex ?? 0)] : null;
          return { hit: rawHit, blockKey: obj.userData.blockKey, partIndex, faceName };
        }
      }
      return null;
    }

    function updateHoverGhost(e) {
      if (interactionMode !== 'build') {
        hoverGhost.visible = false;
        return;
      }
      const levelY = parseInt(document.getElementById('buildLevelSlider').value, 10);
      const objHit = raycastSceneObjects(e);
      if (objHit) {
        const n = objHit.hit.face ? objHit.hit.face.normal.clone().applyQuaternion(objHit.hit.object.getWorldQuaternion(new THREE.Quaternion())) : new THREE.Vector3(0, 1, 0);
        const pos = objHit.hit.point.clone().addScaledVector(n, 0.25);
        const gx = Math.floor(pos.x);
        const gy = Math.max(0, Math.floor(pos.y));
        const gz = Math.floor(pos.z);
        hoverGhost.position.set(gx + 0.5, gy + 0.5, gz + 0.5);
        hoverGhost.visible = true;
        return;
      }
      const gHit = raycastGround(e);
      if (gHit) {
        hoverGhost.position.set(gHit.x + 0.5, levelY + 0.5, gHit.z + 0.5);
        hoverGhost.visible = true;
      } else {
        hoverGhost.visible = false;
      }
    }

    function handleViewportTap(e) {
      const objHit = raycastSceneObjects(e);

      if (interactionMode === 'erase') {
        let gx = null, gy = 0, gz = null;
        if (objHit) {
          const blk = worldBlocks.get(objHit.blockKey);
          gx = blk.x; gy = blk.y; gz = blk.z;
        } else {
          const gHit = raycastGround(e);
          if (gHit) { gx = gHit.x; gz = gHit.z; gy = parseInt(document.getElementById('buildLevelSlider').value, 10); }
        }
        if (gx !== null) {
          const sz = parseInt(document.getElementById('eraseSizeSlider').value || '1', 10);
          const half = Math.floor((sz-1)/2);
          let removed = 0;
          worldBlocks.forEach((blk, key) => {
            if (blk.x >= gx-half && blk.x <= gx+half && blk.y >= gy-half && blk.y <= gy+half && blk.z >= gz-half && blk.z <= gz+half) { worldBlocks.delete(key); selectedKeys.delete(key); removed++; }
          });
          rebuildAll3DMeshes();
      updateSelectionCountUI();
          updateSelectionCountUI();
          showToast(`${removed} bloco(s) removidos`);
        }
        return;
      }

      if (interactionMode === 'select') {
        if (objHit) {
          const blk = worldBlocks.get(objHit.blockKey);
          if (blk) {
            if (document.getElementById('paintOnTapCheck')?.checked) {
              selectedObjectKey = blk.key;
              selectedPartIndex = objHit.partIndex;
              if (objHit.faceName) selectedFace = objHit.faceName;
              apply3DPaintToSelection();
              return;
            }
            if (blk.wallId) {
              selectWall(blk.wallId);
              selectedObjectKey = blk.wallId;
            } else {
              selectedObjectKey = blk.key;
              selectedPartIndex = objHit.partIndex;
              if (objHit.faceName) selectedFace = objHit.faceName;
              if (selectedKeys.has(blk.key)) selectedKeys.delete(blk.key); else selectedKeys.add(blk.key);
              updateSelectedTargetUI(`Bloco (${blk.x}, ${blk.y}, ${blk.z})` + (objHit.partIndex !== null ? ` • peça ${objHit.partIndex+1}` : '') + (objHit.faceName ? ` • ${objHit.faceName}` : ''));
            }
            rebuildAll3DMeshes();
            updateSelectionCountUI();
            showToast(`Selecionado: ${blk.wallId || blk.type}`);
          }
        }
        return;
      }

      if (interactionMode === 'build') {
        const levelY = parseInt(document.getElementById('buildLevelSlider').value, 10);
        let gx, gy, gz;

        if (objHit) {
          const n = objHit.hit.face ? objHit.hit.face.normal.clone().applyQuaternion(objHit.hit.object.getWorldQuaternion(new THREE.Quaternion())) : new THREE.Vector3(0, 1, 0);
          const pos = objHit.hit.point.clone().addScaledVector(n, 0.25);
          gx = Math.floor(pos.x);
          gy = Math.max(0, Math.floor(pos.y));
          gz = Math.floor(pos.z);
        } else {
          const gHit = raycastGround(e);
          if (!gHit) return;
          gx = gHit.x;
          gy = levelY;
          gz = gHit.z;
        }

        if (gx < -GRID_SIZE / 2 || gx >= GRID_SIZE / 2 || gz < -GRID_SIZE / 2 || gz >= GRID_SIZE / 2) return;

        placeBlockAt(gx, gy, gz, selectedPieceType, currentRotation, null, selectedQuickColor);
        rebuildAll3DMeshes();
      }
    }

    function placeBlockAt(x, y, z, type, rotation = 0, wallId = null, color = '#f4effa', customDataUrl = null) {
      const key = `${x},${y},${z}`;
      const sizeX = parseFloat(document.getElementById('sizeXSlider')?.value || 1);
      const sizeY = parseFloat(document.getElementById('sizeYSlider')?.value || 1);
      const sizeZ = parseFloat(document.getElementById('sizeZSlider')?.value || 1);
      const roundness = parseFloat(document.getElementById('roundSlider')?.value || 0.2);
      worldBlocks.set(key, {
        key, x, y, z, type, rotation, wallId, color, customDataUrl,
        sizeX, sizeY, sizeZ, roundness,
        materialType: type === 'water' ? 'water' : 'solid',
        faceColors: {}, faceTextures: {}, partColors: {}, groupId: null,
        opacity: 0.7, smokeDensity: 4, smokeHeight: 1.2, lightIntensity: 1.5, conveyorSpeed: 1, conveyorDirection: 'east', liquid: type === 'water'
      });
    }

    /* ==========================================================================
       5. WALL PULLING & NAMED WALLS SYSTEM
       ========================================================================== */
    function getWallLineCells(start, end) {
      const dx = Math.abs(end.x - start.x);
      const dz = Math.abs(end.z - start.z);
      const cells = [];
      if (dx >= dz) {
        const step = end.x >= start.x ? 1 : -1;
        for (let x = start.x; x !== end.x + step; x += step) {
          cells.push({ x, z: start.z });
        }
      } else {
        const step = end.z >= start.z ? 1 : -1;
        for (let z = start.z; z !== end.z + step; z += step) {
          cells.push({ x: start.x, z });
        }
      }
      return cells;
    }

    function updatePullPreview(start, end) {
      clearPullPreview();
      const cells = getWallLineCells(start, end);
      const h = parseInt(document.getElementById('wallHeightSlider').value, 10);
      const baseLevel = parseInt(document.getElementById('buildLevelSlider').value, 10);
      const mat = new THREE.MeshBasicMaterial({ color: '#ff87c8', wireframe: true });
      const geo = new THREE.BoxGeometry(1, 1, 1);

      cells.forEach((c) => {
        for (let dy = 0; dy < h; dy++) {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(c.x + 0.5, baseLevel + dy + 0.5, c.z + 0.5);
          pullLineGroup.add(m);
        }
      });
    }

    function clearPullPreview() {
      while (pullLineGroup.children.length > 0) {
        pullLineGroup.remove(pullLineGroup.children[0]);
      }
    }

    function commitPulledWall(start, end) {
      const cells = getWallLineCells(start, end);
      const h = parseInt(document.getElementById('wallHeightSlider').value, 10);
      const baseLevel = parseInt(document.getElementById('buildLevelSlider').value, 10);
      const wallObj = namedWalls[activeWallId];

      cells.forEach((c) => {
        for (let dy = 0; dy < h; dy++) {
          placeBlockAt(
            c.x,
            baseLevel + dy,
            c.z,
            'cube',
            0,
            activeWallId,
            wallObj ? wallObj.baseColor : selectedQuickColor,
            wallObj ? wallObj.dataUrl : null
          );
        }
      });

      selectedObjectKey = activeWallId;
      rebuildAll3DMeshes();
      showToast(`${activeWallId}: ${cells.length * h} blocos criados!`);
    }

    function getSelectionBounds() {
      const keys = Array.from(selectedKeys).filter((k) => worldBlocks.has(k));
      if (!keys.length) return null;
      const blocks = keys.map((k) => worldBlocks.get(k));
      return {
        minX: Math.min(...blocks.map(b=>b.x)), maxX: Math.max(...blocks.map(b=>b.x)),
        minY: Math.min(...blocks.map(b=>b.y)), maxY: Math.max(...blocks.map(b=>b.y)),
        minZ: Math.min(...blocks.map(b=>b.z)), maxZ: Math.max(...blocks.map(b=>b.z))
      };
    }

    function updateSelectionCountUI() {
      const el = document.getElementById('selectionCountLabel');
      if (el) el.textContent = String(selectedKeys.size);
    }

    function setSelectionSubmode(mode) {
      selectionSubmode = mode;
      [['normal','selectModeNormalBtn'],['area','selectModeAreaBtn'],['pathwall','selectModePathBtn']].forEach(([m,id]) => {
        const el = document.getElementById(id); if (el) el.classList.toggle('tool-active', m === mode);
      });
      if (mode === 'pathwall') setInteractionMode('pathwall');
      else showToast(mode === 'area' ? 'Arraste no chão para selecionar uma área' : 'Seleção normal ativada');
    }

    function groupSelection() {
      const keys = Array.from(selectedKeys).filter((k)=>worldBlocks.has(k));
      if (!keys.length) return showToast('Selecione blocos primeiro');
      const gid = 'group_' + Date.now();
      groupDefs[gid] = { id: gid, name: 'Grupo ' + Object.keys(groupDefs).length };
      keys.forEach((k) => { const b = worldBlocks.get(k); b.groupId = gid; worldBlocks.set(k,b); });
      showToast(`Grupo criado com ${keys.length} peças`);
      rebuildAll3DMeshes();
    }

    function ungroupSelection() {
      let count = 0;
      selectedKeys.forEach((k) => { if (worldBlocks.has(k)) { const b = worldBlocks.get(k); if (b.groupId) { b.groupId = null; worldBlocks.set(k,b); count++; } } });
      showToast(count ? 'Seleção desagrupada' : 'Nenhum grupo na seleção');
      rebuildAll3DMeshes();
    }

    function clearSelection() { selectedKeys.clear(); selectedObjectKey = null; selectedPartIndex = null; rebuildAll3DMeshes(); updateSelectionCountUI(); showToast('Seleção limpa'); }

    function updateAreaSelectionPreview(start, end) {
      clearPullPreview();
      const minX = Math.min(start.x, end.x), maxX = Math.max(start.x, end.x);
      const minZ = Math.min(start.z, end.z), maxZ = Math.max(start.z, end.z);
      const levelY = parseInt(document.getElementById('buildLevelSlider').value, 10);
      for (let x=minX; x<=maxX; x++) for (let z=minZ; z<=maxZ; z++) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(1.02,0.12,1.02), new THREE.MeshBasicMaterial({color:'#71f4ed', transparent:true, opacity:0.35}));
        m.position.set(x+0.5, levelY+0.06, z+0.5); pullLineGroup.add(m);
      }
    }

    function commitAreaSelection(start, end) {
      const minX = Math.min(start.x, end.x), maxX = Math.max(start.x, end.x);
      const minZ = Math.min(start.z, end.z), maxZ = Math.max(start.z, end.z);
      let count = 0;
      worldBlocks.forEach((blk, key) => {
        if (blk.x >= minX && blk.x <= maxX && blk.z >= minZ && blk.z <= maxZ) { selectedKeys.add(key); count++; }
      });
      rebuildAll3DMeshes(); updateSelectionCountUI(); showToast(`Área selecionada: ${count} bloco(s)`);
    }

    function appendPathWallCell(hit) {
      const last = pathWallCells[pathWallCells.length - 1];
      if (!last || last.x !== hit.x || last.z !== hit.z) {
        pathWallCells.push(hit);
        updatePathWallPreview();
      }
    }

    function updatePathWallPreview() {
      clearPullPreview();
      const levelY = parseInt(document.getElementById('buildLevelSlider').value, 10);
      pathWallCells.forEach((c) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(1.02,0.14,1.02), new THREE.MeshBasicMaterial({color:'#ff87c8', transparent:true, opacity:0.42}));
        m.position.set(c.x+0.5, levelY+0.07, c.z+0.5); pullLineGroup.add(m);
      });
    }

    function commitPathWall() {
      if (!pathWallCells.length) return;
      const height = parseInt(document.getElementById('wallHeightSlider').value || '3', 10);
      pathWallCells.forEach((c) => {
        for (let y=0; y<height; y++) placeBlockAt(c.x, y, c.z, 'cube', 0, activeWallId, selectedQuickColor);
      });
      rebuildAll3DMeshes();
      showToast('Parede desenhada pelo traço');
    }

    function fillSelectionWithLiquid() {
      const bounds = getSelectionBounds();
      if (!bounds) return showToast('Selecione a área da piscina/recipiente primeiro');
      const fillLevel = parseInt(document.getElementById('liquidFillLevel').value || '1', 10) - 1;
      for (let x=bounds.minX; x<=bounds.maxX; x++) for (let z=bounds.minZ; z<=bounds.maxZ; z++) {
        for (let y=bounds.minY; y<=Math.min(bounds.maxY, bounds.minY + fillLevel); y++) {
          const key = `${x},${y},${z}`;
          if (!worldBlocks.has(key)) {
            worldBlocks.set(key, { key, x, y, z, type:'water', rotation:0, wallId:null, color:selectedQuickColor || '#71d9ff', customDataUrl:null, sizeX:1, sizeY:1, sizeZ:1, roundness:0.2, materialType:'water', faceColors:{}, faceTextures:{}, partColors:{}, groupId:null, opacity: parseFloat(document.getElementById('fxOpacitySlider').value || '0.7'), smokeDensity:4, smokeHeight:1.2, lightIntensity:1.5, conveyorSpeed:1, conveyorDirection:'east', liquid:true });
          }
        }
      }
      rebuildAll3DMeshes();
      showToast('Área preenchida com líquido');
    }

    function renderWallPills() {
      const container = document.getElementById('wallPillsContainer');
      container.innerHTML = Object.keys(namedWalls).map((wId) => {
        const active = wId === activeWallId;
        return `<button onclick="selectWall('${wId}')" class="px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
          active
            ? 'bg-[#ff87c8]/25 border-[#ff87c8] text-white'
            : 'bg-[#1d172a] border-[#3d3154] text-[#c9bad9] hover:text-white'
        }">${XodoQA.escape(wId)}</button>`;
      }).join('');
    }

    function selectWall(wId) {
      activeWallId = wId;
      selectedObjectKey = wId;
      renderWallPills();
      updateSelectedTargetUI(wId);
      // Load wall's existing texture into 2D editor if available
      if (namedWalls[wId] && namedWalls[wId].editorSnapshot) {
        restoreEditorFromSnapshot(namedWalls[wId].editorSnapshot);
      } else {
        resetEditorCanvas(namedWalls[wId]?.baseColor || '#f4effa');
      }
      rebuildAll3DMeshes();
    }

    function addNewNamedWall() {
      const count = Object.keys(namedWalls).length + 1;
      const newName = `Parede ${count}`;
      namedWalls[newName] = { name: newName, baseColor: selectedQuickColor, dataUrl: null };
      selectWall(newName);
      showToast(`${newName} adicionada`);
    }

    function updateSelectedTargetUI(label) {
      document.getElementById('selectedTargetLabel').textContent = label;
      document.getElementById('paintTargetName').textContent = label;
    }

    /* ==========================================================================
       6. 2D WALL TEXTURE STUDIO (DRAWING + OVERLAPPING & TILED IMAGES -> 3D)
       ========================================================================== */
    const texCanvas = document.getElementById('texCanvas');
    const texCtx = texCanvas.getContext('2d');

    // Offscreen canvas storing freehand paint strokes
    const paintLayerCanvas = document.createElement('canvas');
    paintLayerCanvas.width = 512;
    paintLayerCanvas.height = 512;
    const paintCtx = paintLayerCanvas.getContext('2d');

    let paintBaseColor = '#f4effa';
    let paintUndoStack = [];
    let drawTool = 'brush'; // 'brush' | 'line' | 'rect' | 'fill' | 'eraser' | 'moveLayer'
    let brushColor = '#ff87c8';
    let isDrawing2D = false;
    let drawStart2D = { x: 0, y: 0 };
    let tempLinePreview = null;

    // Image / Sticker Overlay Layers Array
    // Each item: { id, name, img, x, y, scale, rotation, tile, tileX, tileY }
    let overlayLayers = [];
    let activeLayerId = null;

    const PALETTE_COLORS = [
      '#f4effa', '#1d172a', '#ff87c8', '#71f4ed', '#ffd879',
      '#b57c52', '#58c472', '#6b647d', '#ff6b6b', '#845ef7'
    ];

    function init2DEditor() {
      // Render palette
      document.getElementById('colorPalette').innerHTML = PALETTE_COLORS.map((c) => `
        <button onclick="setBrushColor('${c}')" style="background:${c}" class="w-6 h-6 rounded-full border-2 border-[#3d3154] hover:scale-110 transition"></button>
      `).join('');

      // Render stickers
      document.getElementById('stickerGallery').innerHTML = STICKERS.map((s, idx) => `
        <button onclick="addStickerLayer(${idx})" title="${s.label}" class="h-10 rounded-xl bg-[#1d172a] hover:bg-[#332947] border border-[#3d3154] flex items-center justify-center text-xl transition">
          ${s.icon}
        </button>
      `).join('');

      resetEditorCanvas('#f4effa');
      bind2DCanvasEvents();
    }

    function resetEditorCanvas(bgColor = '#f4effa') {
      paintBaseColor = bgColor;
      paintCtx.clearRect(0, 0, 512, 512);
      paintUndoStack = [];
      overlayLayers = [];
      activeLayerId = null;
      renderLayersUI();
      compositeTextureCanvas();
    }

    function pushPaintUndo() {
      if (paintUndoStack.length > 15) paintUndoStack.shift();
      paintUndoStack.push(paintLayerCanvas.toDataURL());
    }

    function undoPaintStroke() {
      if (paintUndoStack.length === 0) {
        showToast('Nada para desfazer');
        return;
      }
      const prev = paintUndoStack.pop();
      const img = new Image();
      img.onload = () => {
        paintCtx.clearRect(0, 0, 512, 512);
        paintCtx.drawImage(img, 0, 0);
        compositeTextureCanvas();
      };
      img.src = prev;
    }

    function clearPaintLayer() {
      pushPaintUndo();
      paintCtx.clearRect(0, 0, 512, 512);
      compositeTextureCanvas();
      showToast('Pintura limpa');
    }

    function setDrawTool(tool) {
      drawTool = tool;
      document.querySelectorAll('.dtool-btn').forEach((btn) => {
        btn.classList.toggle('tool-active', btn.dataset.dtool === tool);
      });
    }

    function setBrushColor(color) {
      brushColor = color;
      document.getElementById('customColorPicker').value = color;
      if (drawTool === 'eraser' || drawTool === 'moveLayer') {
        setDrawTool('brush');
      }
    }

    function getCanvasCoords2D(e) {
      const rect = texCanvas.getBoundingClientRect();
      return {
        x: ((e.clientX - rect.left) / rect.width) * 512,
        y: ((e.clientY - rect.top) / rect.height) * 512
      };
    }

    function bind2DCanvasEvents() {
      texCanvas.addEventListener('pointerdown', (e) => {
        const pt = getCanvasCoords2D(e);
        isDrawing2D = true;
        drawStart2D = pt;

        // If moving an overlay image layer
        if (drawTool === 'moveLayer' && activeLayerId) {
          return;
        }

        if (drawTool === 'fill') {
          pushPaintUndo();
          paintBaseColor = brushColor;
          paintCtx.fillStyle = brushColor;
          paintCtx.fillRect(0, 0, 512, 512);
          compositeTextureCanvas();
          isDrawing2D = false;
          return;
        }

        if (drawTool === 'brush' || drawTool === 'eraser') {
          pushPaintUndo();
          paintCtx.save();
          paintCtx.lineCap = 'round';
          paintCtx.lineJoin = 'round';
          paintCtx.lineWidth = parseInt(document.getElementById('brushSizeSlider').value, 10);
          if (drawTool === 'eraser') {
            paintCtx.globalCompositeOperation = 'destination-out';
          } else {
            paintCtx.strokeStyle = brushColor;
          }
          paintCtx.beginPath();
          paintCtx.moveTo(pt.x, pt.y);
          paintCtx.lineTo(pt.x + 0.1, pt.y + 0.1);
          paintCtx.stroke();
          paintCtx.restore();
          compositeTextureCanvas();
        } else if (drawTool === 'line' || drawTool === 'rect') {
          pushPaintUndo();
          tempLinePreview = { start: pt, end: pt };
        }
      });

      texCanvas.addEventListener('pointermove', (e) => {
        if (!isDrawing2D) return;
        const pt = getCanvasCoords2D(e);

        if (drawTool === 'moveLayer' && activeLayerId) {
          const layer = overlayLayers.find((l) => l.id === activeLayerId);
          if (layer) {
            const dx = pt.x - drawStart2D.x;
            const dy = pt.y - drawStart2D.y;
            drawStart2D = pt;
            layer.x = Math.max(0, Math.min(512, Math.round(layer.x + dx)));
            layer.y = Math.max(0, Math.min(512, Math.round(layer.y + dy)));
            syncLayerControlsUI(layer);
            compositeTextureCanvas();
          }
          return;
        }

        if (drawTool === 'brush' || drawTool === 'eraser') {
          paintCtx.save();
          paintCtx.lineCap = 'round';
          paintCtx.lineJoin = 'round';
          paintCtx.lineWidth = parseInt(document.getElementById('brushSizeSlider').value, 10);
          if (drawTool === 'eraser') {
            paintCtx.globalCompositeOperation = 'destination-out';
          } else {
            paintCtx.strokeStyle = brushColor;
          }
          paintCtx.lineTo(pt.x, pt.y);
          paintCtx.stroke();
          paintCtx.restore();
          compositeTextureCanvas();
        } else if ((drawTool === 'line' || drawTool === 'rect') && tempLinePreview) {
          tempLinePreview.end = pt;
          compositeTextureCanvas();
        }
      });

      texCanvas.addEventListener('pointerup', () => {
        if (!isDrawing2D) return;
        isDrawing2D = false;

        if ((drawTool === 'line' || drawTool === 'rect') && tempLinePreview) {
          const { start, end } = tempLinePreview;
          paintCtx.save();
          paintCtx.strokeStyle = brushColor;
          paintCtx.lineCap = 'round';
          paintCtx.lineWidth = parseInt(document.getElementById('brushSizeSlider').value, 10);
          if (drawTool === 'line') {
            paintCtx.beginPath();
            paintCtx.moveTo(start.x, start.y);
            paintCtx.lineTo(end.x, end.y);
            paintCtx.stroke();
          } else {
            paintCtx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
          }
          paintCtx.restore();
          tempLinePreview = null;
          compositeTextureCanvas();
        }
      });
    }

    function compositeTextureCanvas() {
      // 1. Base background color
      texCtx.fillStyle = paintBaseColor;
      texCtx.fillRect(0, 0, 512, 512);

      // 2. Freehand paint layer
      texCtx.drawImage(paintLayerCanvas, 0, 0);

      // 3. Temporary shape preview
      if (tempLinePreview) {
        const { start, end } = tempLinePreview;
        texCtx.save();
        texCtx.strokeStyle = brushColor;
        texCtx.lineWidth = parseInt(document.getElementById('brushSizeSlider').value, 10);
        if (drawTool === 'line') {
          texCtx.beginPath();
          texCtx.moveTo(start.x, start.y);
          texCtx.lineTo(end.x, end.y);
          texCtx.stroke();
        } else if (drawTool === 'rect') {
          texCtx.strokeRect(start.x, start.y, end.x - start.x, end.y - start.y);
        }
        texCtx.restore();
      }

      // 4. Overlapping Image & Sticker Layers (Single or Tiled)
      overlayLayers.forEach((layer) => {
        if (!layer.img) return;
        const rad = (layer.rotation * Math.PI) / 180;

        if (!layer.tile) {
          const w = layer.baseW * layer.scale;
          const h = layer.baseH * layer.scale;
          texCtx.save();
          texCtx.translate(layer.x, layer.y);
          texCtx.rotate(rad);
          texCtx.drawImage(layer.img, -w / 2, -h / 2, w, h);
          texCtx.restore();
        } else {
          const cols = layer.tileX || 2;
          const rows = layer.tileY || 2;
          const cellW = 512 / cols;
          const cellH = 512 / rows;
          const w = cellW * 0.85 * layer.scale;
          const h = cellH * 0.85 * layer.scale;
          const offX = (layer.x - 256) * 0.5;
          const offY = (layer.y - 256) * 0.5;

          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const cx = c * cellW + cellW / 2 + offX;
              const cy = r * cellH + cellH / 2 + offY;
              texCtx.save();
              texCtx.translate(cx, cy);
              texCtx.rotate(rad);
              texCtx.drawImage(layer.img, -w / 2, -h / 2, w, h);
              texCtx.restore();
            }
          }
        }
      });
    }

    function addStickerLayer(idx) {
      const st = STICKERS[idx];
      const off = document.createElement('canvas');
      off.width = 256;
      off.height = 256;
      const octx = off.getContext('2d');
      octx.font = '180px sans-serif';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(st.icon, 128, 138);

      const img = new Image();
      img.onload = () => {
        createOverlayLayer(st.label, img, 180, 180);
      };
      img.src = off.toDataURL();
    }

    function handleImageUpload(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const ratio = img.width / img.height;
          const baseW = ratio >= 1 ? 240 : 240 * ratio;
          const baseH = ratio >= 1 ? 240 / ratio : 240;
          createOverlayLayer(file.name.slice(0, 16), img, baseW, baseH);
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
      event.target.value = '';
    }

    function createOverlayLayer(name, img, baseW, baseH) {
      const id = 'layer_' + Date.now() + '_' + Math.floor(Math.random() * 999);
      const layer = {
        id,
        name,
        img,
        src: img.src,
        baseW,
        baseH,
        x: 256,
        y: 256,
        scale: 1,
        rotation: 0,
        tile: false,
        tileX: 2,
        tileY: 2
      };
      overlayLayers.push(layer);
      activeLayerId = id;
      setDrawTool('moveLayer');
      renderLayersUI();
      compositeTextureCanvas();
      showToast(`Imagem "${name}" adicionada! Arraste ou repita.`);
    }

    function renderLayersUI() {
      const list = document.getElementById('layersListContainer');
      const editorBox = document.getElementById('layerEditorBox');

      if (overlayLayers.length === 0) {
        editorBox.classList.add('hidden');
        list.innerHTML = `<div class="text-[11px] text-[#c9bad9] text-center py-2">Nenhuma imagem sobreposta ainda. Importe uma foto ou clique em um adesivo acima.</div>`;
        return;
      }

      list.innerHTML = [...overlayLayers].reverse().map((l) => {
        const active = l.id === activeLayerId;
        return `
          <div onclick="selectOverlayLayer('${l.id}')" class="flex items-center justify-between px-2.5 py-1.5 rounded-xl border text-xs cursor-pointer ${
            active ? 'bg-[#ff87c8]/20 border-[#ff87c8] text-white' : 'bg-[#1d172a] border-[#3d3154] text-[#c9bad9]'
          }">
            <span class="truncate font-medium">${l.tile ? `⊞ (${l.tileX}×${l.tileY}) ` : '🖼️ '}${XodoQA.escape(l.name)}</span>
            <span class="text-[10px] opacity-80">${Math.round(l.scale * 100)}%</span>
          </div>
        `;
      }).join('');

      const activeLayer = overlayLayers.find((l) => l.id === activeLayerId) || overlayLayers[overlayLayers.length - 1];
      if (activeLayer) {
        activeLayerId = activeLayer.id;
        editorBox.classList.remove('hidden');
        syncLayerControlsUI(activeLayer);
      }
    }

    function selectOverlayLayer(id) {
      activeLayerId = id;
      setDrawTool('moveLayer');
      renderLayersUI();
    }

    function syncLayerControlsUI(layer) {
      document.getElementById('activeLayerTitle').textContent = layer.name;
      document.getElementById('layerScale').value = Math.round(layer.scale * 100);
      document.getElementById('layerScaleVal').textContent = Math.round(layer.scale * 100) + '%';
      document.getElementById('layerRot').value = layer.rotation;
      document.getElementById('layerRotVal').textContent = layer.rotation + '°';
      document.getElementById('layerX').value = layer.x;
      document.getElementById('layerXVal').textContent = layer.x;
      document.getElementById('layerY').value = layer.y;
      document.getElementById('layerYVal').textContent = layer.y;
      document.getElementById('layerTileX').value = layer.tileX;
      document.getElementById('tileXVal').textContent = layer.tileX;
      document.getElementById('layerTileY').value = layer.tileY;
      document.getElementById('tileYVal').textContent = layer.tileY;

      document.getElementById('modeSingleBtn').classList.toggle('tool-active', !layer.tile);
      document.getElementById('modeTileBtn').classList.toggle('tool-active', layer.tile);
      document.getElementById('tileControlsRow').classList.toggle('hidden', !layer.tile);
    }

    function setLayerTileMode(isTile) {
      const layer = overlayLayers.find((l) => l.id === activeLayerId);
      if (!layer) return;
      layer.tile = isTile;
      syncLayerControlsUI(layer);
      renderLayersUI();
      compositeTextureCanvas();
    }

    function updateActiveLayerProp(prop, val) {
      const layer = overlayLayers.find((l) => l.id === activeLayerId);
      if (!layer) return;
      layer[prop] = val;
      syncLayerControlsUI(layer);
      compositeTextureCanvas();
    }

    function moveLayerOrder(dir) {
      const idx = overlayLayers.findIndex((l) => l.id === activeLayerId);
      if (idx < 0) return;
      const targetIdx = idx + dir;
      if (targetIdx < 0 || targetIdx >= overlayLayers.length) return;
      const [item] = overlayLayers.splice(idx, 1);
      overlayLayers.splice(targetIdx, 0, item);
      renderLayersUI();
      compositeTextureCanvas();
    }

    function duplicateActiveLayer() {
      const layer = overlayLayers.find((l) => l.id === activeLayerId);
      if (!layer) return;
      const copy = {
        ...layer,
        id: 'layer_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        name: layer.name + ' (cópia)',
        x: Math.min(480, layer.x + 28),
        y: Math.min(480, layer.y + 28)
      };
      overlayLayers.push(copy);
      activeLayerId = copy.id;
      renderLayersUI();
      compositeTextureCanvas();
      showToast('Camada duplicada para sobrepor!');
    }

    function deleteActiveLayer() {
      overlayLayers = overlayLayers.filter((l) => l.id !== activeLayerId);
      activeLayerId = overlayLayers.length ? overlayLayers[overlayLayers.length - 1].id : null;
      renderLayersUI();
      compositeTextureCanvas();
    }

    function getEditorSnapshot() {
      return {
        paintBaseColor,
        paintDataUrl: paintLayerCanvas.toDataURL(),
        layers: overlayLayers.map((l) => ({
          id: l.id,
          name: l.name,
          src: l.src,
          baseW: l.baseW,
          baseH: l.baseH,
          x: l.x,
          y: l.y,
          scale: l.scale,
          rotation: l.rotation,
          tile: l.tile,
          tileX: l.tileX,
          tileY: l.tileY
        }))
      };
    }

    function restoreEditorFromSnapshot(snap) {
      if (!snap) return;
      paintBaseColor = snap.paintBaseColor || '#f4effa';
      paintCtx.clearRect(0, 0, 512, 512);
      if (snap.paintDataUrl) {
        const pImg = new Image();
        pImg.onload = () => {
          paintCtx.drawImage(pImg, 0, 0);
          compositeTextureCanvas();
        };
        pImg.src = snap.paintDataUrl;
      }
      overlayLayers = [];
      activeLayerId = null;
      (snap.layers || []).forEach((ld) => {
        const img = new Image();
        img.onload = () => {
          overlayLayers.push({ ...ld, img });
          activeLayerId = ld.id;
          renderLayersUI();
          compositeTextureCanvas();
        };
        img.src = ld.src;
      });
      renderLayersUI();
      compositeTextureCanvas();
    }

    function applyTextureToTarget() {
      compositeTextureCanvas();
      const dataUrl = texCanvas.toDataURL('image/png');
      textureCache.delete(dataUrl);

      if (selectedObjectKey && worldBlocks.has(selectedObjectKey)) {
        const blk = worldBlocks.get(selectedObjectKey);
        blk.customDataUrl = dataUrl;
        showToast('Textura aplicada no bloco selecionado!');
      } else {
        // Apply to active named wall
        const wId = activeWallId;
        if (!namedWalls[wId]) {
          namedWalls[wId] = { name: wId, baseColor: paintBaseColor, dataUrl };
        } else {
          namedWalls[wId].dataUrl = dataUrl;
          namedWalls[wId].baseColor = paintBaseColor;
          namedWalls[wId].editorSnapshot = getEditorSnapshot();
        }
        // Update all blocks belonging to this wall
        worldBlocks.forEach((blk) => {
          if (blk.wallId === wId) {
            blk.customDataUrl = dataUrl;
          }
        });
        showToast(`Textura aplicada em "${wId}"!`);
      }

      rebuildAll3DMeshes();
    }

    /* ==========================================================================
       7. UI NAVIGATION, PIECE SELECTION & PRESET XODÓ SCENARIOS
       ========================================================================== */
    function setPaintTargetMode(mode) {
      selectedPaintTargetMode = mode;
      ['whole','face','part'].forEach((m) => {
        const el = document.getElementById('paintMode' + m.charAt(0).toUpperCase() + m.slice(1) + 'Btn');
        if (el) el.classList.toggle('tool-active', mode === m);
      });
      showToast(mode === 'whole' ? 'Pintura do objeto inteiro' : mode === 'face' ? 'Pintura de uma face selecionada' : 'Pintura da peça clicada da mobília');
    }

    function setSelectedFace(face) {
      selectedFace = face;
      document.querySelectorAll('.face-btn').forEach((b) => b.classList.toggle('tool-active', b.dataset.face === face));
    }

    function setSpecialMaterial(mat) {
      selectedSpecialMaterial = mat;
      document.querySelectorAll('.material3d-btn').forEach((b) => b.classList.toggle('tool-active', b.dataset.mat === mat));
    }

    document.addEventListener('change', (ev) => {
      if (ev.target && ev.target.id === 'surfaceTextureInput' && ev.target.files && ev.target.files[0]) {
        const fr = new FileReader();
        fr.onload = () => {
          selectedSurfaceTextureDataUrl = fr.result;
          showToast('Textura carregada para aplicar na superfície selecionada');
        };
        fr.readAsDataURL(ev.target.files[0]);
      }
    });

    function apply3DPaintToSelection() {
      if (!selectedObjectKey || !worldBlocks.has(selectedObjectKey)) {
        showToast('Selecione um bloco ou item primeiro');
        return;
      }
      const blk = worldBlocks.get(selectedObjectKey);
      blk.materialType = selectedSpecialMaterial || blk.materialType || 'solid';
      if (selectedPaintTargetMode === 'whole') {
        blk.color = selectedQuickColor;
        if (selectedSurfaceTextureDataUrl) blk.customDataUrl = selectedSurfaceTextureDataUrl;
      } else if (selectedPaintTargetMode === 'face') {
        if (!blk.faceColors) blk.faceColors = {};
        blk.faceColors[selectedFace] = selectedQuickColor;
        if (selectedSurfaceTextureDataUrl) {
          if (!blk.faceTextures) blk.faceTextures = {};
          blk.faceTextures[selectedFace] = selectedSurfaceTextureDataUrl;
        }
      } else if (selectedPaintTargetMode === 'part') {
        if (!blk.partColors) blk.partColors = {};
        const pIndex = selectedPartIndex ?? 0;
        blk.partColors[pIndex] = selectedQuickColor;
      }
      worldBlocks.set(blk.key, blk);
      rebuildAll3DMeshes();
      showToast('Pintura 3D aplicada');
    }

    function getCurrentEffectConfig() {
      return {
        materialType: selectedSpecialMaterial,
        color: selectedQuickColor,
        opacity: parseFloat(document.getElementById('fxOpacitySlider')?.value || '0.7'),
        smokeDensity: parseInt(document.getElementById('smokeDensitySlider')?.value || '4', 10),
        smokeHeight: parseFloat(document.getElementById('smokeHeightSlider')?.value || '1.2'),
        lightIntensity: parseFloat(document.getElementById('lightIntensitySlider')?.value || '1.5'),
        conveyorSpeed: parseFloat(document.getElementById('conveyorSpeedSlider')?.value || '1'),
        conveyorDirection: document.getElementById('conveyorDirSelect')?.value || 'east',
        textureDataUrl: selectedSurfaceTextureDataUrl || null
      };
    }

    function applyEffectConfigToBlock(blk, cfg) {
      blk.materialType = cfg.materialType;
      blk.color = cfg.color;
      blk.opacity = cfg.opacity;
      blk.smokeDensity = cfg.smokeDensity;
      blk.smokeHeight = cfg.smokeHeight;
      blk.lightIntensity = cfg.lightIntensity;
      blk.conveyorSpeed = cfg.conveyorSpeed;
      blk.conveyorDirection = cfg.conveyorDirection;
      if (cfg.textureDataUrl) blk.customDataUrl = cfg.textureDataUrl;
      blk.liquid = cfg.materialType === 'water';
      return blk;
    }

    function applyEffectToCurrentBlock() {
      if (!selectedObjectKey || !worldBlocks.has(selectedObjectKey)) return showToast('Selecione um bloco primeiro');
      const blk = worldBlocks.get(selectedObjectKey);
      worldBlocks.set(selectedObjectKey, applyEffectConfigToBlock(blk, getCurrentEffectConfig()));
      rebuildAll3DMeshes();
      showToast('Efeito aplicado ao bloco atual');
    }

    function applyEffectToSelection() {
      const cfg = getCurrentEffectConfig();
      let count = 0;
      selectedKeys.forEach((k) => { if (worldBlocks.has(k)) { const blk = worldBlocks.get(k); worldBlocks.set(k, applyEffectConfigToBlock(blk, cfg)); count++; } });
      if (!count && selectedObjectKey && worldBlocks.has(selectedObjectKey)) { const blk = worldBlocks.get(selectedObjectKey); worldBlocks.set(selectedObjectKey, applyEffectConfigToBlock(blk, cfg)); count = 1; }
      if (!count) return showToast('Selecione algum bloco para aplicar');
      rebuildAll3DMeshes();
      showToast(`Efeito aplicado em ${count} bloco(s)`);
    }

    function getSavedSurfacePresets() {
      try { return JSON.parse(localStorage.getItem(STORAGE_SURFACES_KEY) || '[]'); } catch { return []; }
    }

    function saveCurrentSurfacePreset() {
      const name = (document.getElementById('surfacePresetName')?.value || '').trim() || `Preset ${getSavedSurfacePresets().length + 1}`;
      const list = getSavedSurfacePresets();
      list.unshift({ id:'surf_'+Date.now(), name, cfg:getCurrentEffectConfig() });
      localStorage.setItem(STORAGE_SURFACES_KEY, JSON.stringify(list.slice(0,24)));
      document.getElementById('surfacePresetName').value = '';
      renderSurfacePresets();
      showToast('Preset de superfície salvo');
    }

    function applySurfacePreset(id) {
      const item = getSavedSurfacePresets().find((p) => p.id === id);
      if (!item) return;
      const cfg = item.cfg;
      selectedSpecialMaterial = cfg.materialType || 'solid';
      selectedQuickColor = cfg.color || selectedQuickColor;
      document.getElementById('fxOpacitySlider').value = cfg.opacity ?? 0.7; document.getElementById('fxOpacityVal').textContent = String(cfg.opacity ?? 0.7);
      document.getElementById('smokeDensitySlider').value = cfg.smokeDensity ?? 4; document.getElementById('smokeDensityVal').textContent = String(cfg.smokeDensity ?? 4);
      document.getElementById('smokeHeightSlider').value = cfg.smokeHeight ?? 1.2; document.getElementById('smokeHeightVal').textContent = String(cfg.smokeHeight ?? 1.2);
      document.getElementById('lightIntensitySlider').value = cfg.lightIntensity ?? 1.5; document.getElementById('lightIntensityVal').textContent = String(cfg.lightIntensity ?? 1.5);
      document.getElementById('conveyorSpeedSlider').value = cfg.conveyorSpeed ?? 1; document.getElementById('conveyorSpeedVal').textContent = String(cfg.conveyorSpeed ?? 1);
      document.getElementById('conveyorDirSelect').value = cfg.conveyorDirection || 'east';
      selectedSurfaceTextureDataUrl = cfg.textureDataUrl || null;
      v6$('v6dir').value=cfg.directionAngle??0;v6$('v6color').value=cfg.color||'#f4effa';
      setSpecialMaterial(cfg.materialType || 'solid');
      applyEffectToSelection();
    }

    function deleteSurfacePreset(id) {
      const list = getSavedSurfacePresets().filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_SURFACES_KEY, JSON.stringify(list));
      renderSurfacePresets();
    }

    function renderSurfacePresets() {
      const host = document.getElementById('surfacePresetList');
      if (!host) return;
      const list = getSavedSurfacePresets();
      if (!list.length) { host.innerHTML = '<div class="col-span-2 text-[11px] text-[#c9bad9]">Nenhum preset salvo ainda.</div>'; return; }
      host.innerHTML = list.map((p) => `<div class="bg-[#1d172a] border border-[#3d3154] rounded-xl p-2 text-xs"><div class="font-bold truncate mb-1">${XodoQA.escape(p.name)}</div><div class="flex gap-1"><button onclick="applySurfacePreset('${p.id}')" class="flex-1 bg-[#71f4ed]/20 text-[#71f4ed] py-1 rounded text-[10px] font-bold">Usar</button><button onclick="deleteSurfacePreset('${p.id}')" class="bg-[#ff87c8]/20 text-[#ff87c8] px-2 rounded text-[10px] font-bold">✕</button></div></div>`).join('');
    }

    function switchTab(tabName) {
      activeTab = tabName;
      ['construir', 'pintar', 'itens', 'salvar'].forEach((t) => {
        document.getElementById(`panel-${t}`).classList.toggle('hidden', t !== tabName);
        document.getElementById(`tab-${t}`).classList.toggle('tab-active', t === tabName);
      });
      if (tabName === 'salvar') {
        renderSavedLibraries();
      }
    }

    function openPaintForSelected() {
      switchTab('pintar');
    }

    function setInteractionMode(mode) {
      interactionMode = mode;
      document.getElementById('modeBuildBtn').classList.toggle('tool-active', mode === 'build');
      document.getElementById('modePullWallBtn').classList.toggle('tool-active', mode === 'pullwall');
      document.getElementById('modePathWallBtn').classList.toggle('tool-active', mode === 'pathwall');
      document.getElementById('modeSelectPaintBtn').classList.toggle('tool-active', mode === 'select');
      document.getElementById('modeEraseBtn').classList.toggle('tool-active', mode === 'erase');
      document.getElementById('pullWallBanner').classList.toggle('hidden', !(mode === 'pullwall' || mode === 'pathwall'));
      document.getElementById('pullWallBanner').textContent = mode === 'pathwall' ? 'Arraste para desenhar uma parede seguindo o traço!' : 'Arraste no chão 3D para puxar uma parede contínua!';
      if (mode !== 'build') hoverGhost.visible = false;
    }

    function selectBuildPiece(pieceId) {
      selectedPieceType = pieceId;
      setInteractionMode('build');
      document.querySelectorAll('.piece-btn').forEach((b) => {
        b.classList.toggle('tool-active', b.dataset.piece === pieceId);
      });
      document.querySelectorAll('.furniture-btn').forEach((b) => {
        b.classList.toggle('tool-active', b.dataset.piece === pieceId);
      });
      showToast(`Peça selecionada: ${pieceId}`);
    }

    function rotateCurrentPiece() {
      currentRotation = (currentRotation + 1) % 4;
      document.getElementById('rotIndicator').textContent = `${currentRotation * 90}°`;
      showToast(`Rotação: ${currentRotation * 90}°`);
    }

    function initCatalogsUI() {
      // Quick material colors
      document.getElementById('quickMaterialGrid').innerHTML = QUICK_MATERIALS.map((m, i) => `
        <button onclick="selectQuickMaterial('${m.color}', this)" title="${m.name}" class="qmat-btn flex flex-col items-center gap-1 p-1.5 rounded-xl bg-[#1d172a] border ${i === 0 ? 'border-[#ff87c8]' : 'border-[#3d3154]'}">
          <span class="w-5 h-5 rounded-full border border-white/20" style="background:${m.color}"></span>
          <span class="text-[9px] text-[#c9bad9] truncate w-full text-center">${m.name}</span>
        </button>
      `).join('');

      // Xodó Furniture Grid
      document.getElementById('furnitureGrid').innerHTML = XODO_ITEMS.map((item) => `
        <button onclick="selectBuildPiece('${item.id}')" data-piece="${item.id}" class="furniture-btn flex items-center gap-2.5 p-2.5 rounded-2xl bg-[#282038] hover:border-[#ffd879] border border-[#3d3154] text-left transition">
          <span class="text-2xl shrink-0">${item.icon}</span>
          <div class="min-w-0">
            <div class="text-xs font-bold text-white truncate">${item.name}</div>
            <div class="text-[10px] text-[#c9bad9] line-clamp-2">${item.desc}</div>
          </div>
        </button>
      `).join('');
    }

    function selectQuickMaterial(color, btn) {
      selectedQuickColor = color;
      document.querySelectorAll('.qmat-btn').forEach((b) => b.classList.remove('border-[#ff87c8]'));
      btn.classList.add('border-[#ff87c8]');
    }

    function loadPresetScenario(presetKey) {
      worldBlocks.clear();
      namedWalls = {
        'Parede 1': { name: 'Parede 1', baseColor: '#f4effa', dataUrl: null },
        'Parede 2': { name: 'Parede 2', baseColor: '#ece4f7', dataUrl: null },
        'Chão': { name: 'Chão', baseColor: '#d9cfe8', dataUrl: null }
      };

      if (presetKey === 'quarto_ovo') {
        document.getElementById('sceneTitleBadge').textContent = 'Quarto Inicial do Ovo';
        // Back wall (Parede 1) & Left wall (Parede 2)
        for (let x = -3; x <= 2; x++) {
          for (let y = 0; y < 3; y++) {
            placeBlockAt(x, y, -3, 'cube', 0, 'Parede 1', '#f4effa');
          }
        }
        for (let z = -2; z <= 2; z++) {
          for (let y = 0; y < 3; y++) {
            placeBlockAt(-3, y, z, 'cube', 0, 'Parede 2', '#ece4f7');
          }
        }
        // Minimal starter items: Cama simples, Abajur pequeno, Estação de carga, Porta
        placeBlockAt(-1, 0, -2, 'cama_simples', 0, null, '#ff87c8');
        placeBlockAt(-2, 0, -2, 'abajur_pequeno', 0, null, '#ffd879');
        placeBlockAt(1, 0, -2, 'estacao_carga', 0, null, '#71f4ed');
        placeBlockAt(2, 0, 0, 'porta_mundos', 3, null, '#b57c52');
      } else if (presetKey === 'oficina') {
        document.getElementById('sceneTitleBadge').textContent = 'Oficina Mecânica';
        namedWalls['Parede 1'].baseColor = '#4a435c';
        namedWalls['Parede 2'].baseColor = '#3c364b';
        for (let x = -3; x <= 3; x++) {
          for (let y = 0; y < 3; y++) placeBlockAt(x, y, -3, 'cube', 0, 'Parede 1', '#4a435c');
        }
        for (let z = -2; z <= 2; z++) {
          for (let y = 0; y < 3; y++) placeBlockAt(-3, y, z, 'cube', 0, 'Parede 2', '#3c364b');
        }
        placeBlockAt(-1, 0, -2, 'mesa_madeira', 0, null, '#b57c52');
        placeBlockAt(-1, 1, -2, 'notebook', 0, null, '#9aa5b8');
        placeBlockAt(1, 0, -2, 'estante_livros', 0, null, '#7c4d2b');
        placeBlockAt(2, 0, -2, 'estacao_carga', 0, null, '#71f4ed');
      } else if (presetKey === 'jardim_cristal') {
        document.getElementById('sceneTitleBadge').textContent = 'Jardim de Cristal';
        namedWalls['Parede 1'].baseColor = '#71f4ed';
        for (let x = -3; x <= 2; x++) {
          for (let z = -3; z <= 2; z++) {
            placeBlockAt(x, 0, z, 'step', 0, 'Chão', '#58c472');
          }
        }
        placeBlockAt(-1, 0, -1, 'slab', 0, 'Parede 1', '#71f4ed');
        placeBlockAt(0, 1, -1, 'cube', 0, 'Parede 1', '#71f4ed');
        placeBlockAt(1, 1, -1, 'ramp', 0, 'Parede 1', '#9c7ae8');
        placeBlockAt(0, 2, -1, 'bolinha_tenis', 0, null, '#c8f542');
      } else if (presetKey === 'doceria') {
        document.getElementById('sceneTitleBadge').textContent = 'Doceria Orbital';
        namedWalls['Parede 1'].baseColor = '#ff87c8';
        for (let x = -3; x <= 2; x++) {
          for (let y = 0; y < 3; y++) placeBlockAt(x, y, -3, 'cube', 0, 'Parede 1', '#ff87c8');
        }
        placeBlockAt(-2, 0, 0, 'slab', 0, null, '#ffd879');
        placeBlockAt(0, 1, 0, 'slab', 0, null, '#ff87c8');
        placeBlockAt(2, 2, 0, 'slab', 0, null, '#71f4ed');
        placeBlockAt(0, 0, -1, 'tapete_macio', 0, null, '#b88cff');
      }

      selectWall('Parede 1');
      rebuildAll3DMeshes();
      showToast('Cenário carregado!');
    }

    /* ==========================================================================
       8. DEVICE STORAGE, LIBRARY & JSON/PNG EXPORT-IMPORT
       ========================================================================== */
    function getSavedTextures() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_TEXTURES_KEY) || '[]');
      } catch {
        return [];
      }
    }

    function saveCurrentTextureToLibrary() {
      compositeTextureCanvas();
      const nameInput = document.getElementById('saveTexName');
      const name = (nameInput.value || '').trim() || `${activeWallId} #${getSavedTextures().length + 1}`;
      const dataUrl = texCanvas.toDataURL('image/png');
      const list = getSavedTextures();
      list.unshift({
        id: 'tex_' + Date.now(),
        name,
        dataUrl,
        snapshot: getEditorSnapshot()
      });
      localStorage.setItem(STORAGE_TEXTURES_KEY, JSON.stringify(list.slice(0, 24)));
      nameInput.value = '';
      renderSavedLibraries();
      showToast(`Textura "${name}" salva no dispositivo!`);
    }

    function applySavedTextureFromLibrary(id) {
      const item = getSavedTextures().find((t) => t.id === id);
      if (!item) return;
      if (item.snapshot) restoreEditorFromSnapshot(item.snapshot);
      if (namedWalls[activeWallId]) {
        namedWalls[activeWallId].dataUrl = item.dataUrl;
      }
      worldBlocks.forEach((blk) => {
        if (blk.wallId === activeWallId) blk.customDataUrl = item.dataUrl;
      });
      rebuildAll3DMeshes();
      showToast(`"${item.name}" aplicada em ${activeWallId}!`);
    }

    function deleteSavedTexture(id) {
      const list = getSavedTextures().filter((t) => t.id !== id);
      localStorage.setItem(STORAGE_TEXTURES_KEY, JSON.stringify(list));
      renderSavedLibraries();
    }

    function getSavedScenarios() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_SCENES_KEY) || '[]');
      } catch {
        return [];
      }
    }

    function serializeCurrentScenario(name) {
      renderer.render(scene, camera);
      const thumb = renderer.domElement.toDataURL('image/jpeg', 0.65);
      return {
        id: 'scene_' + Date.now(),
        name,
        updatedAt: new Date().toLocaleDateString('pt-BR'),
        thumb,
        namedWalls,
        groupDefs,
        blocks: Array.from(worldBlocks.values())
      };
    }

    function saveCurrentScenarioToDevice() {
      const nameInput = document.getElementById('saveSceneName');
      const name = (nameInput.value || '').trim() || `Cômodo Xodó ${getSavedScenarios().length + 1}`;
      const payload = serializeCurrentScenario(name);
      const list = getSavedScenarios();
      list.unshift(payload);
      try{localStorage.setItem(STORAGE_SCENES_KEY, JSON.stringify(list.slice(0, 16)))}catch{showToast('Armazenamento cheio; use Exportar JSON.');return;}
      document.getElementById('sceneTitleBadge').textContent = name;
      nameInput.value = '';
      renderSavedLibraries();
      showToast(`Cômodo "${name}" salvo no dispositivo!`);
    }

    function loadSavedScenarioFromDevice(id) {
      const sc = getSavedScenarios().find((s) => s.id === id);
      if (!sc) return;
      applyScenarioPayload(sc);
      showToast(`Cômodo "${sc.name}" carregado!`);
    }

    function deleteSavedScenario(id) {
      const list = getSavedScenarios().filter((s) => s.id !== id);
      localStorage.setItem(STORAGE_SCENES_KEY, JSON.stringify(list));
      renderSavedLibraries();
    }

    function applyScenarioPayload(sc) {
      namedWalls = sc.namedWalls || { 'Parede 1': { name: 'Parede 1', baseColor: '#f4effa', dataUrl: null } };
      groupDefs = sc.groupDefs || {};
      worldBlocks.clear();
      (sc.blocks || []).forEach((b) => {
        worldBlocks.set(b.key, b);
      });
      document.getElementById('sceneTitleBadge').textContent = sc.name || 'Cenário Customizado';
      selectedKeys.clear();
      const firstWall = Object.keys(namedWalls)[0] || 'Parede 1';
      selectWall(firstWall);
      rebuildAll3DMeshes();
    }

    function renderSavedLibraries() {
      // Textures Library
      const texList = getSavedTextures();
      const texContainer = document.getElementById('savedTexturesList');
      if (texList.length === 0) {
        texContainer.innerHTML = `<div class="col-span-3 text-[11px] text-[#c9bad9]">Nenhuma textura salva ainda.</div>`;
      } else {
        texContainer.innerHTML = texList.map((t) => `
          <div class="bg-[#1d172a] border border-[#3d3154] rounded-xl p-1.5 flex flex-col gap-1">
            <img src="${XodoQA.safeImage(t.dataUrl)?t.dataUrl:''}" class="w-full aspect-square object-cover rounded-lg border border-[#3d3154]" />
            <div class="text-[10px] font-semibold truncate">${XodoQA.escape(t.name)}</div>
            <div class="flex gap-1">
              <button onclick="applySavedTextureFromLibrary('${t.id}')" class="flex-1 bg-[#71f4ed]/20 text-[#71f4ed] text-[10px] font-bold py-1 rounded">Usar</button>
              <button onclick="deleteSavedTexture('${t.id}')" class="px-1.5 bg-[#ff7272]/20 text-[#ff7272] text-[10px] rounded">✕</button>
            </div>
          </div>
        `).join('');
      }

      // Scenarios Library
      const scList = getSavedScenarios();
      const scContainer = document.getElementById('savedScenariosList');
      if (scList.length === 0) {
        scContainer.innerHTML = `<div class="text-[11px] text-[#c9bad9]">Nenhum cômodo salvo no dispositivo ainda.</div>`;
      } else {
        scContainer.innerHTML = scList.map((s) => `
          <div class="flex items-center gap-2.5 bg-[#1d172a] border border-[#3d3154] p-2 rounded-xl">
            <img src="${XodoQA.safeImage(s.thumb)?s.thumb:''}" class="w-14 h-10 object-cover rounded-lg border border-[#3d3154] shrink-0" />
            <div class="flex-1 min-w-0">
              <div class="text-xs font-bold truncate text-white">${XodoQA.escape(s.name)}</div>
              <div class="text-[10px] text-[#c9bad9]">${s.blocks.length} peças • ${XodoQA.escape(s.updatedAt)}</div>
            </div>
            <button onclick="loadSavedScenarioFromDevice('${s.id}')" class="px-2.5 py-1.5 rounded-lg bg-[#ffd879]/20 text-[#ffd879] text-xs font-bold">Abrir</button>
            <button onclick="deleteSavedScenario('${s.id}')" class="px-2 py-1.5 rounded-lg bg-[#ff7272]/20 text-[#ff7272] text-xs">✕</button>
          </div>
        `).join('');
      }
    }

    function exportScenarioJSON() {
      const name = document.getElementById('sceneTitleBadge').textContent || 'cenario_xodo';
      const payload = serializeCurrentScenario(name);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${name.toLowerCase().replace(/\s+/g, '_')}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('JSON do cenário exportado!');
    }

    function importScenarioJSON(event) {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          applyScenarioPayload(parsed);
          showToast('Cenário JSON importado com sucesso!');
        } catch {
          showToast('Arquivo JSON inválido');
        }
      };
      reader.readAsText(file);
      event.target.value = '';
    }

    function downloadCurrentTexturePNG() {
      compositeTextureCanvas();
      const a = document.createElement('a');
      a.href = texCanvas.toDataURL('image/png');
      a.download = `${activeWallId.toLowerCase().replace(/\s+/g, '_')}_textura.png`;
      a.click();
      showToast('Textura PNG baixada!');
    }

    /* ==========================================================================
       9. TOAST FEEDBACK & BOOTSTRAP
       ========================================================================== */
    let toastTimer = null;
    function showToast(msg) {
      const box = document.getElementById('toastBox');
      box.textContent = msg;
      box.style.opacity = '1';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        box.style.opacity = '0';
      }, 2200);
    }

    // V6: direct manipulation, reusable assets and deterministic preview physics.
    const v6$=id=>document.getElementById(id), v6n=(id,d=0)=>Number.isFinite(+v6$(id)?.value)?+v6$(id).value:d;
    const v6clone=x=>JSON.parse(JSON.stringify(x));
    const v6uid=()=> 'p_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,9);
    const v6grid=()=>v6n('v6grid',1)||1, v6snap=x=>Math.round(x/v6grid())*v6grid();
    let v6history=[],v6guide=[],v6line=null,v6cutter=null,v6source=null,v6smokes=[],v6fills=[],v6test=null,v6last=0,v6stroke=null,v6paintCache=new Map();
    const v6groupsKey='xodo_studio_groups_v6';
    function v6snapshot(){v6history.push(JSON.stringify({blocks:[...worldBlocks.values()],namedWalls,groupDefs}));if(v6history.length>18)v6history.shift()}
    function v6undo(){if(!v6history.length)return showToast('Nada para desfazer');const d=JSON.parse(v6history.pop());worldBlocks=new Map(d.blocks.map(b=>[b.key,b]));namedWalls=d.namedWalls;groupDefs=d.groupDefs;selectedKeys.clear();selectedObjectKey=null;rebuildAll3DMeshes();updateSelectionCountUI();renderWallPills();showToast('Edição desfeita')}
    function v6dims(){return [v6n('sizeXSlider',1),v6n('sizeYSlider',1),v6n('sizeZSlider',1)].map(x=>Math.max(.05,Math.min(15,x)))}
    function v6center(b){return new THREE.Vector3(b.x+.5,b.y,b.z+.5)}
    function v6add(x,y,z,type=selectedPieceType,extra={}){let [sizeX,sizeY,sizeZ]=v6dims();let b={key:v6uid(),x:x-.5,y,z:z-.5,type,rotation:currentRotation,sizeX,sizeY,sizeZ,roundness:v6n('roundSlider',.2),color:selectedQuickColor,materialType:type==='water'?'water':'solid',...extra};worldBlocks.set(b.key,b);return b}
    function v6keys(){let a=[...selectedKeys].filter(k=>worldBlocks.has(k));if(!a.length&&worldBlocks.has(selectedObjectKey))a=[selectedObjectKey];if(!a.length&&namedWalls[selectedObjectKey])a=[...worldBlocks.values()].filter(b=>b.wallId===selectedObjectKey).map(b=>b.key);return a}
    function v6select(b,hit,toggle=true){if(toggle){if(selectedKeys.has(b.key))selectedKeys.delete(b.key);else selectedKeys.add(b.key)}selectedObjectKey=selectedKeys.has(b.key)||!toggle?b.key:([...selectedKeys].at(-1)||null);selectedPartIndex=hit?.partIndex??0;if(hit?.faceName)setSelectedFace(hit.faceName);v6$('v6x').value=(b.x+.5).toFixed(3);v6$('v6y').value=b.y;v6$('v6z').value=(b.z+.5).toFixed(3);v6$('v6dynamic').checked=!!b.dynamic;updateSelectedTargetUI(selectedObjectKey?(b.wallId||b.type)+' · '+(selectedFace||''):'Nenhum');updateSelectionCountUI()}
    function v6placeExact(){v6snapshot();const b=v6add(v6n('v6x'),Math.max(0,v6n('v6y')),v6n('v6z'));selectedKeys=new Set([b.key]);v6select(b,null,false);rebuildAll3DMeshes()}
    function v6move(){let a=v6keys().map(k=>worldBlocks.get(k));if(!a.length)return showToast('Selecione peças');v6snapshot();const b=a[0],dx=v6n('v6x')-(b.x+.5),dy=v6n('v6y')-b.y,dz=v6n('v6z')-(b.z+.5);if(a.some(b=>b.y+dy<0))return showToast('Abaixo do chão');a.forEach(b=>{b.x+=dx;b.y+=dy;b.z+=dz});rebuildAll3DMeshes()}
    function v6resize(){const ks=v6keys();if(!ks.length)return showToast('Selecione peças');v6snapshot();const [sizeX,sizeY,sizeZ]=v6dims();ks.forEach(k=>Object.assign(worldBlocks.get(k),{sizeX,sizeY,sizeZ,roundness:v6n('roundSlider',.2)}));rebuildAll3DMeshes()}
    function v6view(v){const map={front:[0,Math.PI/2],back:[Math.PI,Math.PI/2],right:[Math.PI/2,Math.PI/2],left:[-Math.PI/2,Math.PI/2],top:[0,.001],bottom:[0,Math.PI-.001],iso:[Math.PI/4,Math.PI/3.1]};[camSpherical.theta,camSpherical.phi]=map[v];updateCameraPosition()}
    function v6fit(){let box=new THREE.Box3().setFromObject(meshesGroup);if(box.isEmpty())return resetCamera();box.getCenter(camTarget);camSpherical.radius=Math.max(2,box.getSize(new THREE.Vector3()).length()*1.3);updateCameraPosition()}
    function v6initNav(){let el=v6$('v6nav').querySelector('svg'),p=null;el.addEventListener('pointerdown',e=>{p=[e.clientX,e.clientY];el.setPointerCapture(e.pointerId)});el.addEventListener('pointermove',e=>{if(!p)return;camSpherical.theta-=(e.clientX-p[0])*.015;camSpherical.phi-=(e.clientY-p[1])*.015;p=[e.clientX,e.clientY];updateCameraPosition()});el.addEventListener('pointerup',()=>p=null);el.addEventListener('pointercancel',()=>p=null)}
    const v6oldMode=setInteractionMode;setInteractionMode=function(m){v6oldMode(m);v6$('v6status').textContent=({guide:'Arraste no chão para desenhar a guia',follow:'Arraste sobre a guia para erguer só um trecho',cut:'Toque na peça para posicionar o volume de corte',brush:'Arraste sobre a superfície para pintar',batch:'Toque ou arraste sobre os blocos para pintar',liquid:'Toque DENTRO do recipiente, sobre o fundo',testdrop:'Toque no chão ou na esteira para colocar esfera',direction:'Arraste no chão para indicar o sentido da esteira',orbit:'Arraste para girar; dois dedos para zoom'})[m]||'Modo: '+m;};
    const v6oldSub=setSelectionSubmode;setSelectionSubmode=function(m){v6oldSub(m);if(m!=='pathwall')setInteractionMode('select')};
    const v6oldQuick=selectQuickMaterial;selectQuickMaterial=function(c,b){v6oldQuick(c,b);v6$('v6color').value=c;setBrushColor(c)};
    const v6oldPreset=loadPresetScenario;loadPresetScenario=function(k){selectedKeys.clear();groupDefs={};v6clearGuide();v6stopTest();const old=v6dims();['X','Y','Z'].forEach(a=>v6$('size'+a+'Slider').value=1);v6oldPreset(k);['X','Y','Z'].forEach((a,i)=>v6$('size'+a+'Slider').value=old[i]);updateSelectionCountUI()};
    function v6ground(e){setPointerFromEvent(e);const pt=new THREE.Vector3();return raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-v6n('buildLevelSlider')),pt)?pt:null}
    function v6hit(e){setPointerFromEvent(e);for(const h of raycaster.intersectObjects(meshesGroup.children,true)){if(!h.object.isMesh||h.object.userData.noPick)continue;let o=h.object;while(o&&!o.userData.blockKey)o=o.parent;if(o&&worldBlocks.has(o.userData.blockKey))return {hit:h,blockKey:o.userData.blockKey,partIndex:h.object.userData.partIndex??0,faceName:h.object.geometry.type==='BoxGeometry'?FACE_NAMES[h.face?.materialIndex??0]:null}}return null}
    raycastSceneObjects=v6hit;
    function v6box(b){let x=b.sizeX||1,y=b.sizeY||1,z=b.sizeZ||1;if(b.type==='slab')y*=.5;if(b.type==='step')y*=.25;let c=v6center(b);let a=b.yaw??(b.rotation||0)*Math.PI/2;const w=Math.abs(Math.cos(a))*x+Math.abs(Math.sin(a))*z,d=Math.abs(Math.sin(a))*x+Math.abs(Math.cos(a))*z;return [c.x-w/2,c.y,c.z-d/2,c.x+w/2,c.y+y,c.z+d/2]}
    function v6overlap(a,b){return [0,1,2].every(i=>a[i]<b[i+3]-1e-5&&a[i+3]>b[i]+1e-5)}
    function v6placeAtEvent(e){let h=v6hit(e),p=v6ground(e),[w,y,d]=v6dims();if(h){let n=h.hit.face.normal.clone().transformDirection(h.hit.object.matrixWorld),q=h.hit.point.clone();if(n.y>.6){p=q;p.y=q.y}else{p=q.addScaledVector(n,Math.abs(n.x)*w/2+Math.abs(n.z)*d/2+.001);p.y=worldBlocks.get(h.blockKey).y}}if(!p)return;const x=v6snap(p.x),z=v6snap(p.z);let b=v6add(x,Math.max(0,Math.round(p.y*1000)/1000),z);if([...worldBlocks.values()].some(a=>a!==b&&v6overlap(v6box(a),v6box(b))&&['cube','rect','slab','step'].includes(a.type)&&['cube','rect','slab','step'].includes(b.type))){worldBlocks.delete(b.key);return showToast('Posição ocupada por bloco sólido')}rebuildAll3DMeshes()}
    // Exact box subtraction using six non-overlapping residual solids.
    function v6subtract(a,c){if(!v6overlap(a,c))return [a];let lo=[0,1,2].map(i=>Math.max(a[i],c[i])),hi=[0,1,2].map(i=>Math.min(a[i+3],c[i+3])),out=[];let add=(x)=>{if([0,1,2].every(i=>x[i+3]-x[i]>1e-5))out.push(x)};add([a[0],a[1],a[2],lo[0],a[4],a[5]]);add([hi[0],a[1],a[2],a[3],a[4],a[5]]);add([lo[0],a[1],a[2],hi[0],lo[1],a[5]]);add([lo[0],hi[1],a[2],hi[0],a[4],a[5]]);add([lo[0],lo[1],a[2],hi[0],hi[1],lo[2]]);add([lo[0],lo[1],hi[2],hi[0],hi[1],a[5]]);return out}
    function v6cutBounds(){let c=['v6cx','v6cy','v6cz'].map(i=>v6n(i)),d=['v6cw','v6ch','v6cd'].map(i=>Math.max(.05,v6n(i,1)));return [...c.map((x,i)=>x-d[i]/2),...c.map((x,i)=>x+d[i]/2)]}
    function v6hideCut(){if(v6cutter){scene.remove(v6cutter);v6cutter.geometry.dispose();v6cutter.material.dispose();v6cutter=null}}
    function v6cutPreview(){if(!scene)return;v6hideCut();let a=v6cutBounds();v6cutter=new THREE.Mesh(new THREE.BoxGeometry(a[3]-a[0],a[4]-a[1],a[5]-a[2]),new THREE.MeshBasicMaterial({color:0xff537d,wireframe:true,transparent:true,opacity:.8,depthTest:false}));v6cutter.position.set((a[0]+a[3])/2,(a[1]+a[4])/2,(a[2]+a[5])/2);scene.add(v6cutter)}
    function v6cut(){const c=v6cutBounds();let affected=[...worldBlocks.values()].filter(b=>v6overlap(v6box(b),c));let allowed=affected.filter(b=>['cube','rect','slab','step'].includes(b.type)&&Math.abs(Math.sin((b.yaw??0)*2))<1e-5);if(!allowed.length)return showToast('Nenhum bloco retangular alinhado para recortar');v6snapshot();for(const b of allowed){worldBlocks.delete(b.key);selectedKeys.delete(b.key);for(const a of v6subtract(v6box(b),c)){let n={...v6clone(b),key:v6uid(),type:'rect',x:(a[0]+a[3])/2-.5,y:a[1],z:(a[2]+a[5])/2-.5,rotation:0,yaw:0,sizeX:a[3]-a[0],sizeY:a[4]-a[1],sizeZ:a[5]-a[2]};worldBlocks.set(n.key,n)}}v6hideCut();rebuildAll3DMeshes();updateSelectionCountUI();showToast('Recorte em '+allowed.length+' peça(s); '+(affected.length-allowed.length)+' não compatível(is)')}
    function v6clearGuide(){if(v6line&&scene){scene.remove(v6line);v6line.geometry.dispose();v6line.material.dispose()}v6line=null;v6guide=[]}
    function v6drawGuide(){if(v6line){scene.remove(v6line);v6line.geometry.dispose();v6line.material.dispose()}if(v6guide.length<2)return;v6line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(v6guide.map(p=>new THREE.Vector3(p.x,p.y+.025,p.z))),new THREE.LineBasicMaterial({color:0xff87c8,depthTest:false}));scene.add(v6line)}
    function v6makeGuide(a,b){let t=v6$('v6shape').value,y=a.y;if(t==='line')return [a,b];if(t==='rect')return [a,{x:b.x,y,z:a.z},b,{x:a.x,y,z:b.z},a];if(t==='tri')return [a,{x:b.x,y,z:a.z},{x:(a.x+b.x)/2,y,z:b.z},a];if(t==='circle'){let r=Math.hypot(b.x-a.x,b.z-a.z),arc=Math.max(5,Math.min(360,v6n('v6arc',360)))*Math.PI/180,n=Math.min(160,Math.max(8,Math.ceil(r*arc/.12)));return Array.from({length:n+1},(_,i)=>({x:a.x+r*Math.cos(i/n*arc),y,z:a.z+r*Math.sin(i/n*arc)}))}return [a,b]}
    function v6wall(points=v6guide){if(points.length<2)return showToast('Desenhe a guia primeiro');v6snapshot();let h=Math.min(100,Math.max(.05,v6n('v6wallh',3))),d=Math.max(.05,v6n('v6thick',.18)),gid='wall_'+v6uid();groupDefs[gid]={id:gid,name:activeWallId};for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],len=Math.hypot(b.x-a.x,b.z-a.z);if(len<.015)continue;let data=v6add((a.x+b.x)/2,a.y,(a.z+b.z)/2,'rect',{sizeX:len+d*.12,sizeY:h,sizeZ:d,yaw:-Math.atan2(b.z-a.z,b.x-a.x),rotation:0,wallId:activeWallId,groupId:gid});}rebuildAll3DMeshes();showToast('Parede criada na guia')}
    function v6nearest(p){let best=Infinity,i=0;v6guide.forEach((a,k)=>{let d=Math.hypot(a.x-p.x,a.z-p.z);if(d<best){i=k;best=d}});return i}
    function v6groupData(){const a=v6keys().map(k=>worldBlocks.get(k));if(!a.length)return null;let x=Math.min(...a.map(b=>b.x+.5)),y=Math.min(...a.map(b=>b.y)),z=Math.min(...a.map(b=>b.z+.5));return {id:v6uid(),name:v6$('v6groupname').value.trim()||'Objeto '+a.length+' peças',blocks:a.map(b=>({...v6clone(b),x:b.x-x,y:b.y-y,z:b.z-z}))}}
    function v6getGroups(){try{return JSON.parse(localStorage.getItem(v6groupsKey)||'[]')}catch{return []}}
    function v6refreshGroups(){let el=v6$('v6groupList');el.replaceChildren();for(const g of v6getGroups()){let o=document.createElement('option');o.value=g.id;o.textContent=g.name+' ('+g.blocks.length+')';el.append(o)}}
    function v6saveGroup(){let g=v6groupData();if(!g)return showToast('Selecione peças');try{localStorage.setItem(v6groupsKey,JSON.stringify([g,...v6getGroups()]));v6refreshGroups();showToast('Grupo salvo')}catch{showToast('Armazenamento cheio; exporte JSON')}}
    function v6exportGroup(){let g=v6groupData();if(!g)return showToast('Selecione peças');let url=URL.createObjectURL(new Blob([JSON.stringify(g)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='grupo_xodo.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
    function v6loadGroup(){let g=v6getGroups().find(g=>g.id===v6$('v6groupList').value);if(!g)return;v6snapshot();let gid=v6uid();groupDefs[gid]={id:gid,name:g.name};selectedKeys.clear();for(let o of g.blocks){let b={...v6clone(o),key:v6uid(),groupId:gid,wallId:null,x:o.x+v6n('v6x'),y:o.y+v6n('v6y'),z:o.z+v6n('v6z')};worldBlocks.set(b.key,b);selectedKeys.add(b.key)}selectedObjectKey=[...selectedKeys][0];rebuildAll3DMeshes();updateSelectionCountUI()}
    function v6importGroup(e){let f=e.target.files[0];if(!f)return;f.text().then(t=>{let g=JSON.parse(t);if(!Array.isArray(g.blocks)||!g.blocks.length||g.blocks.length>5000||g.blocks.some(b=>!b.type||![b.x,b.y,b.z].every(Number.isFinite)))throw Error('Grupo inválido');g.id=v6uid();g.name=String(g.name||'Grupo importado');localStorage.setItem(v6groupsKey,JSON.stringify([g,...v6getGroups()]));v6refreshGroups();showToast('Grupo importado')}).catch(e=>showToast(e.message));e.target.value=''}
    function v6pickGroup(){let b=worldBlocks.get(selectedObjectKey);if(!b?.groupId)return showToast('Selecione um membro do grupo');selectedKeys=new Set([...worldBlocks.values()].filter(a=>a.groupId===b.groupId).map(a=>a.key));rebuildAll3DMeshes();updateSelectionCountUI()}
    groupSelection=function(){let a=v6keys();if(!a.length)return showToast('Selecione peças');v6snapshot();let gid=v6uid();groupDefs[gid]={id:gid,name:v6$('v6groupname').value.trim()||'Grupo'};a.forEach(k=>worldBlocks.get(k).groupId=gid);showToast('Grupo criado: '+a.length+' peças')};
    function v6clearTexture(){selectedSurfaceTextureDataUrl=null;showToast('Imagem de aplicação removida')}
    // Materials: per surface, independent texture animation, paint UV overlays.
    const v6oldMat=makeMaterial;makeMaterial=function(color,url,type='solid',fx={}){if(type==='conveyor'){let m=v6oldMat(color,null,'solid',fx);m.map=(url?getThreeTexture(url):getConveyorTexture(color)).clone();m.map.needsUpdate=true;m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;animatedMaterials.push({mat:m,type:'conveyor',speed:fx.conveyorSpeed??1,angle:fx.directionAngle??({east:0,west:180,north:-90,south:90}[fx.conveyorDirection]||0)});return m}if(['lava','oil','slime'].includes(type)){let m=v6oldMat(color,url,'water',fx);if(type==='lava'){m.emissive.set(color);m.emissiveIntensity=.8}return m}let m=v6oldMat(color,url,type,fx);if(url)m.color.set('#ffffff');if(type==='water'||type==='glass')m.depthWrite=(fx.opacity??.7)>=.99;return m};
    makeBoxMaterials=function(data,col,tex){return FACE_NAMES.map(f=>makeMaterial(data.faceColors?.[f]||col,(data.faceTextures&&Object.hasOwn(data.faceTextures,f)?data.faceTextures[f]:tex),data.faceEffects?.[f]?.materialType||data.materialType||'solid',{...data,...data.faceEffects?.[f]}))};
    function v6paintMaterial(mesh,b,index,mi){const key=index+':'+mi,strokes=b.uvPaint?.[key];if(!strokes?.length)return;const m=Array.isArray(mesh.material)?mesh.material[mi]:mesh.material;if(!m.userData.v6paint){let cv=document.createElement('canvas');cv.width=cv.height=256;let tex=new THREE.CanvasTexture(cv);m.userData.v6paint={cv,tex,base:m.color.getHexString(),map:m.map};}const state=m.userData.v6paint,ctx=state.cv.getContext('2d');const draw=()=>{ctx.fillStyle='#'+state.base;ctx.fillRect(0,0,256,256);try{if(state.map?.image?.width)ctx.drawImage(state.map.image,0,0,256,256)}catch{}for(let s of strokes){ctx.fillStyle=s.c;ctx.beginPath();ctx.arc(s.u*256,(1-s.v)*256,s.r/2,0,Math.PI*2);ctx.fill()}state.tex.needsUpdate=true};draw();const img=state.map?.image;if(img&&!img.complete&&img.addEventListener&&!state.waiting){state.waiting=true;img.addEventListener('load',draw,{once:true})}m.map=state.tex;m.color.set('#ffffff');m.needsUpdate=true}
    const v6oldMesh=createBlockOrItemMesh;
    function v6primitive(b){let [x,y,z]=[b.sizeX||1,b.sizeY||1,b.sizeZ||1],g=new THREE.Group(),geo;if(['hexprism','octprism','pentprism','starprism','trapezoid'].includes(b.type)){let sh=new THREE.Shape(),n=({hexprism:6,octprism:8,pentprism:5,starprism:10,trapezoid:4})[b.type];for(let i=0;i<n;i++){let a=-Math.PI/2+i*2*Math.PI/n,r=b.type==='starprism'&&i%2?.45:1,px=Math.cos(a)*x/2*r,pz=Math.sin(a)*z/2*r;if(b.type==='trapezoid'){[px,pz]=[[-x/2,-z/2],[x/2,-z/2],[x*.28,z/2],[-x*.28,z/2]][i]}if(!i)sh.moveTo(px,pz);else sh.lineTo(px,pz)}sh.closePath();geo=new THREE.ExtrudeGeometry(sh,{depth:y,bevelEnabled:false});geo.rotateX(-Math.PI/2);geo.computeBoundingBox();let bb=geo.boundingBox,sz=bb.getSize(new THREE.Vector3());geo.translate(-(bb.min.x+bb.max.x)/2,0,-(bb.min.z+bb.max.z)/2);geo.scale(x/Math.max(1e-6,sz.x),1,z/Math.max(1e-6,sz.z))}else if(b.type==='rounded'){let r=Math.min(Math.max(0,b.roundness??.2),x/2-.001,y/2-.001,z/2-.001);let sh=new THREE.Shape();sh.moveTo(-x/2+r,-z/2);sh.lineTo(x/2-r,-z/2);sh.quadraticCurveTo(x/2,-z/2,x/2,-z/2+r);sh.lineTo(x/2,z/2-r);sh.quadraticCurveTo(x/2,z/2,x/2-r,z/2);sh.lineTo(-x/2+r,z/2);sh.quadraticCurveTo(-x/2,z/2,-x/2,z/2-r);sh.lineTo(-x/2,-z/2+r);sh.quadraticCurveTo(-x/2,-z/2,-x/2+r,-z/2);geo=new THREE.ExtrudeGeometry(sh,{depth:y,bevelEnabled:false,curveSegments:12});geo.rotateX(-Math.PI/2)}else if(b.type==='cylinder'){geo=new THREE.CylinderGeometry(.5,.5,y,48);geo.scale(x,1,z);geo.translate(0,y/2,0)}else if(b.type==='sphere'){geo=new THREE.SphereGeometry(.5,32,24);geo.scale(x,y,z);geo.translate(0,y/2,0)}else if(b.type==='cone'){geo=new THREE.ConeGeometry(.5,y,40);geo.scale(x,1,z);geo.translate(0,y/2,0)}else{let sh=new THREE.Shape();sh.moveTo(-x/2,0);sh.lineTo(x/2,0);sh.lineTo(0,y);sh.closePath();geo=new THREE.ExtrudeGeometry(sh,{depth:z,bevelEnabled:false});geo.translate(0,0,-z/2)}let m=new THREE.Mesh(geo,makeMaterial(b.color,b.customDataUrl,b.materialType,b));m.castShadow=m.receiveShadow=true;m.userData.partIndex=0;g.add(m);g.position.copy(v6center(b));g.rotation.y=b.yaw??(b.rotation||0)*Math.PI/2;g.userData.blockKey=b.key;return g}
    let v6smokeTex=null;function v6smokeTexture(){if(v6smokeTex)return v6smokeTex;let cv=document.createElement('canvas');cv.width=cv.height=128;let c=cv.getContext('2d'),r=c.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,.65)');r.addColorStop(.5,'rgba(255,255,255,.25)');r.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=r;c.fillRect(0,0,128,128);return v6smokeTex=new THREE.CanvasTexture(cv)}
    createBlockOrItemMesh=function(b){let g;if(b.materialType==='smoke'){g=new THREE.Group();g.position.copy(v6center(b));g.userData.blockKey=b.key;const x=b.sizeX||1,z=b.sizeZ||1,h=b.smokeHeight??1.2;for(let i=0;i<Math.min(60,(b.smokeDensity||4)*5);i++){let m=new THREE.Sprite(new THREE.SpriteMaterial({map:v6smokeTexture(),color:b.color,transparent:true,opacity:(b.opacity??.7)*.55,depthWrite:false}));m.userData.noPick=true;g.add(m);v6smokes.push({m,x,z,h,i,seed:Math.sin(i*123.45)})}const proxy=new THREE.Mesh(new THREE.BoxGeometry(x,h,z),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));proxy.position.y=h/2;proxy.userData.partIndex=0;g.add(proxy)}else if(['rounded','cylinder','sphere','tri','cone','hexprism','octprism','pentprism','starprism','trapezoid'].includes(b.type)){g=v6primitive(b)}else if(['planta_vaso','flor_touceira','arbusto_fofo','folha_pendente','arvore','folha'].includes(b.type)){g=v6plant(b)}else{g=v6oldMesh(b);g.rotation.y=b.yaw??(b.rotation||0)*Math.PI/2;for(const c of [...g.children])if(c.isLineSegments){g.remove(c);c.geometry.dispose();c.material.dispose()}}
      if(!['cube','rect','water','slab','step','ramp','rounded','cylinder','sphere','tri','cone','hexprism','octprism','pentprism','starprism','trapezoid'].includes(b.type)&&b.materialType!=='smoke')g.scale.set(b.sizeX||1,b.sizeY||1,b.sizeZ||1);
      g.traverse(m=>{if(!m.isMesh)return;let i=m.userData.partIndex??0;if(b.wholePaint&&!['cube','rect','water','slab','step','ramp','rounded','cylinder','sphere','tri','cone','hexprism','octprism','pentprism','starprism','trapezoid'].includes(b.type)&&!b.partColors?.[i]){for(let mat of Array.isArray(m.material)?m.material:[m.material]){mat.color.set(b.color);if(b.customDataUrl){mat.map=getThreeTexture(b.customDataUrl);mat.color.set('#fff')}}}if(b.partTextures?.[i]){for(let mat of Array.isArray(m.material)?m.material:[m.material]){mat.map=getThreeTexture(b.partTextures[i]);mat.color.set('#fff')}}if(m.geometry.type==='BoxGeometry'&&!Array.isArray(m.material)&&b.partFaces?.[i]){let old=m.material;m.material=FACE_NAMES.map(f=>{let cfg=b.partFaces[i][f];return cfg?makeMaterial(cfg.color,cfg.texture,cfg.materialType||b.materialType,{...b,...cfg}):old.clone()})}let mats=Array.isArray(m.material)?m.material:[m.material];/* UV paint deferred until V7 groups are ready. */});
      if(b.faceEffects){Object.entries(b.faceEffects).forEach(([f,c])=>{if(c.materialType!=='light')return;const light=new THREE.PointLight(c.color||b.color,c.lightIntensity??1.5,5,2);let x=b.sizeX||1,y=b.sizeY||1,z=b.sizeZ||1;let pts={top:[0,y+.02,0],bottom:[0,-.02,0],front:[0,y/2,z/2+.02],back:[0,y/2,-z/2-.02],left:[-x/2-.02,y/2,0],right:[x/2+.02,y/2,0]};light.position.set(...pts[f]);g.add(light)})}
      if(b.fillAnimation){g.scale.y=.01;v6fills.push({g,start:performance.now(),duration:900});delete b.fillAnimation}return g};
    function v6plant(b){let g=new THREE.Group(),i=0;const add=(geo,c,x,y,z,scale=null)=>{let m=new THREE.Mesh(geo,makeMaterial(b.partColors?.[i]||c,null,'solid'));m.userData.partIndex=i++;m.position.set(x,y,z);if(scale)m.scale.set(...scale);m.castShadow=true;g.add(m);return m};if(b.type==='folha'){add(new THREE.SphereGeometry(.35,16,12),b.color,0,.1,0,[1,.15,.55])}else{if(b.type!=='arbusto_fofo'&&b.type!=='arvore')add(new THREE.CylinderGeometry(.24,.18,.25,18),'#b57c52',0,.125,0);let h=b.type==='arvore'?1.2:.55;add(new THREE.CylinderGeometry(.045,.07,h,10),'#769758',0,h/2,0);for(let k=0;k<7;k++){let a=k*2.4;let m=add(new THREE.SphereGeometry(b.type==='arvore'?.42:.22,14,10),'#62b878',Math.cos(a)*.22,h*.65+k*.035,Math.sin(a)*.22,[1,.7,.65]);m.rotation.z=.4*Math.sin(a)}if(b.type==='flor_touceira')for(let k=0;k<6;k++){let a=k*Math.PI/3;add(new THREE.SphereGeometry(.12,12,10),b.color,Math.cos(a)*.13,h+.12,Math.sin(a)*.13)}}g.position.copy(v6center(b));g.userData.blockKey=b.key;return g}
    const v6oldRebuild=rebuildAll3DMeshes;rebuildAll3DMeshes=function(){v6stopTest();v6smokes=[];v6fills=[];for(const g of meshesGroup.children)g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material]) {if(m.userData?.v6paint)m.userData.v6paint.tex.dispose();m.dispose()}});v6oldRebuild();scene.updateMatrixWorld(true);for(const g of meshesGroup.children){let b=worldBlocks.get(g.userData.blockKey);if(b&&(selectedKeys.has(b.key)||selectedObjectKey===b.key||(b.wallId&&selectedObjectKey===b.wallId))){let helper=new THREE.BoxHelper(g,0xffd879);helper.userData.noPick=true; // keep coordinates local to root scene
          helper.geometry.applyMatrix4(g.matrixWorld.clone().invert());g.add(helper)}}};
    function v6applyPaint(b,texture=null){let col=selectedQuickColor,part=selectedPartIndex??0,f=selectedFace;if(selectedPaintTargetMode==='whole'){b.color=col;b.wholePaint=true;b.faceColors={};b.partColors={};b.faceTextures={};b.partTextures={};b.partFaces={};b.uvPaint={};if(texture)b.customDataUrl=texture;else b.customDataUrl=null}else if(selectedPaintTargetMode==='part'){(b.partColors??={})[part]=col;if(texture)(b.partTextures??={})[part]=texture}else if(['cube','rect','slab','step','water'].includes(b.type)){(b.faceColors??={})[f]=col;if(texture)(b.faceTextures??={})[f]=texture}else{((b.partFaces??={})[part]??={})[f]={color:col,texture};}}
    apply3DPaintToSelection=function(){let a=v6keys();if(!a.length)return showToast('Selecione peças');v6snapshot();a.forEach(k=>v6applyPaint(worldBlocks.get(k),selectedSurfaceTextureDataUrl));rebuildAll3DMeshes();showToast('Pintura aplicada')};
    const v6oldApplyTex=applyTextureToTarget;applyTextureToTarget=function(){if(!v6keys().length)return showToast('Selecione superfície');v6snapshot();compositeTextureCanvas();const url=texCanvas.toDataURL('image/png');v6keys().forEach(k=>v6applyPaint(worldBlocks.get(k),url));rebuildAll3DMeshes();showToast('Textura aplicada')};
    function v6brushHit(h){if(!h?.hit?.uv)return;let b=worldBlocks.get(h.blockKey),mesh=h.hit.object,i=h.partIndex??0,mi=Array.isArray(mesh.material)?h.hit.face.materialIndex:0,key=i+':'+mi;let a=(b.uvPaint??={})[key]??=[];let u=h.hit.uv.x,v=h.hit.uv.y,r=v6n('v6brush',28);let last=a.at(-1);if(last&&last.c===selectedQuickColor&&Math.hypot(last.u-u,last.v-v)<.006)return;a.push({u,v,r,c:selectedQuickColor});b.uvPaint[key]=a;v6paintMaterial(mesh,b,i,mi)}
    const v6oldCfg=getCurrentEffectConfig;getCurrentEffectConfig=function(){return {...v6oldCfg(),directionAngle:v6n('v6dir'),surfaceName:v6$('surfacePresetName').value.trim()}};
    const v6oldCfgApply=applyEffectConfigToBlock;applyEffectConfigToBlock=function(b,c){if(selectedPaintTargetMode==='face'&&['cube','rect','slab','step'].includes(b.type)&&!['smoke','water','lava','oil','slime'].includes(c.materialType)){(b.faceEffects??={})[selectedFace]=v6clone(c);(b.faceColors??={})[selectedFace]=c.color;if(c.textureDataUrl)(b.faceTextures??={})[selectedFace]=c.textureDataUrl}else{v6oldCfgApply(b,c);b.directionAngle=c.directionAngle;b.surfaceName=c.surfaceName}return b};
    applyEffectToSelection=function(){let a=v6keys();if(!a.length)return showToast('Selecione peças');v6snapshot();a.forEach(k=>applyEffectConfigToBlock(worldBlocks.get(k),getCurrentEffectConfig()));rebuildAll3DMeshes();showToast('Efeito aplicado')};applyEffectToCurrentBlock=function(){if(!worldBlocks.has(selectedObjectKey))return showToast('Selecione peça');v6snapshot();applyEffectConfigToBlock(worldBlocks.get(selectedObjectKey),getCurrentEffectConfig());rebuildAll3DMeshes()};
    // Basin flood fill at 0.25 unit resolution; reject open boundaries.
    function v6flood(source,level,boxes,step=.25,limit=60){const occupied=(x,z)=>boxes.some(a=>a[1]<level-1e-4&&a[4]>=level-1e-4&&a[4]>source.y+.02&&x+step/2>a[0]+1e-5&&x-step/2<a[3]-1e-5&&z+step/2>a[2]+1e-5&&z-step/2<a[5]-1e-5);let ix=Math.floor(source.x/step),iz=Math.floor(source.z/step),q=[[ix,iz]],seen=new Set(),out=[];for(let i=0;i<q.length;i++){let [x,z]=q[i],k=x+','+z;if(seen.has(k))continue;seen.add(k);if(Math.abs(x-ix)>limit||Math.abs(z-iz)>limit)return null;let xx=(x+.5)*step,zz=(z+.5)*step;if(occupied(xx,zz))continue;out.push([xx,zz]);if(out.length>3500)return null;q.push([x+1,z],[x-1,z],[x,z+1],[x,z-1])}return out}
    function v6fillLiquid(){if(!v6source)return showToast('Escolha um ponto no fundo da piscina');let h=Math.max(.05,Math.min(8,v6n('v6fill',.8))),s=v6source,boxes=[...worldBlocks.values()].filter(b=>!['water','smoke','lava','oil','slime'].includes(b.materialType)&&b.type!=='water').map(v6box),cells=v6flood(s,s.y+h,boxes);if(!cells?.length)return showToast('Recipiente aberto ou bloqueado: ajuste o nível ou feche as paredes');v6snapshot();let type=v6$('v6liquid').value,col=({water:'#69cbe5',lava:'#ff672c',oil:'#60502e',slime:'#76da93'})[type],gid=v6uid();groupDefs[gid]={id:gid,name:'Líquido '+type};const runs=[];let rows=new Map();for(let [x,z] of cells){if(boxes.some(a=>v6overlap(a,[x-.125,s.y,z-.125,x+.125,s.y+h,z+.125])))continue;if(!rows.has(z))rows.set(z,[]);rows.get(z).push(x)}for(let [z,xs] of rows){xs.sort((a,b)=>a-b);let a=xs[0],last=a;for(let i=1;i<=xs.length;i++){let x=xs[i];if(i===xs.length||x-last>.251){runs.push([(a+last)/2,z,last-a+.25]);a=x}last=x}}for(let [x,z,w] of runs){let b=v6add(x,s.y,z,'water',{sizeX:w,sizeY:h,sizeZ:.25,color:selectedQuickColor==='#f4effa'?col:selectedQuickColor,materialType:type,opacity:v6n('fxOpacitySlider',.7),liquid:true,rotation:0,groupId:gid,fillAnimation:true});selectedKeys.add(b.key)}rebuildAll3DMeshes();updateSelectionCountUI();showToast('Preenchimento: '+cells.length+' células')};fillSelectionWithLiquid=v6fillLiquid;
    // Preview physics only: gravity, AABB support and belts. Restores editor on stop.
    function v6markDynamic(){for(let k of v6keys())worldBlocks.get(k).dynamic=v6$('v6dynamic').checked}
    function v6startTest(){v6stopTest();v6test={bodies:[]};for(const g of meshesGroup.children){let b=worldBlocks.get(g.userData.blockKey);if(b?.dynamic)v6test.bodies.push({g,start:g.position.clone(),vy:0,r:Math.max(.05,Math.min(b.sizeX||1,b.sizeZ||1)*.35),height:b.sizeY||1})}if(!v6test.bodies.length)showToast('Use Colocar esfera de teste para testar a esteira');else showToast('Teste ativo')}
    function v6drop(e){let hit=v6hit(e),p=hit?.hit.point||v6ground(e);if(!p)return;if(!v6test)v6startTest();let g=new THREE.Mesh(new THREE.SphereGeometry(.18,20,16),new THREE.MeshStandardMaterial({color:0xffd879}));g.position.set(p.x,p.y+.45,p.z);scene.add(g);v6test.bodies.push({g,start:null,vy:0,r:.18,height:.36})}
    function v6stopTest(){if(!v6test)return;for(let a of v6test.bodies){if(a.start)a.g.position.copy(a.start);else{scene.remove(a.g);a.g.geometry.dispose();a.g.material.dispose()}}v6test=null}
    function v6tick(dt){if(!v6test)return;let solids=[...worldBlocks.values()].filter(b=>!b.dynamic&&!['water','smoke','lava','oil','slime'].includes(b.materialType)).map(b=>({b,box:v6box(b)}));for(let a of v6test.bodies){let p=a.g.position,base=a.start?p.y:p.y-a.r,top=0,support=null;for(let {b,box:c} of solids){if(p.x>=c[0]&&p.x<=c[3]&&p.z>=c[2]&&p.z<=c[5]&&c[4]<=base+.1&&c[4]>=top){top=c[4];support=b}}a.vy-=9.8*dt;base+=a.vy*dt;if(base<=top){base=top;a.vy=0;let f=support?.faceEffects?.top||support;if(f?.materialType==='conveyor'){let angle=(f.directionAngle??({east:0,west:180,north:-90,south:90}[f.conveyorDirection]||0))*Math.PI/180,sp=f.conveyorSpeed??1;let nx=p.x+Math.cos(angle)*sp*dt,nz=p.z+Math.sin(angle)*sp*dt;if(!solids.some(({box:c})=>v6overlap([nx-a.r,base+.02,nz-a.r,nx+a.r,base+a.height,nz+a.r],c))){p.x=nx;p.z=nz}}}p.y=base+(a.start?0:a.r)}}
    animate=function(){requestAnimationFrame(animate);const now=performance.now(),t=now/1000,dt=Math.min(.05,(now-(v6last||now))/1000);v6last=now;for(let a of animatedMaterials){if(!a.mat.map)continue;let ang=(a.angle||0)*Math.PI/180;a.mat.map.offset.set(-Math.cos(ang)*t*a.speed*.35,-Math.sin(ang)*t*a.speed*.35)}for(let a of v6smokes){let u=(t*.23+a.i*.117)%1;a.m.position.set(Math.sin(a.i*2.4+t*.4)*a.x*.35,u*a.h,Math.cos(a.i*2.4+t*.3)*a.z*.35);let s=(.3+.8*u)*Math.min(a.x,a.z);a.m.scale.set(s,s,1)}for(let a of v6fills)a.g.scale.y=Math.min(1,.01+(now-a.start)/a.duration);v6tick(dt);renderer.render(scene,camera)};
    // Unified pointer gestures: one finger edits, two fingers navigate, explicit orbit.
    bindViewportEvents=function(canvas){let fingers=new Map(),gesture=null,dist=0;const end=()=>{gesture=null;v6stroke=null};canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size>1){gesture={mode:'pinch'};let a=[...fingers.values()];dist=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);clearPullPreview();return}let m=interactionMode,pt=v6ground(e);gesture={mode:m,x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,pt,moved:false,seen:new Set()};if(m==='guide'&&pt){v6clearGuide();v6guide=[pt.clone()]}if(m==='follow'&&pt)gesture.index=v6nearest(pt);if(['brush','batch','erase','build','pullwall','pathwall'].includes(m))v6snapshot();if(m==='brush')v6brushHit(v6hit(e));if(m==='batch')v6batch(e,gesture);});
      canvas.addEventListener('pointermove',e=>{if(!fingers.has(e.pointerId)){if(interactionMode==='build')hoverGhost.visible=false;return}fingers.set(e.pointerId,[e.clientX,e.clientY]);if(fingers.size>1){let a=[...fingers.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);zoomCamera((dist-d)*.025);dist=d;return}if(!gesture||gesture.mode==='pinch')return;let g=gesture,dx=e.clientX-g.lastX,dy=e.clientY-g.lastY;g.lastX=e.clientX;g.lastY=e.clientY;if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>5)g.moved=true;let p=v6ground(e);if(g.mode==='orbit'||(g.mode==='build'&&e.pointerType==='mouse'&&g.moved)){camSpherical.theta-=dx*.008;camSpherical.phi-=dy*.008;updateCameraPosition()}else if(g.mode==='brush')v6brushHit(v6hit(e));else if(g.mode==='batch')v6batch(e,g);else if(g.mode==='guide'&&p&&g.pt){if(v6$('v6shape').value==='free'){if(v6guide.at(-1).distanceTo(p)>.07)v6guide.push(p.clone())}else v6guide=v6makeGuide(g.pt,p);v6drawGuide()}else if(g.mode==='select'&&selectionSubmode==='area'&&g.pt&&p){clearPullPreview();let c=new THREE.Vector3().addVectors(g.pt,p).multiplyScalar(.5),m=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.03,Math.abs(g.pt.x-p.x)),.04,Math.max(.03,Math.abs(g.pt.z-p.z))),new THREE.MeshBasicMaterial({color:0x71f4ed,transparent:true,opacity:.35}));m.position.copy(c);pullLineGroup.add(m)}else if(g.mode==='pathwall'&&p){(g.path??=[g.pt||p]).push(p.clone())}});
      canvas.addEventListener('pointerup',e=>{fingers.delete(e.pointerId);if(!gesture||gesture.mode==='pinch'){if(!fingers.size)end();return}let g=gesture,h=v6hit(e),p=v6ground(e);if(g.mode==='direction'&&g.pt&&p){let angle=Math.atan2(p.z-g.pt.z,p.x-g.pt.x)*180/Math.PI;v6$('v6dir').value=Math.round(angle);showToast('Direção definida: '+Math.round(angle)+'°')}else if(g.mode==='guide'){if(g.pt&&p&&v6$('v6shape').value!=='free')v6guide=v6makeGuide(g.pt,p);v6drawGuide()}else if(g.mode==='follow'&&p&&g.index!=null){let j=v6nearest(p),lo=Math.min(j,g.index),hi=Math.max(j,g.index);v6wall(v6guide.slice(lo,hi+1))}else if(g.mode==='pullwall'&&p&&g.pt)v6wall([g.pt,p]);else if(g.mode==='pathwall'&&g.path?.length>1)v6wall(g.path);else if(g.mode==='select'&&selectionSubmode==='area'&&g.pt&&p){let x=Math.min(g.pt.x,p.x),z=Math.min(g.pt.z,p.z),X=Math.max(g.pt.x,p.x),Z=Math.max(g.pt.z,p.z);for(let b of worldBlocks.values()){let a=v6box(b);if(a[0]<=X&&a[3]>=x&&a[2]<=Z&&a[5]>=z)selectedKeys.add(b.key)}selectedObjectKey=[...selectedKeys].at(-1)||null;updateSelectionCountUI();rebuildAll3DMeshes()}else if(!g.moved){if(g.mode==='build')v6placeAtEvent(e);else if(g.mode==='select'&&h){let b=worldBlocks.get(h.blockKey);v6select(b,h);if(v6$('paintOnTapCheck').checked){v6snapshot();v6applyPaint(b,selectedSurfaceTextureDataUrl)}rebuildAll3DMeshes()}else if(g.mode==='erase'&&h){worldBlocks.delete(h.blockKey);selectedKeys.delete(h.blockKey);rebuildAll3DMeshes();updateSelectionCountUI()}else if(g.mode==='cut'&&h){let p=h.hit.point;['x','y','z'].forEach(a=>v6$('v6c'+a).value=p[a].toFixed(3));v6cutPreview()}else if(g.mode==='liquid'&&(h||p)){let q=h?.hit.point||p;v6source={x:q.x,y:q.y,z:q.z};showToast('Ponto de enchimento definido')}else if(g.mode==='testdrop')v6drop(e)}clearPullPreview();end()});canvas.addEventListener('pointercancel',e=>{fingers.delete(e.pointerId);clearPullPreview();end()});canvas.addEventListener('wheel',e=>{e.preventDefault();zoomCamera(e.deltaY*.005)},{passive:false})};
    function v6batch(e,g){let h=v6hit(e);if(!h||g.seen.has(h.blockKey))return;g.seen.add(h.blockKey);selectedPartIndex=h.partIndex;if(h.faceName)setSelectedFace(h.faceName);v6applyPaint(worldBlocks.get(h.blockKey),selectedSurfaceTextureDataUrl);rebuildAll3DMeshes()}
    const v6oldInitCatalog=initCatalogsUI;initCatalogsUI=function(){XODO_ITEMS.push({id:'arvore',name:'Árvore',icon:'🌳',desc:'Copa e tronco',color:'#62b878'},{id:'folha',name:'Folha',icon:'🍃',desc:'Folha individual',color:'#62b878'});v6oldInitCatalog();let grid=v6$('plantQuickGrid');if(grid)grid.innerHTML=XODO_ITEMS.filter(i=>['planta_vaso','flor_touceira','arbusto_fofo','folha_pendente','arvore','folha'].includes(i.id)).map(i=>`<button class="p-2 rounded-xl border border-[#57466b]" onclick="selectBuildPiece('${i.id}')">${i.icon} ${i.name}</button>`).join('');v6$('advancedShapeGrid').insertAdjacentHTML('beforeend','<button class="piece-btn p-2 rounded-xl border border-[#57466b]" data-piece="cone" onclick="selectBuildPiece(\'cone\')">Cone</button>')};

    // V7: placement and surface editor. Shared candidate for preview and commit.
    const v7boxTypes=['cube','rect','slab','step','water'];
    const v7round=n=>Math.round(n*1e6)/1e6;
    const v7height=(type,y)=>type==='slab'?y*.5:type==='step'?y*.25:y;
    const v7size=(type,y)=>type==='slab'?y*2:type==='step'?y*4:y;
    function v7dimensions(type=selectedPieceType){const [x,y,z]=v6dims(),rot=currentRotation%2;return [rot?z:x,v7height(type,y),rot?x:z]}
    function v7bounds(b){const a=v6box(b);a[4]=b.y+v7height(b.type,b.sizeY||1);return a}
    // Return lower corner, aligning the minimum corner rather than rounding the center.
    function v7anchor(value,origin,step){return v7round(origin+Math.floor((value-origin+1e-7)/step)*step)}
    function v7snapTangential(value,lo,hi,step,dim){if(dim>=hi-lo-1e-6)return v7round(lo);return v7anchor(Math.max(lo,Math.min(hi-1e-6,value)),lo,step)}
    function v7candidateFrom(point,hitBox,axis,sign,dims,grid,level){
      const min=[0,0,0];
      for(let i=0;i<3;i++){
        if(hitBox&&i===axis){min[i]=sign>0?hitBox[i+3]:hitBox[i]-dims[i];continue}
        const step=Math.max(grid,dims[i]);
        min[i]=hitBox?v7snapTangential(point[i],hitBox[i],hitBox[i+3],step,dims[i]):(i===1?level:v7anchor(point[i],0,step));
      }
      return {min:min.map(v7round),dims:[...dims],axis,sign};
    }
    function v7actualBounds(b){if(v7boxTypes.includes(b.type))return v7bounds(b);const g=meshesGroup.children.find(g=>g.userData.blockKey===b.key);if(g){const a=new THREE.Box3().setFromObject(g);if(!a.isEmpty())return [...a.min.toArray(),...a.max.toArray()]}return v7bounds(b)}
    function v7candidate(e,groundOnly=false){scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);const h=groundOnly?null:v6hit(e),d=v7dimensions(),grid=v6grid(),y=v6n('buildLevelSlider');if(h){const b=worldBlocks.get(h.blockKey),n=h.hit.face.normal.clone().transformDirection(h.hit.object.matrixWorld),ns=n.toArray();let a=0;for(let i=1;i<3;i++)if(Math.abs(ns[i])>Math.abs(ns[a]))a=i;const c=v7candidateFrom(h.hit.point.toArray(),v7actualBounds(b),a,ns[a]>=0?1:-1,d,grid,y);c.type=selectedPieceType;c.rotation=currentRotation;return c}const p=v6ground(e);if(!p)return null;const c=v7candidateFrom(p.toArray(),null,1,1,d,grid,y);c.type=selectedPieceType;c.rotation=currentRotation;return c}
    function v7cbox(c){return [...c.min,...c.min.map((x,i)=>v7round(x+c.dims[i]))]}
    function v7blocked(c){if(!c||c.min[1]<-1e-6)return true;const a=v7cbox(c);return [...worldBlocks.values()].some(b=>!['smoke','water','oil','lava','slime'].includes(b.materialType)&&v6overlap(a,v7actualBounds(b)))}
    let v7ghost=null,v7lastCandidate=null,v7buildGesture=null,v7buildMode='single';
    function v7clearGhost(){if(v7ghost)v7ghost.visible=false;v7lastCandidate=null;if(v6$('v7placement'))v6$('v7placement').textContent='Aponte no chão ou em uma face para ver a posição'}
    function v7showGhost(c){if(!c||!scene){v7clearGhost();return}if(!v7ghost){v7ghost=new THREE.Group();let box=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({transparent:true,opacity:.22,depthWrite:false}));let edges=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1,1,1)),new THREE.LineBasicMaterial({transparent:true,opacity:1}));let contact=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({transparent:true,opacity:.65,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));v7ghost.add(box,edges,contact);v7ghost.renderOrder=10;v7ghost.traverse(o=>{o.userData.noPick=true;o.renderOrder=10});scene.add(v7ghost)}let [box,edges,contact]=v7ghost.children,blocked=v7blocked(c),color=blocked?0xff596e:0x71f4ed;v7ghost.position.set(...c.min.map((x,i)=>x+c.dims[i]/2));box.scale.set(...c.dims);edges.scale.set(...c.dims);let s=[...c.dims];s[c.axis]=.014;contact.scale.set(...s);let off=[0,0,0];off[c.axis]=(-c.sign*c.dims[c.axis]/2)+c.sign*.012;contact.position.set(...off);[box,edges,contact].forEach(o=>o.material.color.setHex(color));v7ghost.visible=true;v7lastCandidate=c;v6$('v7placement').textContent=(blocked?'Ocupado · ':'Prévia · ')+c.dims.map(x=>+x.toFixed(3)).join(' × ')+' | X '+c.min[0].toFixed(2)+' Y '+c.min[1].toFixed(2)+' Z '+c.min[2].toFixed(2)}
    const v7animate=animate;animate=function(){if(v7ghost?.visible){const s=(Math.sin(performance.now()*.007)+1)/2;v7ghost.children[0].material.opacity=.14+.16*s;v7ghost.children[2].material.opacity=.38+.42*s}v7animate()};
    function v7commit(c){if(!c||v7blocked(c))return false;const r=c.rotation||0,swap=r%2===1;v6add(c.min[0]+c.dims[0]/2,c.min[1],c.min[2]+c.dims[2]/2,c.type,{sizeX:swap?c.dims[2]:c.dims[0],sizeY:v7size(c.type,c.dims[1]),sizeZ:swap?c.dims[0]:c.dims[2],rotation:r});return true}
    function v7dragCandidate(e,g){setPointerFromEvent(e);let a=g.start,axis=a.axis,n=[0,0,0];n[axis]=1;let plane=a.min[axis]+(a.sign<0?a.dims[axis]:0),pt=new THREE.Vector3();if(!raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(...n),-plane),pt))return null;let p=pt.toArray(),min=a.min.map((x,i)=>i===axis?x:v7anchor(p[i],x,Math.max(v6grid(),a.dims[i])));return {...a,min}}
    function v7area(a,b){let min=a.min.map((x,i)=>Math.min(x,b.min[i])),dims=a.dims.map((x,i)=>v7round(x+Math.abs(a.min[i]-b.min[i])));return {...a,min,dims,type:v7boxTypes.includes(a.type)?a.type:'rect'}}
    function v7stamp(c,g,rebuild=true){if(!c)return false;let key=c.min.join(',');if(g.seen.has(key))return false;g.seen.add(key);if(v7commit(c)){g.count++;if(rebuild)rebuildAll3DMeshes();return true}return false}
    function v7paintBetween(c,g){if(!c)return;const count=g.count,prev=g.last||g.start,steps=Math.max(1,...c.min.map((x,i)=>Math.round(Math.abs(x-prev.min[i])/Math.max(v6grid(),c.dims[i]))));for(let i=1;i<=Math.min(500,steps);i++){const min=c.min.map((x,j)=>v7round(prev.min[j]+Math.round((x-prev.min[j])/Math.max(v6grid(),c.dims[j])*i/steps)*Math.max(v6grid(),c.dims[j])));v7stamp({...c,min},g,false)}if(g.count!==count)rebuildAll3DMeshes();g.last=c}
    function v7setBuildMode(m){v7buildMode=m;for(let b of document.querySelectorAll('[data-buildmode]'))b.classList.toggle('tool-active',b.dataset.buildmode===m);setInteractionMode('build');v6$('v7buildHint').textContent=m==='area'?'Segure e arraste do primeiro ao último ponto; solte para criar uma peça contínua.':m==='brush'?'Segure e passe sobre o chão ou face para colocar peças em sequência.':'Aponte, confira a prévia e clique. No celular, mantenha o dedo e solte.'}
    const v7oldSelectPiece=selectBuildPiece;selectBuildPiece=function(id){v7oldSelectPiece(id);v7setBuildMode(['slab','step','rect'].includes(id)?'area':'single')};
    const v7mode=setInteractionMode;setInteractionMode=function(m){v7mode(m);if(m!=='build')v7clearGhost()};
    // Intercept construction only, keep all V6 modes. Two fingers cancel pending placement and orbit/zoom.
    const v7oldBind=bindViewportEvents;bindViewportEvents=function(canvas){v7oldBind(canvas);let points=new Map(),pinch=null;
      const swallow=e=>{e.stopImmediatePropagation();e.preventDefault()};
      function finish(){v7buildGesture=null;pinch=null;v7clearGhost()}
      canvas.addEventListener('pointerdown',e=>{if(interactionMode!=='build')return;swallow(e);canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,[e.clientX,e.clientY]);if(points.size>1){v7buildGesture=null;const a=[...points.values()];pinch=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);v7clearGhost();return}let c=v7candidate(e);if(!c)return;v7buildGesture={start:c,last:c,seen:new Set(),count:0,mode:v7buildMode,id:e.pointerId,x:e.clientX,y:e.clientY};v7showGhost(c);if(v7buildMode==='brush'){v6snapshot();v7stamp(c,v7buildGesture)}},true);
      canvas.addEventListener('pointermove',e=>{if(interactionMode!=='build')return;swallow(e);if(!points.has(e.pointerId)){if(!points.size)v7showGhost(v7candidate(e));return}points.set(e.pointerId,[e.clientX,e.clientY]);if(points.size>1){const a=[...points.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pinch!=null)zoomCamera((pinch-d)*.025);pinch=d;return}let g=v7buildGesture;if(!g||pinch!==null)return;if(g.mode==='single'){g.last=v7candidate(e);v7showGhost(g.last)}else{let c=v7dragCandidate(e,g);if(!c)return;if(g.mode==='area'){g.last=v7area(g.start,c);v7showGhost(g.last)}else{v7paintBetween(c,g);v7showGhost(c)}}},true);
      canvas.addEventListener('pointerup',e=>{if(interactionMode!=='build'&&!points.has(e.pointerId))return;swallow(e);points.delete(e.pointerId);let g=v7buildGesture;if(g&&pinch===null&&g.id===e.pointerId){if(g.mode==='brush'){v7paintBetween(v7dragCandidate(e,g),g);showToast(g.count+' peça(s) colocada(s)')}else{let c=g.last;if(c&&!v7blocked(c)){v6snapshot();v7commit(c);rebuildAll3DMeshes();showToast('Peça colocada na prévia')}else showToast('Posição ocupada ou inválida')}}if(!points.size)finish();if(e.pointerType==='mouse'&&interactionMode==='build')v7showGhost(v7candidate(e))},true);
      for(let event of ['pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{if(!points.has(e.pointerId))return;swallow(e);points.delete(e.pointerId);if(!points.size)finish()},true);
      canvas.addEventListener('pointerleave',()=>{if(!points.size)v7clearGhost()});window.addEventListener('blur',()=>{points.clear();finish()});
    };
    // Fix slab/degrau geometry to exactly match numerical dimensions (no hidden minimum).
    // Per-surface UV groups for curved primitives and extrusions; rectangular box UVs are unchanged.
    function v7prepareMesh(m){const g=m.geometry,t=g.type;if(t==='BoxGeometry'||t==='SphereGeometry')return;
      if(t==='CylinderGeometry'||t==='ConeGeometry'){
        let orig=Array.isArray(m.material)?m.material[0]:m.material;let groups=g.groups.map(a=>({...a}));m.material=Array.from({length:6},()=>orig.clone());for(let i=0;i<g.groups.length;i++){let a=groups[i];g.groups[i].materialIndex=a.materialIndex===0?4:(t==='ConeGeometry'?3:a.materialIndex===1?2:3)}return;
      }
      if(t!=='ExtrudeGeometry')return;
      g.computeBoundingBox();const lo=g.boundingBox.min.toArray(),hi=g.boundingBox.max.toArray(),pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;const old=Array.isArray(m.material)?m.material[0]:m.material;
      g.clearGroups();m.material=Array.from({length:6},()=>old.clone());let prior=-1,start=0;const norm=(v,a)=>(v-lo[a])/Math.max(hi[a]-lo[a],1e-8);
      for(let i=0;i<pos.count;i+=3){let v=[n.getX(i),n.getY(i),n.getZ(i)],a=0;for(let j=1;j<3;j++)if(Math.abs(v[j])>Math.abs(v[a]))a=j;let f=a*2+(v[a]<0?1:0);if(prior!==f){if(prior>=0)g.addGroup(start,i-start,prior);start=i;prior=f}for(let j=i;j<i+3;j++){let p=[pos.getX(j),pos.getY(j),pos.getZ(j)],u,w;if(a===0){u=norm(p[2],2);if(f===0)u=1-u;w=norm(p[1],1)}else if(a===1){u=norm(p[0],0);w=norm(p[2],2);if(f===2)w=1-w}else{u=norm(p[0],0);if(f===5)u=1-u;w=norm(p[1],1)}uv.setXY(j,u,w)}}if(prior>=0)g.addGroup(start,pos.count-start,prior);uv.needsUpdate=true;
    }
    const v7oldMesh=createBlockOrItemMesh;createBlockOrItemMesh=function(b){const g=v7oldMesh(b);g.traverse(m=>{if(!m.isMesh||m.userData.noPick||b.materialType==='smoke')return;v7prepareMesh(m);const part=m.userData.partIndex??0,mats=Array.isArray(m.material)?m.material:[m.material];mats.forEach((mat,i)=>{const t=b.v7surfaceTextures?.[part+':'+i];if(t){mat.map=getThreeTexture(t);mat.color.set('#fff');mat.needsUpdate=true}if(m.geometry.type!=='BoxGeometry'&&Array.isArray(m.material)&&b.partFaces?.[part]?.[FACE_NAMES[i]]){let f=b.partFaces[part][FACE_NAMES[i]];if(!t){mat.color.set(f.color||b.color);if(f.texture){mat.map=getThreeTexture(f.texture);mat.color.set('#fff')}mat.needsUpdate=true}}});});return g};
    // Match hit material group, including cylinders, ramps, cones and rounded blocks.
    const v7oldHit=v6hit;v6hit=function(e){let h=v7oldHit(e);if(h&&Array.isArray(h.hit.object.material))h.faceName=FACE_NAMES[h.hit.face.materialIndex]||null;return h};raycastSceneObjects=v6hit;
    let v7surface=null,v7surfaceKey='',v7drafts=new Map(),v7loadToken=0,v7editorLoading=false;
    function v7getMesh(){let b=worldBlocks.get(selectedObjectKey);if(!b)return null;let root=meshesGroup.children.find(g=>g.userData.blockKey===b.key);if(!root)return null;let found=null;root.traverse(m=>{if(m.isMesh&&!m.userData.noPick&&m.userData.partIndex===(selectedPartIndex??0))found=m});return found?{b,m:found}:null}
    function v7faceIndex(m){let f=FACE_INDEX[selectedFace]??2;const t=m.geometry.type;if(t==='CylinderGeometry')return f===2||f===3?f:4;if(t==='ConeGeometry')return f===3?3:4;return Array.isArray(m.material)?f:0}
    function v7sphereBasis(face){return ({front:[[1,0,0],[0,1,0],[0,0,1]],back:[[-1,0,0],[0,1,0],[0,0,-1]],right:[[0,0,-1],[0,1,0],[1,0,0]],left:[[0,0,1],[0,1,0],[-1,0,0]],top:[[1,0,0],[0,0,-1],[0,1,0]],bottom:[[1,0,0],[0,0,1],[0,-1,0]]})[face]||[[1,0,0],[0,1,0],[0,0,1]]}
    const v7dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
    function v7sphereToView(src,face){let cv=document.createElement('canvas');cv.width=cv.height=512;let c=cv.getContext('2d'),out=c.createImageData(512,512),[r,u,n]=v7sphereBasis(face);for(let y=0;y<512;y++)for(let x=0;x<512;x++){let a=(x+.5)/256-1,b=1-(y+.5)/256,q=1-a*a-b*b;if(q<0)continue;let z=Math.sqrt(q),p=r.map((k,i)=>k*a+u[i]*b+n[i]*z),phi=Math.atan2(p[2],-p[0]);if(phi<0)phi+=Math.PI*2;let sx=Math.min(511,Math.floor(phi/(2*Math.PI)*512)),sy=Math.min(511,Math.floor(Math.acos(Math.max(-1,Math.min(1,p[1])))/Math.PI*512)),j=(sy*512+sx)*4,i=(y*512+x)*4;out.data.set(src.data.subarray(j,j+4),i)}c.putImageData(out,0,0);return cv}
    function v7viewToSphere(view,base,face){let cv=document.createElement('canvas');cv.width=cv.height=512;let c=cv.getContext('2d'),out=c.createImageData(512,512);out.data.set(base.data);let [r,u,n]=v7sphereBasis(face);for(let y=0;y<512;y++)for(let x=0;x<512;x++){let th=(y+.5)/512*Math.PI,ph=(x+.5)/512*Math.PI*2,p=[-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th)];if(v7dot(p,n)<0)continue;let sx=Math.max(0,Math.min(511,Math.floor((v7dot(p,r)+1)*256))),sy=Math.max(0,Math.min(511,Math.floor((1-v7dot(p,u))*256))),j=(sy*512+sx)*4,i=(y*512+x)*4;if(view.data[j+3])out.data.set(view.data.subarray(j,j+4),i)}c.putImageData(out,0,0);return cv.toDataURL('image/png')}
    function v7spec(m){let g=m.geometry,t=g.type,idx=v7faceIndex(m);g.computeBoundingBox();let d=g.boundingBox.getSize(new THREE.Vector3()),s=m.getWorldScale(new THREE.Vector3());d.multiply(s);let f=FACE_NAMES[idx]||selectedFace,axis=FACE_INDEX[f]??4,w=axis<2?d.z:d.x,h=axis===2||axis===3?d.z:d.y;let shape='rect',points=null;
      if(t==='SphereGeometry'){shape='ellipse';let a=FACE_INDEX[selectedFace];w=a<2?d.z:d.x;h=a===2||a===3?d.z:d.y}
      else if(t==='CylinderGeometry'||t==='ConeGeometry'){if(idx===2||idx===3){shape='ellipse';w=d.x;h=d.z}else{shape='rect';w=Math.PI*(d.x+d.z)/2;h=d.y}}
      else if(t==='ExtrudeGeometry'){
        // Exact filled UV island; clipping built from mesh triangles on selected face.
        let uv=g.attributes.uv,ind=g.index,groups=g.groups.filter(a=>a.materialIndex===idx);points=[];for(let a of groups)for(let i=a.start;i<a.start+a.count;i+=3){let tri=[];for(let j=0;j<3;j++){let k=ind?ind.getX(i+j):i+j;tri.push([uv.getX(k)*512,(1-uv.getY(k))*512])}points.push(tri)}if(points.length)shape='mesh';else{let f=g.groups[0]?.materialIndex;if(f!=null&&f!==idx){setTimeout(()=>setSelectedFace(FACE_NAMES[f]),0)}}
      }
      return {idx,shape,points,ratio:Math.max(.18,Math.min(5,w/Math.max(h,.001))),w,h,t,face:selectedFace};
    }
    function v7maskPath(s){let p=new Path2D();if(!s||s.shape==='rect')p.rect(0,0,512,512);else if(s.shape==='ellipse')p.ellipse(256,256,255,255,0,0,Math.PI*2);else for(let t of s.points){let a=t[0],b=t[1],c=t[2];if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0)[b,c]=[c,b];p.moveTo(...a);p.lineTo(...b);p.lineTo(...c);p.closePath()}return p}
    const v7oldComposite=compositeTextureCanvas;compositeTextureCanvas=function(){v7oldComposite();if(v7surface?.shape!=='rect'&&v7surface){texCtx.save();texCtx.globalCompositeOperation='destination-in';texCtx.fillStyle='#fff';texCtx.fill(v7maskPath(v7surface));texCtx.restore()}if(v7shapePreview){texCtx.save();texCtx.clip(v7maskPath(v7surface));v7drawShape(texCtx,v7shapePreview.start,v7shapePreview.end);texCtx.restore()}};
    function v7updateShape(){let wrap=v6$('v7paintFrame'),s=v7surface;wrap.style.aspectRatio=String(s?.ratio||1);wrap.style.width=`min(100%, ${Math.round(58*(s?.ratio||1))}vh)`;let text=s?`${s.w.toFixed(2)} × ${s.h.toFixed(2)} unidades · ${s.t==='SphereGeometry'?'vista curva / hemisfério':s.shape==='ellipse'?'superfície circular':s.shape==='mesh'?'contorno da face':'superfície plana'}`:'Selecione uma superfície no 3D';v6$('v7paintInfo').textContent=text;compositeTextureCanvas()}
    function v7cacheDraft(){if(v7surfaceKey&&!v7editorLoading)v7drafts.set(v7surfaceKey,{snap:getEditorSnapshot(),base:v7surface?.sphereBase})}
    function v7loadEditor(force=false){if(activeTab!=='pintar')return;const found=v7getMesh();if(!found){v7cacheDraft();v7surface=null;v7surfaceKey='';v7updateShape();return}let {b,m}=found,s=v7spec(m),part=m.userData.partIndex??0,k=b.key+':'+part+':'+s.idx+(s.t==='SphereGeometry'?':'+s.face:'');if(!force&&k===v7surfaceKey){v7surface={...v7surface,...s};v7updateShape();return}v7cacheDraft();const token=++v7loadToken;v7surface=s;v7surfaceKey=k;v7editorLoading=true;let mat=Array.isArray(m.material)?m.material[s.idx]:m.material,base=mat?.color?.getHexString?.()||'f4effa';resetEditorCanvas('#'+base);v7updateShape();let draft=v7drafts.get(k);if(draft){v7surface.sphereBase=draft.base;restoreEditorFromSnapshot(draft.snap);v7editorLoading=false;return}let src=mat?.map?.image,cv=document.createElement('canvas');cv.width=cv.height=512;let ctx=cv.getContext('2d');const load=()=>{if(token!==v7loadToken)return;ctx.fillStyle='#'+base;ctx.fillRect(0,0,512,512);try{if(src?.width)ctx.drawImage(src,0,0,512,512)}catch{}if(s.t==='SphereGeometry'){v7surface.sphereBase=ctx.getImageData(0,0,512,512);paintCtx.drawImage(v7sphereToView(v7surface.sphereBase,s.face),0,0)}else if(src?.width)paintCtx.drawImage(cv,0,0);v7editorLoading=false;compositeTextureCanvas()};if(src&&!src.width&&src.addEventListener){src.addEventListener('load',load,{once:true});src.addEventListener('error',load,{once:true})}else load()}
    const v7oldLoadPreset=loadPresetScenario;loadPresetScenario=function(k){v7drafts.clear();v7surfaceKey='';v7surface=null;v7oldLoadPreset(k)};
    const v7oldSelect=v6select;v6select=function(b,h,toggle=true){v7oldSelect(b,h,toggle);if(h&&activeTab==='pintar'){v7loadEditor()}};
    const v7oldFace=setSelectedFace;setSelectedFace=function(f){v7oldFace(f);if(activeTab==='pintar')v7loadEditor()};
    const v7oldTab=switchTab;switchTab=function(t){if(activeTab==='pintar'&&t!=='pintar'){v7cacheDraft();if(document.body.classList.contains('v7paintFull')){document.body.classList.remove('v7paintFull');v6$('v7expand').textContent='Ampliar pintura';requestAnimationFrame(onResize)}}v7oldTab(t);if(t==='pintar'){setInteractionMode('select');selectionSubmode='normal';setPaintTargetMode('face');v7loadEditor()}};
    const v7oldApplyTexture=applyTextureToTarget;applyTextureToTarget=function(){if(v7editorLoading)return showToast('A superfície ainda está carregando');if(!v7surface||!worldBlocks.has(selectedObjectKey))return v7oldApplyTexture();let b=worldBlocks.get(selectedObjectKey),found=v7getMesh();if(!found)return;v6snapshot();compositeTextureCanvas();let url=texCanvas.toDataURL('image/png'),part=found.m.userData.partIndex??0,idx=v7surface.idx;if(selectedPaintTargetMode==='face'){if(v7surface.t==='SphereGeometry'&&v7surface.sphereBase){url=v7viewToSphere(texCtx.getImageData(0,0,512,512),v7surface.sphereBase,v7surface.face);let pic=new Image();pic.onload=()=>{if(v7surfaceKey===b.key+':'+part+':'+idx+':'+v7surface?.face){let cv=document.createElement('canvas');cv.width=cv.height=512;let ctx=cv.getContext('2d');ctx.drawImage(pic,0,0);v7surface.sphereBase=ctx.getImageData(0,0,512,512)}};pic.src=url}(b.v7surfaceTextures??={})[part+':'+idx]=url;if(b.uvPaint)delete b.uvPaint[part+':'+idx]}else{v6applyPaint(b,url);if(selectedPaintTargetMode==='whole')b.v7surfaceTextures={};else for(let k of Object.keys(b.v7surfaceTextures||{}))if(k.startsWith(part+':'))delete b.v7surfaceTextures[k]}v7cacheDraft();rebuildAll3DMeshes();showToast('Desenho aplicado à superfície selecionada')};
    const v7oldColorApply=v6applyPaint;v6applyPaint=function(b,tex){const part=selectedPartIndex??0;if(selectedPaintTargetMode==='whole')b.v7surfaceTextures={};else if(selectedPaintTargetMode==='part'){for(let k of Object.keys(b.v7surfaceTextures||{}))if(k.startsWith(part+':'))delete b.v7surfaceTextures[k]}else{let f=FACE_INDEX[selectedFace]??0;if(b.type==='cylinder')f=f===2||f===3?f:4;if(b.type==='cone')f=f===3?3:4;if(b.v7surfaceTextures)delete b.v7surfaceTextures[part+':'+f]}v7oldColorApply(b,tex)};
    // Paint gestures use one active pointer and a fresh path for every segment.
    let v7shapePreview=null,v7paintPointer=null,v7lastPaint=null,v7paintStart=null;
    function v7drawShape(ctx,a,b){ctx.save();ctx.lineWidth=+v6$('brushSizeSlider').value;ctx.strokeStyle=ctx.fillStyle=brushColor;ctx.lineCap='round';ctx.lineJoin='round';let x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),w=Math.abs(a.x-b.x),h=Math.abs(a.y-b.y);ctx.beginPath();if(drawTool==='line'){ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y)}else if(drawTool==='rect')ctx.rect(x,y,w,h);else if(drawTool==='ellipse')ctx.ellipse(x+w/2,y+h/2,Math.max(.01,w/2),Math.max(.01,h/2),0,0,Math.PI*2);else if(drawTool==='triangle'){ctx.moveTo(x+w/2,y);ctx.lineTo(x+w,y+h);ctx.lineTo(x,y+h);ctx.closePath()}if(drawTool!=='line'&&v6$('v7fillShape').checked)ctx.fill();else ctx.stroke();ctx.restore()}
    function v7inside(p){return p.x>=0&&p.x<=512&&p.y>=0&&p.y<=512&&texCtx.isPointInPath(v7maskPath(v7surface),p.x,p.y)}
    function v7stopPaint(commit=false){if(commit&&v7shapePreview){paintCtx.save();paintCtx.clip(v7maskPath(v7surface));v7drawShape(paintCtx,v7shapePreview.start,v7shapePreview.end);paintCtx.restore()}v7paintPointer=null;v7lastPaint=null;v7paintStart=null;v7shapePreview=null;isDrawing2D=false;tempLinePreview=null;compositeTextureCanvas()}
    function v7mark(p,last){let size=+v6$('brushSizeSlider').value;paintCtx.save();paintCtx.clip(v7maskPath(v7surface));paintCtx.lineCap='round';paintCtx.lineJoin='round';paintCtx.strokeStyle=paintCtx.fillStyle=brushColor;paintCtx.lineWidth=drawTool==='pencil'?1:size;if(drawTool==='eraser')paintCtx.globalCompositeOperation='destination-out';if(drawTool==='marker')paintCtx.globalAlpha=.27;
      if(drawTool==='spray'){let from=last||p,n=Math.max(1,Math.ceil(Math.hypot(p.x-from.x,p.y-from.y)/Math.max(2,size/4)));for(let j=0;j<=n;j++){let x=from.x+(p.x-from.x)*j/n,y=from.y+(p.y-from.y)*j/n;for(let i=0;i<Math.max(8,Math.round(size*1.3));i++){let a=Math.random()*2*Math.PI,r=Math.sqrt(Math.random())*size*.5;paintCtx.globalAlpha=.3+Math.random()*.65;paintCtx.fillRect(x+Math.cos(a)*r,y+Math.sin(a)*r,1.5,1.5)}}}else{paintCtx.beginPath();if(last){paintCtx.moveTo(last.x,last.y);paintCtx.lineTo(p.x,p.y);paintCtx.stroke()}else{paintCtx.arc(p.x,p.y,Math.max(.5,paintCtx.lineWidth/2),0,Math.PI*2);paintCtx.fill()}}paintCtx.restore();compositeTextureCanvas()}
    bind2DCanvasEvents=function(){const shapes=['line','rect','ellipse','triangle'],free=['brush','pencil','marker','spray','eraser'];
      texCanvas.addEventListener('pointerdown',e=>{if(v7editorLoading||v7paintPointer!==null||e.button!==0)return;e.preventDefault();let p=getCanvasCoords2D(e);if(!v7inside(p))return;v7paintPointer=e.pointerId;texCanvas.setPointerCapture(e.pointerId);v7lastPaint=p;v7paintStart=p;isDrawing2D=true;
        if(drawTool==='eyedropper'){let d=texCtx.getImageData(Math.min(511,Math.floor(p.x)),Math.min(511,Math.floor(p.y)),1,1).data;setBrushColor('#'+[...d].slice(0,3).map(x=>x.toString(16).padStart(2,'0')).join(''));v7stopPaint();return}
        if(drawTool==='fill'){pushPaintUndo();paintCtx.save();paintCtx.clip(v7maskPath(v7surface));paintCtx.fillStyle=brushColor;paintCtx.fillRect(0,0,512,512);paintCtx.restore();v7stopPaint();return}
        if(drawTool==='text'){let txt=v6$('v7text').value;if(txt){pushPaintUndo();paintCtx.save();paintCtx.clip(v7maskPath(v7surface));paintCtx.fillStyle=brushColor;paintCtx.font=Math.max(12,+v6$('brushSizeSlider').value)+'px sans-serif';paintCtx.fillText(txt,p.x,p.y);paintCtx.restore()}v7stopPaint();return}
        if(free.includes(drawTool)){pushPaintUndo();v7mark(p,null)}else if(shapes.includes(drawTool)){pushPaintUndo();v7shapePreview={start:p,end:p}}});
      texCanvas.addEventListener('pointermove',e=>{if(v7paintPointer!==e.pointerId)return;let p=getCanvasCoords2D(e);if((e.pointerType==='mouse'&&!(e.buttons&1))||!v7inside(p)){v7stopPaint(false);return}e.preventDefault();if(free.includes(drawTool)){v7mark(p,v7lastPaint);v7lastPaint=p}else if(shapes.includes(drawTool)){v7shapePreview.end=p;compositeTextureCanvas()}else if(drawTool==='moveLayer'){let layer=overlayLayers.find(l=>l.id===activeLayerId);if(layer){layer.x=Math.max(0,Math.min(512,Math.round(layer.x+p.x-v7lastPaint.x)));layer.y=Math.max(0,Math.min(512,Math.round(layer.y+p.y-v7lastPaint.y)));v7lastPaint=p;syncLayerControlsUI(layer);compositeTextureCanvas()}}});
      window.addEventListener('pointerup',e=>{if(v7paintPointer!==e.pointerId)return;let p=getCanvasCoords2D(e);if(v7shapePreview&&v7inside(p))v7shapePreview.end=p;v7stopPaint(v7inside(p))},true);
      for(let event of ['pointerleave','pointercancel','lostpointercapture'])texCanvas.addEventListener(event,e=>{if(v7paintPointer===e.pointerId)v7stopPaint(false)});
      window.addEventListener('blur',()=>{if(v7paintPointer!==null)v7stopPaint(false)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&v7paintPointer!==null)v7stopPaint(false)});
    };
    const v7oldTool=setDrawTool;setDrawTool=function(t){if(v7paintPointer!==null)v7stopPaint(false);v7oldTool(t);v6$('v7text').hidden=t!=='text'};
    const v7oldBrushColor=setBrushColor;setBrushColor=function(c){v7oldBrushColor(c);selectedQuickColor=c;if(v6$('v6color'))v6$('v6color').value=c};
    function v7expandPaint(){document.body.classList.toggle('v7paintFull');v6$('v7expand').textContent=document.body.classList.contains('v7paintFull')?'Voltar ao cenário':'Ampliar pintura';requestAnimationFrame(()=>{if(!document.body.classList.contains('v7paintFull'))onResize()})}
    function v7downloadScene(){exportScenarioJSON()}
    function v7init(){v7setBuildMode('single');v6$('v7placement').textContent='Aponte no chão ou em uma face para ver a posição';let note=v6$('v7paintInfo');note.textContent='Selecione uma face para pintar';if(!window.THREE)return;}

    window.onload = function () {
      try{
      init3D();
      init2DEditor();
      initCatalogsUI();
      loadPresetScenario('quarto_ovo');
      renderSavedLibraries(); renderSurfacePresets(); v6refreshGroups(); v6initNav(); v7init();
      }catch(e){console.error(e);document.getElementById("v7placement").textContent="Falha ao iniciar o editor 3D: "+e.message;showToast("Não foi possível iniciar o 3D. Verifique WebGL e internet.")}
    };
  