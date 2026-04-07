/**
 * AURA AUDIO - 3D EXPERIENCE
 * Three.js implementation for immersive 3D elements
 */

// Global variables
let scene, camera, renderer;
let headphoneModel, particles;
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

// ==========================================
// UTILITY FUNCTIONS
// ==========================================

/**
 * Creates a procedural headphone geometry using basic shapes
 * This creates a stylized low-poly headphone without external models
 */
function createProceduralHeadphone(color = 0xd4af37, scale = 1) {
    const group = new THREE.Group();

    // Materials
    const goldMaterial = new THREE.MeshStandardMaterial({
        color: color,
        metalness: 0.9,
        roughness: 0.1,
        envMapIntensity: 1
    });

    const blackMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a,
        metalness: 0.3,
        roughness: 0.7
    });

    const cushionMaterial = new THREE.MeshStandardMaterial({
        color: 0x0a0a0a,
        metalness: 0.1,
        roughness: 0.9
    });

    // Headband (Torus)
    const headbandGeometry = new THREE.TorusGeometry(2 * scale, 0.15 * scale, 16, 100, Math.PI);
    const headband = new THREE.Mesh(headbandGeometry, blackMaterial);
    headband.rotation.z = Math.PI;
    headband.position.y = 0.5 * scale;
    group.add(headband);

    // Headband padding
    const paddingGeometry = new THREE.TorusGeometry(2 * scale, 0.2 * scale, 16, 100, Math.PI * 0.6);
    const padding = new THREE.Mesh(paddingGeometry, cushionMaterial);
    padding.rotation.z = Math.PI;
    padding.position.y = 0.5 * scale;
    group.add(padding);

    // Left Ear Cup
    const cupGeometry = new THREE.CylinderGeometry(0.8 * scale, 0.8 * scale, 0.4 * scale, 32);
    const leftCup = new THREE.Mesh(cupGeometry, goldMaterial);
    leftCup.rotation.z = Math.PI / 2;
    leftCup.position.set(-1.8 * scale, -0.5 * scale, 0);
    group.add(leftCup);

    // Left Cushion
    const cushionGeo = new THREE.TorusGeometry(0.8 * scale, 0.15 * scale, 16, 32);
    const leftCushion = new THREE.Mesh(cushionGeo, cushionMaterial);
    leftCushion.rotation.y = Math.PI / 2;
    leftCushion.position.set(-2 * scale, -0.5 * scale, 0);
    group.add(leftCushion);

    // Right Ear Cup
    const rightCup = new THREE.Mesh(cupGeometry, goldMaterial);
    rightCup.rotation.z = Math.PI / 2;
    rightCup.position.set(1.8 * scale, -0.5 * scale, 0);
    group.add(rightCup);

    // Right Cushion
    const rightCushion = new THREE.Mesh(cushionGeo, cushionMaterial);
    rightCushion.rotation.y = Math.PI / 2;
    rightCushion.position.set(2 * scale, -0.5 * scale, 0);
    group.add(rightCushion);

    // Connectors
    const connectorGeo = new THREE.BoxGeometry(0.2 * scale, 0.8 * scale, 0.2 * scale);
    const leftConnector = new THREE.Mesh(connectorGeo, goldMaterial);
    leftConnector.position.set(-1.8 * scale, 0.2 * scale, 0);
    group.add(leftConnector);

    const rightConnector = new THREE.Mesh(connectorGeo, goldMaterial);
    rightConnector.position.set(1.8 * scale, 0.2 * scale, 0);
    group.add(rightConnector);

    // Add subtle glow
    const glowGeometry = new THREE.SphereGeometry(2.5 * scale, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.05,
        side: THREE.BackSide
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    group.add(glow);

    return group;
}

/**
 * Creates floating particles background
 */
function createParticles(count = 100, color = 0xd4af37) {
    const geometry = new THREE.BufferGeometry();
    const positions = [];
    const velocities = [];

    for (let i = 0; i < count; i++) {
        positions.push(
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 20,
            (Math.random() - 0.5) * 10
        );
        velocities.push(
            (Math.random() - 0.5) * 0.01,
            (Math.random() - 0.5) * 0.01,
            (Math.random() - 0.5) * 0.01
        );
    }

    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
        color: color,
        size: 0.05,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending
    });

    const particles = new THREE.Points(geometry, material);
    particles.userData = { velocities: velocities };
    return particles;
}

