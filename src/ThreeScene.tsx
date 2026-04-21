import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { CARS_DATA } from './carsData';

// Lighten a hex color by mixing it with white
const lightenColor = (hex: string, amount: number): string => {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const lr = Math.round(r + (255 - r) * amount);
  const lg = Math.round(g + (255 - g) * amount);
  const lb = Math.round(b + (255 - b) * amount);
  return `#${lr.toString(16).padStart(2, '0')}${lg.toString(16).padStart(2, '0')}${lb.toString(16).padStart(2, '0')}`;
};

export default function ThreeScene({ activeIndex }: { activeIndex: number }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const masterGroupRef = useRef<THREE.Group | null>(null);
  const carProxiesRef = useRef<{ proxy: { opacity: number }, update: () => void }[]>([]);
  const prevIndexRef = useRef<number>(0);


  useEffect(() => {
    const mount = mountRef.current!;

    // ─── Renderer ──────────────────────────────────────────────────────────────
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0); // Fully transparent
    mount.appendChild(renderer.domElement);

    // ─── Scene ─────────────────────────────────────────────────────────────────
    const scene = new THREE.Scene();
    // No background — CSS gradient shows through

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;

    // ─── Camera ────────────────────────────────────────────────────────────────
    const camera = new THREE.PerspectiveCamera(
      60,
      mount.clientWidth / mount.clientHeight,
      0.1,
      300
    );
    // Move camera lower and further back for dramatic angle
    camera.position.set(0, 7, 13);
    camera.lookAt(0, 1.5, 0);


    // ─── Ambient fill ──────────────────────────────────────────────────────────
    scene.add(new THREE.AmbientLight(0xffffff, 0.5));

    // ─── Shadow Light (directly above, pointing straight down) ────────────────
    const shadowLight = new THREE.DirectionalLight(0xffffff, 1.5);
    shadowLight.position.set(0, 25, -5); // Directly above the pedestal center
    shadowLight.castShadow = true;

    shadowLight.shadow.mapSize.width = 2048;
    shadowLight.shadow.mapSize.height = 2048;
    shadowLight.shadow.camera.top = 12;
    shadowLight.shadow.camera.bottom = -12;
    shadowLight.shadow.camera.left = -12;
    shadowLight.shadow.camera.right = 12;
    shadowLight.shadow.camera.near = 1;
    shadowLight.shadow.camera.far = 50;
    shadowLight.shadow.bias = -0.0003;
    shadowLight.shadow.radius = 10;

    // Point straight down at the pedestal
    shadowLight.target.position.set(0, -1, -5);
    scene.add(shadowLight.target);
    scene.add(shadowLight);

    // ─── Instantiating the Carousel ────────────────────────────────────────────
    const loader = new GLTFLoader();

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(dracoLoader);

    // ─── Pedestal Configuration ────────────────────────────────────────────────
    const pedestalLength = 50; // Left-to-right size (X axis)
    const pedestalWidth = 8;  // Front-to-back size (Z axis). Also determines height for smooth rotation.
    const pedestalPositionY = -1; // Move entire assembly up (+ values) or down (- values)
    const pedestalPositionZ = -5; // Move entire assembly forwards (+ values) or backwards (- values)

    const stageWidth = pedestalLength;
    const stageHeight = pedestalWidth;
    const stageDepth = pedestalWidth; // Perfect square in Y/Z plane
    const stageGeo = new THREE.BoxGeometry(stageWidth, stageHeight, stageDepth);

    // Removing transparency from the pedestal so it remains a solid block
    const stageMat = new THREE.MeshStandardMaterial({
      color: 0xEFEFF1,
      roughness: 0.4,
      metalness: 0.7,
    });

    const masterGroup = new THREE.Group();
    // Center masterGroup so its top-front edge pivots smoothly from the exact origin, plus custom offsets
    masterGroup.position.set(
      0,
      -(stageHeight / 2) + pedestalPositionY,
      (stageDepth / 2) + pedestalPositionZ
    );
    scene.add(masterGroup);

    const stagePlane = new THREE.Mesh(stageGeo, stageMat);
    stagePlane.receiveShadow = true;
    stagePlane.castShadow = true;
    masterGroup.add(stagePlane);

    const carProxies: { proxy: { opacity: number }, update: () => void }[] = [];

    CARS_DATA.forEach((carData, index) => {
      const carGroup = new THREE.Group();

      const proxy = { opacity: index === 0 ? 1 : 0 };
      const updateOpacities = () => {
        carGroup.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            if (mesh.material) {
              const applyOpacity = (m: THREE.Material) => {
                if (m.userData.originalTransparent === undefined) {
                  m.userData.originalTransparent = m.transparent;
                }
                const nativeTransparent = m.userData.originalTransparent;

                m.opacity = proxy.opacity;
                const isFullyOpaque = proxy.opacity >= 0.99;

                if (isFullyOpaque) {
                  if (m.transparent !== nativeTransparent) {
                    m.transparent = nativeTransparent;
                    m.needsUpdate = true;
                  }
                } else {
                  if (!m.transparent) {
                    m.transparent = true;
                    m.needsUpdate = true;
                  }
                }
              };

              if (Array.isArray(mesh.material)) {
                mesh.material.forEach(applyOpacity);
              } else {
                applyOpacity(mesh.material as THREE.Material);
              }
            }
          }
        });
      };

      carProxies.push({ proxy, update: updateOpacities });
      masterGroup.add(carGroup);

      loader.load(
        carData.modelUrl,
        (gltf) => {
          const model = gltf.scene;
          model.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
              const mesh = child as THREE.Mesh;
              mesh.castShadow = true;
              mesh.receiveShadow = true;

              // Initial setup matching the proxy state
              if (mesh.material) {
                const applySetup = (m: THREE.Material) => {
                  m.opacity = index === 0 ? 1 : 0;
                  m.transparent = index !== 0;
                };

                if (Array.isArray(mesh.material)) {
                  mesh.material.forEach(applySetup);
                } else {
                  applySetup(mesh.material as THREE.Material);
                }
              }
            }
          });

          // 1. Correct the orientation first before taking bounds measurements
          model.rotation.y = index === 0 ? (-Math.PI / 2 + Math.PI) : -Math.PI / 2;
          model.updateMatrixWorld(true);

          // 2. Compute bounding box to find max dimension for scaling
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const maxDim = Math.max(size.x, size.y, size.z);

          // Using a consistent scale target for the vehicles to fit on the pedestal
          const desiredScale = 14;
          const scale = desiredScale / maxDim;
          model.scale.setScalar(scale);

          // 3. Update matrices so the scaled bounding box is perfectly accurate
          model.updateMatrixWorld(true);

          // 4. Compute final bounds for centering
          const finalBox = new THREE.Box3().setFromObject(model);
          const finalCenter = finalBox.getCenter(new THREE.Vector3());

          // 5. Shift model so X and Z are perfectly centered, and min Y sits directly on the pedestal
          model.position.x -= finalCenter.x;
          model.position.z -= finalCenter.z;
          model.position.y -= finalBox.min.y;


          carGroup.add(model);
        }
      );

      const topSurfaceDistance = stageHeight / 2;

      // Lock each car absolutely to one of the 4 faces:
      // Index 0: Top, Index 1: Back, Index 2: Bottom, Index 3: Front
      if (index === 0) {
        carGroup.position.set(0, topSurfaceDistance, 0);
        carGroup.rotation.x = 0;
      } else if (index === 1) {
        carGroup.position.set(0, 0, -topSurfaceDistance);
        carGroup.rotation.x = -Math.PI / 2;
      } else if (index === 2) {
        carGroup.position.set(0, -topSurfaceDistance, 0);
        carGroup.rotation.x = -Math.PI;
      } else if (index === 3) {
        carGroup.position.set(0, 0, topSurfaceDistance);
        carGroup.rotation.x = Math.PI / 2;
      }

      masterGroup.add(carGroup);
    });


    // ─── Save State for External Control ───────────────────────────────────────
    masterGroupRef.current = masterGroup;
    carProxiesRef.current = carProxies;

    // ─── Resize handler ────────────────────────────────────────────────────────
    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', onResize);

    // ─── Render loop ───────────────────────────────────────────────────────────
    let animId: number;

    const tick = () => {
      animId = requestAnimationFrame(tick);
      renderer.render(scene, camera);
    };
    tick();

    // ─── Cleanup ───────────────────────────────────────────────────────────────
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  // ─── Animate on activeIndex change ──────────────────────────────────────────
  useEffect(() => {
    const masterGroup = masterGroupRef.current;
    const carProxies = carProxiesRef.current;
    if (!masterGroup || carProxies.length === 0) return;

    const oldIndex = prevIndexRef.current;
    if (oldIndex === activeIndex) return;

    const targetRotationX = activeIndex * (Math.PI / 2);
    const tl = gsap.timeline();

    // Rotate master block dynamically
    tl.to(masterGroup.rotation, {
      x: targetRotationX,
      ease: 'power3.inOut',
      duration: 1.4
    }, 0);

    // Fade out old car smoothly
    tl.to(carProxies[oldIndex].proxy, {
      opacity: 0,
      ease: 'none',
      duration: 0.6,
      onUpdate: carProxies[oldIndex].update
    }, 0.7); // wait slightly for spin to accelerate before disappearing

    // Fade in new car smoothly 
    tl.to(carProxies[activeIndex].proxy, {
      opacity: 1,
      ease: 'none',
      duration: 0.4,
      onUpdate: carProxies[activeIndex].update
    }, 0.5); // fade in midway through the spin

    // Immediately snap any intermediate cars if jumping multiple indexes rapidly
    for (let i = 0; i < carProxies.length; i++) {
      if (i !== oldIndex && i !== activeIndex) {
        carProxies[i].proxy.opacity = 0;
        carProxies[i].update();
      }
    }

    prevIndexRef.current = activeIndex;

    // Animate background gradient to the new car's color
    const newColor = lightenColor(CARS_DATA[activeIndex].color, 0.75);
    gsap.to(mountRef.current!, {
      '--grad-top': newColor,
      duration: 1.0,
      ease: 'power2.inOut',
    });

  }, [activeIndex]);

  const initialGradColor = lightenColor(CARS_DATA[0].color, 0.75);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'auto',
        // @ts-ignore — CSS custom property
        '--grad-top': initialGradColor,
        background: 'linear-gradient(to bottom, var(--grad-top) 0%, #ffffff 50%)',
      } as React.CSSProperties}
    />
  );
}