// ==========================================
// PAGE-SPECIFIC 3D INITIALIZATIONS
// ==========================================

/**
 * Initialize Hero 3D Scene (Home Page)
 */
function initHero3D() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    // Scene setup
    scene = new THREE.Scene();
    // scene.background = new THREE.Color(0x0a0a0a);

    // Camera
    camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.z = 8;

    // Renderer
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    const goldLight = new THREE.PointLight(0xd4af37, 0.8, 10);
    goldLight.position.set(-3, 2, 3);
    scene.add(goldLight);

    const blueLight = new THREE.PointLight(0x00d4ff, 0.5, 10);
    blueLight.position.set(3, -2, 3);
    scene.add(blueLight);

    // Create Headphone
    headphoneModel = createProceduralHeadphone(0xd4af37, 1.2);
    scene.add(headphoneModel);

    // Add particles
    particles = createParticles(150, 0xd4af37);
    scene.add(particles);

    // Mouse interaction
    document.addEventListener('mousemove', onDocumentMouseMove, false);

    // Touch interaction for mobile
    document.addEventListener('touchmove', onDocumentTouchMove, false);

    // Handle resize
    window.addEventListener('resize', () => onWindowResize(container), false);

    // Start animation
    animate();
}

/**
 * Initialize About Page 3D Elements
 */
function initAbout3D() {
    const container = document.getElementById('aboutCanvas');
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Create floating geometric shapes
    const geometries = [
        new THREE.IcosahedronGeometry(1, 0),
        new THREE.OctahedronGeometry(1, 0),
        new THREE.TetrahedronGeometry(1, 0)
    ];

    const material = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        metalness: 0.8,
        roughness: 0.2,
        wireframe: true
    });

    const shapes = [];
    for (let i = 0; i < 5; i++) {
        const mesh = new THREE.Mesh(geometries[i % 3], material);
        mesh.position.set(
            (Math.random() - 0.5) * 10,
            (Math.random() - 0.5) * 6,
            (Math.random() - 0.5) * 4
        );
        mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
        mesh.userData = {
            rotSpeed: {
                x: (Math.random() - 0.5) * 0.01,
                y: (Math.random() - 0.5) * 0.01
            },
            floatSpeed: Math.random() * 0.002 + 0.001,
            floatOffset: Math.random() * Math.PI * 2
        };
        scene.add(mesh);
        shapes.push(mesh);
    }

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xd4af37, 1, 20);
    pointLight.position.set(0, 0, 5);
    scene.add(pointLight);

    // Animation
    function animate() {
        requestAnimationFrame(animate);
        const time = Date.now() * 0.001;

        shapes.forEach(shape => {
            shape.rotation.x += shape.userData.rotSpeed.x;
            shape.rotation.y += shape.userData.rotSpeed.y;
            shape.position.y += Math.sin(time + shape.userData.floatOffset) * 0.002;
        });

        renderer.render(scene, camera);
    }

    animate();

    // Handle resize
    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

/**
 * Initialize Products Page 3D
 */
function initProducts3D() {
    // Initialize 3D for each product card
    const productIds = ['product1-3d', 'product2-3d', 'product3-3d'];
    const colors = [0xd4af37, 0xc0c0c0, 0x00d4ff]; // Gold, Silver, Neon

    productIds.forEach((id, index) => {
        const container = document.getElementById(id);
        if (!container) return;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
        camera.position.z = 6;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        container.appendChild(renderer.domElement);

        // Create headphone with different colors
        const headphone = createProceduralHeadphone(colors[index], 0.8);
        scene.add(headphone);

        // Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(2, 2, 5);
        scene.add(directionalLight);

        // Add particles
        const particles = createParticles(50, colors[index]);
        scene.add(particles);

        // Mouse interaction for this card
        let mouseX = 0, mouseY = 0;
        container.addEventListener('mousemove', (e) => {
            const rect = container.getBoundingClientRect();
            mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        });

        // Animation
        function animate() {
            requestAnimationFrame(animate);

            // Smooth rotation based on mouse
            headphone.rotation.y += (mouseX * 0.5 - headphone.rotation.y) * 0.05;
            headphone.rotation.x += (mouseY * 0.3 - headphone.rotation.x) * 0.05;

            // Continuous slow rotation
            headphone.rotation.y += 0.002;

            // Floating animation
            headphone.position.y = Math.sin(Date.now() * 0.001) * 0.1;

            // Animate particles
            const positions = particles.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 1] += Math.sin(Date.now() * 0.001 + i) * 0.002;
            }
            particles.geometry.attributes.position.needsUpdate = true;

            renderer.render(scene, camera);
        }

        animate();

        // Handle resize
        window.addEventListener('resize', () => {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        });
    });
}

/**
 * Initialize Contact Page 3D
 */
function initContact3D() {
    const container = document.getElementById('contact-3d');
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    // Create a glowing orb with rings
    const group = new THREE.Group();

    // Core sphere
    const coreGeometry = new THREE.SphereGeometry(1, 32, 32);
    const coreMaterial = new THREE.MeshStandardMaterial({
        color: 0xd4af37,
        emissive: 0xd4af37,
        emissiveIntensity: 0.5,
        metalness: 0.9,
        roughness: 0.1
    });
    const core = new THREE.Mesh(coreGeometry, coreMaterial);
    group.add(core);

    // Orbiting rings
    const ringGeometry = new THREE.TorusGeometry(1.8, 0.02, 16, 100);
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: 0x00d4ff,
        transparent: true,
        opacity: 0.6
    });

    for (let i = 0; i < 3; i++) {
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2 + (i * Math.PI / 3);
        ring.rotation.y = i * Math.PI / 4;
        ring.userData = { speed: 0.005 + i * 0.002 };
        group.add(ring);
    }

    scene.add(group);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0xd4af37, 1, 20);
    pointLight.position.set(2, 2, 5);
    scene.add(pointLight);

    // Animation
    function animate() {
        requestAnimationFrame(animate);

        // Rotate entire group slowly
        group.rotation.y += 0.002;

        // Animate rings
        group.children.forEach((child, index) => {
            if (index > 0) { // Skip core
                child.rotation.x += child.userData.speed;
                child.rotation.z += child.userData.speed * 0.5;
            }
        });

        // Pulse core
        const scale = 1 + Math.sin(Date.now() * 0.002) * 0.05;
        core.scale.set(scale, scale, scale);

        renderer.render(scene, camera);
    }

    animate();

    // Handle resize
    window.addEventListener('resize', () => {
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
    });
}

// ==========================================
// EVENT HANDLERS
// ==========================================

function onDocumentMouseMove(event) {
    mouseX = (event.clientX - windowHalfX) * 0.001;
    mouseY = (event.clientY - windowHalfY) * 0.001;
}

function onDocumentTouchMove(event) {
    if (event.touches.length === 1) {
        event.preventDefault();
        mouseX = (event.touches[0].pageX - windowHalfX) * 0.001;
        mouseY = (event.touches[0].pageY - windowHalfY) * 0.001;
    }
}

function onWindowResize(container) {
    if (!camera || !renderer) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
}

// ==========================================
// MAIN ANIMATION LOOP
// ==========================================

function animate() {
    requestAnimationFrame(animate);

    targetX = mouseX * 0.5;
    targetY = mouseY * 0.5;

    if (headphoneModel) {
        // Smooth rotation interpolation
        headphoneModel.rotation.y += 0.05 * (targetX - headphoneModel.rotation.y);
        headphoneModel.rotation.x += 0.05 * (targetY - headphoneModel.rotation.x);

        // Continuous slow rotation
        headphoneModel.rotation.y += 0.002;

        // Floating animation
        headphoneModel.position.y = Math.sin(Date.now() * 0.001) * 0.1;
    }

    // Animate particles
    if (particles) {
        const positions = particles.geometry.attributes.position.array;
        const velocities = particles.userData.velocities;

        for (let i = 0; i < positions.length; i += 3) {
            positions[i] += velocities[i];
            positions[i + 1] += velocities[i + 1];
            positions[i + 2] += velocities[i + 2];

            // Boundary check
            if (Math.abs(positions[i]) > 10) velocities[i] *= -1;
            if (Math.abs(positions[i + 1]) > 10) velocities[i + 1] *= -1;
            if (Math.abs(positions[i + 2]) > 5) velocities[i + 2] *= -1;
        }
        particles.geometry.attributes.position.needsUpdate = true;
        particles.rotation.y += 0.0005;
    }

    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}