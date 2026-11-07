import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { X } from 'lucide-react';
import { loadLegoGeometries, buildLegoBust } from '../utils/legoModel';

export type AvatarMode = 'waving' | 'pointing-right' | 'pointing-left' | 'idle';

interface InteractiveAvatarProps {
  activeSection: string;
  heroScrollProgress?: number; // 0 (top of hero) to 1 (docked into section 2)
}

function makeSmileGeometry(type: string): THREE.TubeGeometry {
  let pts: THREE.Vector3[];
  if (type === 'kavach') {
    // Charismatic smirk: right side curls way up!
    pts = [
      new THREE.Vector3(-0.095, 0.008, 0),
      new THREE.Vector3(-0.045, -0.012, 0.005),
      new THREE.Vector3(0.010, -0.015, 0.008),
      new THREE.Vector3(0.055, 0.012, 0.006),
      new THREE.Vector3(0.095, 0.038, 0),
    ];
  } else if (type === 'campus' || type === 'connect') {
    // Big wide beaming smile!
    pts = [
      new THREE.Vector3(-0.110, 0.032, 0),
      new THREE.Vector3(-0.055, -0.026, 0.006),
      new THREE.Vector3(0, -0.036, 0.008),
      new THREE.Vector3(0.055, -0.026, 0.006),
      new THREE.Vector3(0.110, 0.032, 0),
    ];
  } else if (type === 'all-work') {
    // Gentle content smile
    pts = [
      new THREE.Vector3(-0.080, 0.014, 0),
      new THREE.Vector3(-0.040, -0.010, 0.005),
      new THREE.Vector3(0, -0.016, 0.007),
      new THREE.Vector3(0.040, -0.010, 0.005),
      new THREE.Vector3(0.080, 0.014, 0),
    ];
  } else {
    // Standard cheerful open smile
    pts = [
      new THREE.Vector3(-0.095, 0.022, 0),
      new THREE.Vector3(-0.048, -0.018, 0.006),
      new THREE.Vector3(0, -0.028, 0.008),
      new THREE.Vector3(0.048, -0.018, 0.006),
      new THREE.Vector3(0.095, 0.022, 0),
    ];
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, 16, 0.011, 8, false);
}

export const InteractiveAvatar: React.FC<InteractiveAvatarProps> = ({
  activeSection,
  heroScrollProgress = 0,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  // Speech bubble states
  const [showSpeech, setShowSpeech] = useState<boolean>(true);
  const [speechText, setSpeechText] = useState<string>("Oh hi! Want the tour?");

  // Three.js internal references
  const animFrameId = useRef<number | null>(null);
  const mouseTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const headGroupRef = useRef<THREE.Group | null>(null);

  // Eye Pupils and Double-Blinking System
  const pupilsRef = useRef<{ left: THREE.Mesh; right: THREE.Mesh } | null>(null);
  const nextBlinkTimeRef = useRef<number>(Date.now() + 2500);
  const blinkStartRef = useRef<number>(0);

  // Eyebrows and Smile Expressions
  const leftBrowRef = useRef<THREE.Group | null>(null);
  const rightBrowRef = useRef<THREE.Group | null>(null);
  const smileMeshRef = useRef<THREE.Mesh | null>(null);
  const lineMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  // Authentic Lego Rig references
  const rightShoulderRef = useRef<THREE.Group | null>(null);
  const rightWristRef = useRef<THREE.Group | null>(null);
  const leftShoulderRef = useRef<THREE.Group | null>(null);
  const leftWristRef = useRef<THREE.Group | null>(null);

  // Criss-Cross Section-to-Mode & Side routing:
  let mode: AvatarMode = 'waving';
  let isCircular = false;
  let isRightSide = true;
  let sectionSpeech = "Oh hi! Want the tour? 👋";

  switch (activeSection) {
    case 'about':
      mode = heroScrollProgress > 0.45 ? 'pointing-right' : 'waving';
      isRightSide = heroScrollProgress < 0.5;
      isCircular = false;
      sectionSpeech = "Oh hi! Want the tour? 👋";
      break;
    case 'intro':
      mode = 'pointing-right';
      isRightSide = false; // LEFT
      isCircular = false;
      sectionSpeech = "Here's what I focus on ⚡";
      break;
    case 'kavach':
      mode = 'pointing-left';
      isRightSide = true; // RIGHT (Points left at Kavach)
      isCircular = false;
      sectionSpeech = "Kavach 2.0: On-device privacy guardian 🛡️";
      break;
    case 'campus':
      mode = 'pointing-right';
      isRightSide = false; // LEFT (Points right at Campus Marketplace)
      isCircular = false;
      sectionSpeech = "Campus Marketplace: Student commerce 🛒";
      break;
    case 'learnopia':
      mode = 'pointing-left';
      isRightSide = true; // RIGHT (Points left at LearnOpia)
      isCircular = false;
      sectionSpeech = "LearnOpia: Distraction-free LMS 📱";
      break;
    case 'all-work':
      mode = 'idle';
      isRightSide = false; // LEFT (Circular badge)
      isCircular = true;
      sectionSpeech = "";
      break;
    case 'connect':
      mode = 'waving';
      isRightSide = true; // RIGHT
      isCircular = false;
      sectionSpeech = "Got a project? Let's talk! 🚀";
      break;
    default:
      mode = 'waving';
      isRightSide = true;
      isCircular = false;
      sectionSpeech = "Oh hi! Want the tour? 👋";
  }

  // Trigger expressive double-blink & morph smile whenever section changes
  useEffect(() => {
    blinkStartRef.current = Date.now();

    // Morph smile geometry dynamically to fit current section character
    if (smileMeshRef.current) {
      const oldGeo = smileMeshRef.current.geometry;
      smileMeshRef.current.geometry = makeSmileGeometry(activeSection);
      oldGeo.dispose();
    }

    if (sectionSpeech) {
      setSpeechText(sectionSpeech);
      setShowSpeech(true);
    } else {
      setShowSpeech(false);
    }
  }, [activeSection, sectionSpeech]);

  const handleAvatarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    blinkStartRef.current = Date.now();
    setShowSpeech(true);
  };

  // Global mouse position tracking for eye pupils & head rotation
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = -(e.clientY / window.innerHeight) * 2 + 1;
      mouseTargetRef.current = { x: normX, y: normY };
    };

    window.addEventListener('mousemove', handleGlobalMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
  }, []);

  // Three.js Scene Setup (Anchored Torso, Lifted Greeting Pose, Expression Morphing)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let currentWidth = container.clientWidth || 540;
    let currentHeight = container.clientHeight || 500;

    const scene = new THREE.Scene();

    // Camera setup with ZERO GAP anchoring:
    // targetY = 0.48. baseHalfHeight = 0.70.
    // Bottom of camera view: 0.48 - 0.70 = -0.22.
    // Top of camera view: 0.48 + 0.70 = +1.18.
    // Torso bottom is at -0.38 (and skirt extends to -1.60).
    // Because -0.38 < -0.22, the lower torso is sliced off by the bottom of the screen!
    // -> ABSOLUTELY ZERO GAP / ZERO FLOATING ON ANY MONITOR!
    const fov = 32;
    const camera = new THREE.PerspectiveCamera(fov, currentWidth / currentHeight, 0.1, 100);

    const updateCameraFrustum = (w: number, h: number) => {
      const aspect = w / h;
      camera.aspect = aspect;

      const baseHalfHeight = 0.70;
      const targetY = 0.48;
      const cameraDist = baseHalfHeight / Math.tan((fov * Math.PI) / 360);
      camera.position.set(0, targetY, cameraDist);
      camera.lookAt(0, targetY, 0);
      camera.updateProjectionMatrix();
    };

    updateCameraFrustum(currentWidth, currentHeight);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(currentWidth, currentHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Lighting for glossy Lego highlights
    const ambientLight = new THREE.AmbientLight(0xffffff, 2.2);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(3, 4, 3.5);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xb4d8ff, 1.4);
    fillLight.position.set(-3.5, 2, 2.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 2.0);
    rimLight.position.set(0, 3, -3);
    scene.add(rimLight);

    // High-contrast Materials
    const blackMat = new THREE.MeshStandardMaterial({
      color: 0x111113, // Authentic gloss black plastic
      roughness: 0.22,
      metalness: 0.10,
    });

    const whiteMat = new THREE.MeshStandardMaterial({
      color: 0xfcfcfc, // Gloss white plastic (head, chest V, glints)
      roughness: 0.18,
      metalness: 0.08,
    });

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    let isDisposed = false;

    // Load authentic Lego Torso, Arms & Hands from OBJ
    loadLegoGeometries()
      .then((geos) => {
        if (isDisposed) return;

        const bustRig = buildLegoBust(geos, blackMat);
        rootGroup.add(bustRig.bustRoot);

        rightShoulderRef.current = bustRig.rightShoulder;
        rightWristRef.current = bustRig.rightWrist;
        leftShoulderRef.current = bustRig.leftShoulder;
        leftWristRef.current = bustRig.leftWrist;

        // White "V" Chevron Graphic on Chest (matches reference image!)
        const vCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.09, 0.27, 0.252),
          new THREE.Vector3(0, 0.16, 0.252),
          new THREE.Vector3(0.09, 0.27, 0.252),
        ]);
        const vGeo = new THREE.TubeGeometry(vCurve, 14, 0.014, 8, false);
        const vMesh = new THREE.Mesh(vGeo, whiteMat);
        bustRig.bustRoot.add(vMesh);

        // =========================================================================
        // DISTINCT VISIBLE NECK & HEAD (Head strictly level, NEVER tilted!)
        // =========================================================================
        const neckGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.12, 24);
        const neckMesh = new THREE.Mesh(neckGeo, blackMat);
        neckMesh.position.set(0, 0.46, 0);
        bustRig.bustRoot.add(neckMesh);

        const headGroup = new THREE.Group();
        headGroup.position.set(0, 0.52, 0);
        bustRig.bustRoot.add(headGroup);
        headGroupRef.current = headGroup;

        // Lego Head Cylinder
        const headGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.34, 32);
        const headMesh = new THREE.Mesh(headGeo, whiteMat);
        headMesh.position.set(0, 0.17, 0);
        headGroup.add(headMesh);

        // Top Head Stud
        const topStudGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.065, 24);
        const topStud = new THREE.Mesh(topStudGeo, whiteMat);
        topStud.position.set(0, 0.37, 0);
        headGroup.add(topStud);

        // =========================================================================
        // DYNAMIC 3D FACE (Pupils Track Mouse + Natural Blinking + Changing Expressions)
        // =========================================================================
        const faceZ = 0.244;
        const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050505 });
        const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        const lineMat = new THREE.MeshBasicMaterial({ color: 0x080808 });
        lineMatRef.current = lineMat;

        const makeEye = (isLeft: boolean) => {
          const eyeContainer = new THREE.Group();
          const baseX = isLeft ? -0.095 : 0.095;
          eyeContainer.position.set(baseX, 0.19, faceZ);

          const pupilGeo = new THREE.SphereGeometry(0.036, 16, 16);
          pupilGeo.scale(1.0, 1.35, 0.25);
          const pupil = new THREE.Mesh(pupilGeo, pupilMat);

          const glintGeo = new THREE.SphereGeometry(0.010, 8, 8);
          const glint = new THREE.Mesh(glintGeo, glintMat);
          glint.position.set(0.010, 0.011, 0.01);
          pupil.add(glint);

          eyeContainer.add(pupil);
          headGroup.add(eyeContainer);
          return pupil;
        };

        const leftPupil = makeEye(true);
        const rightPupil = makeEye(false);
        pupilsRef.current = { left: leftPupil, right: rightPupil };

        // Eyebrow Containers (Can be dynamically adjusted per section expression)
        const makeBrowContainer = (isLeft: boolean) => {
          const browGroup = new THREE.Group();
          browGroup.position.set(isLeft ? -0.095 : 0.095, 0.275, faceZ);

          const browCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(isLeft ? -0.042 : 0.042, -0.006, 0),
            new THREE.Vector3(0, 0.010, 0),
            new THREE.Vector3(isLeft ? 0.042 : -0.042, -0.005, 0),
          ]);
          const browGeo = new THREE.TubeGeometry(browCurve, 12, 0.010, 8, false);
          const brow = new THREE.Mesh(browGeo, lineMat);
          browGroup.add(brow);
          headGroup.add(browGroup);
          return browGroup;
        };

        leftBrowRef.current = makeBrowContainer(true);
        rightBrowRef.current = makeBrowContainer(false);

        // Smile Mesh with Dynamic Expression Tube
        const smileGeo = makeSmileGeometry(activeSection);
        const smileMesh = new THREE.Mesh(smileGeo, lineMat);
        smileMesh.position.set(0, 0.085, faceZ);
        headGroup.add(smileMesh);
        smileMeshRef.current = smileMesh;

        // =========================================================================
        // RICH, CURVY 3D HAIRSTYLE
        // =========================================================================
        const hairGroup = new THREE.Group();
        hairGroup.position.set(0, 0.23, 0);
        headGroup.add(hairGroup);

        const hairCapGeo = new THREE.SphereGeometry(0.27, 24, 24, 0, Math.PI * 2, 0, Math.PI * 0.55);
        const hairCap = new THREE.Mesh(hairCapGeo, blackMat);
        hairCap.position.set(0, 0.11, 0);
        hairGroup.add(hairCap);

        const createHairLock = (pts: [number, number, number][], rad: number = 0.042) => {
          const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], p[2])));
          const geo = new THREE.TubeGeometry(curve, 16, rad, 8, false);
          return new THREE.Mesh(geo, blackMat);
        };

        hairGroup.add(createHairLock([
          [-0.20, 0.18, 0.14],
          [-0.10, 0.15, 0.24],
          [0.05, 0.12, 0.26],
          [0.22, 0.07, 0.21],
        ], 0.045));

        hairGroup.add(createHairLock([
          [-0.23, 0.14, 0.11],
          [-0.14, 0.12, 0.22],
          [-0.03, 0.06, 0.25],
          [0.10, 0.03, 0.23],
        ], 0.040));

        hairGroup.add(createHairLock([
          [0.02, 0.16, 0.22],
          [0.14, 0.12, 0.25],
          [0.24, 0.05, 0.18],
        ], 0.038));

        hairGroup.add(createHairLock([
          [-0.12, 0.24, -0.06],
          [-0.02, 0.30, 0.04],
          [0.12, 0.28, 0.12],
          [0.20, 0.22, 0.15],
        ], 0.048));

        hairGroup.add(createHairLock([
          [-0.18, 0.21, -0.04],
          [-0.08, 0.28, 0.05],
          [0.06, 0.26, 0.14],
        ], 0.044));

        hairGroup.add(createHairLock([
          [0.05, 0.28, -0.04],
          [0.15, 0.26, 0.06],
          [0.22, 0.19, 0.12],
        ], 0.042));

        hairGroup.add(createHairLock([
          [-0.24, 0.16, 0.05],
          [-0.28, 0.05, 0.08],
          [-0.24, -0.06, 0.08],
          [-0.19, -0.12, 0.04],
        ], 0.042));

        hairGroup.add(createHairLock([
          [0.24, 0.16, 0.05],
          [0.28, 0.05, 0.08],
          [0.24, -0.06, 0.08],
          [0.19, -0.12, 0.04],
        ], 0.042));

        hairGroup.add(createHairLock([
          [0, 0.19, -0.20],
          [0, 0.05, -0.25],
          [0, -0.07, -0.22],
        ], 0.052));

        hairGroup.add(createHairLock([
          [-0.14, 0.15, -0.18],
          [-0.18, 0.02, -0.20],
          [-0.12, -0.08, -0.16],
        ], 0.045));

        hairGroup.add(createHairLock([
          [0.14, 0.15, -0.18],
          [0.18, 0.02, -0.20],
          [0.12, -0.08, -0.16],
        ], 0.045));
      })
      .catch((err) => {
        console.error('Failed to load Lego model:', err);
      });

    // =========================================================================
    // ANIMATION LOOP: CLEAN LIFTED GREETING POSE + BLINKING + EXPRESSION MORPH
    // =========================================================================
    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      const now = Date.now();
      const mouse = mouseTargetRef.current;

      // 1. Natural Blinking Cycle (Every ~3.5-5s or on section scroll)
      if (now > nextBlinkTimeRef.current && blinkStartRef.current === 0) {
        blinkStartRef.current = now;
        nextBlinkTimeRef.current = now + 3500 + Math.random() * 2000;
      }

      let blinkScale = 1.0;
      if (blinkStartRef.current > 0) {
        const elapsed = now - blinkStartRef.current;
        const blinkDuration = 180; // ms
        if (elapsed < blinkDuration) {
          const progress = elapsed / blinkDuration;
          blinkScale = 1.0 - 0.94 * Math.sin(progress * Math.PI);
        } else {
          blinkStartRef.current = 0;
        }
      }

      // Apply pupil scale (blinking) & mouse tracking
      if (pupilsRef.current) {
        const pupilShiftX = mouse.x * 0.024;
        const pupilShiftY = mouse.y * 0.015;
        pupilsRef.current.left.position.x = pupilShiftX;
        pupilsRef.current.left.position.y = pupilShiftY;
        pupilsRef.current.right.position.x = pupilShiftX;
        pupilsRef.current.right.position.y = pupilShiftY;

        pupilsRef.current.left.scale.y = 1.35 * blinkScale;
        pupilsRef.current.right.scale.y = 1.35 * blinkScale;
      }

      // 2. Head Rotation (Follows mouse, strictly level, NEVER tilted!)
      if (headGroupRef.current) {
        const targetHeadY = mouse.x * 0.32;
        headGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          headGroupRef.current.rotation.y,
          targetHeadY,
          0.08
        );
        // Head is strictly level (no tilt whatsoever!)
        headGroupRef.current.rotation.z = 0;
        headGroupRef.current.rotation.x = 0;
      }

      // 3. Dynamic Eyebrow Expressions per Section
      if (leftBrowRef.current && rightBrowRef.current) {
        let targetLeftBrowY = 0.275;
        let targetRightBrowY = 0.275;
        let targetLeftBrowZ = 0;
        let targetRightBrowZ = 0;

        if (activeSection === 'kavach') {
          // Charismatic "The Rock" raised eyebrow smirk!
          targetRightBrowY = 0.302;
          targetRightBrowZ = 0.15;
          targetLeftBrowY = 0.258;
          targetLeftBrowZ = -0.06;
        } else if (activeSection === 'campus' || activeSection === 'connect') {
          // Enthusiastic / excited raised eyebrows
          targetLeftBrowY = 0.292;
          targetRightBrowY = 0.292;
          targetLeftBrowZ = 0.08;
          targetRightBrowZ = -0.08;
        } else if (activeSection === 'intro' || activeSection === 'learnopia') {
          // Attentive, focused developer look
          targetLeftBrowY = 0.268;
          targetRightBrowY = 0.268;
        }

        leftBrowRef.current.position.y = THREE.MathUtils.lerp(leftBrowRef.current.position.y, targetLeftBrowY, 0.1);
        rightBrowRef.current.position.y = THREE.MathUtils.lerp(rightBrowRef.current.position.y, targetRightBrowY, 0.1);
        leftBrowRef.current.rotation.z = THREE.MathUtils.lerp(leftBrowRef.current.rotation.z, targetLeftBrowZ, 0.1);
        rightBrowRef.current.rotation.z = THREE.MathUtils.lerp(rightBrowRef.current.rotation.z, targetRightBrowZ, 0.1);
      }

      // 4. Dynamic Smile position per Section
      if (smileMeshRef.current) {
        let targetSmileY = 0.085;
        let targetSmileRotZ = 0;

        if (activeSection === 'kavach') {
          targetSmileRotZ = 0.08;
          targetSmileY = 0.090;
        } else if (activeSection === 'campus' || activeSection === 'connect') {
          targetSmileY = 0.092;
        }

        smileMeshRef.current.position.y = THREE.MathUtils.lerp(smileMeshRef.current.position.y, targetSmileY, 0.1);
        smileMeshRef.current.rotation.z = THREE.MathUtils.lerp(smileMeshRef.current.rotation.z, targetSmileRotZ, 0.1);
      }

      // 5. Authentic Lego Arm Poses (Goes STRAIGHT UP, not out! Matches Panel 2 of Reference!)
      if (
        rightShoulderRef.current &&
        rightWristRef.current &&
        leftShoulderRef.current &&
        leftWristRef.current
      ) {
        if (mode === 'waving') {
          // --- AUTHENTIC LIFTED GREETING POSE (Matches Panel 2 of Reference!) ---
          // The arm rotates forward & UP on its shoulder pin.
          // It does NOT stick out horizontally to the side; it rises straight UP beside the head!
          // The natural gap between the arm and torso gives the classic Lego "hi!" silhouette.
          // No frantic waving animation — it smoothly lifts and proudly holds the pose!
          leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(
            leftShoulderRef.current.rotation.x,
            -2.78,
            0.12
          );
          leftShoulderRef.current.rotation.y = THREE.MathUtils.lerp(
            leftShoulderRef.current.rotation.y,
            0.12,
            0.12
          );
          leftShoulderRef.current.rotation.z = THREE.MathUtils.lerp(
            leftShoulderRef.current.rotation.z,
            0.08,
            0.12
          );

          // C-Hand open facing forward/inward matching Panel 2!
          leftWristRef.current.rotation.x = THREE.MathUtils.lerp(leftWristRef.current.rotation.x, 0.20, 0.12);
          leftWristRef.current.rotation.y = THREE.MathUtils.lerp(leftWristRef.current.rotation.y, 1.45, 0.12);
          leftWristRef.current.rotation.z = THREE.MathUtils.lerp(leftWristRef.current.rotation.z, 0, 0.12);

          // Right arm hangs completely straight along the torso flank (Panel 1)
          rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.x, 0, 0.1);
          rightShoulderRef.current.rotation.y = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.y, 0, 0.1);
          rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.z, 0, 0.1);
          rightWristRef.current.rotation.x = THREE.MathUtils.lerp(rightWristRef.current.rotation.x, 0, 0.1);
          rightWristRef.current.rotation.y = THREE.MathUtils.lerp(rightWristRef.current.rotation.y, 0, 0.1);
          rightWristRef.current.rotation.z = THREE.MathUtils.lerp(rightWristRef.current.rotation.z, 0, 0.1);

        } else if (mode === 'pointing-right') {
          // --- POINTING FORWARD-RIGHT TOWARDS CONTENT ---
          rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.x, -1.45, 0.12);
          rightShoulderRef.current.rotation.y = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.y, -0.15, 0.12);
          rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.z, 0.20, 0.12);
          rightWristRef.current.rotation.y = THREE.MathUtils.lerp(rightWristRef.current.rotation.y, -0.25, 0.12);

          // Left arm resting at side
          leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.x, 0, 0.1);
          leftShoulderRef.current.rotation.y = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.y, 0, 0.1);
          leftShoulderRef.current.rotation.z = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.z, 0, 0.1);
          leftWristRef.current.rotation.y = THREE.MathUtils.lerp(leftWristRef.current.rotation.y, 0, 0.1);

        } else if (mode === 'pointing-left') {
          // --- POINTING FORWARD-LEFT TOWARDS CONTENT ---
          leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.x, -1.45, 0.12);
          leftShoulderRef.current.rotation.y = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.y, 0.15, 0.12);
          leftShoulderRef.current.rotation.z = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.z, -0.20, 0.12);
          leftWristRef.current.rotation.y = THREE.MathUtils.lerp(leftWristRef.current.rotation.y, 0.25, 0.12);

          // Right arm resting at side
          rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.x, 0, 0.1);
          rightShoulderRef.current.rotation.y = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.y, 0, 0.1);
          rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.z, 0, 0.1);
          rightWristRef.current.rotation.y = THREE.MathUtils.lerp(rightWristRef.current.rotation.y, 0, 0.1);

        } else {
          // Idle pose: both arms resting completely straight against the body (Panel 1)
          rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.x, 0, 0.08);
          rightShoulderRef.current.rotation.y = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.y, 0, 0.08);
          rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(rightShoulderRef.current.rotation.z, 0, 0.08);

          leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.x, 0, 0.08);
          leftShoulderRef.current.rotation.y = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.y, 0, 0.08);
          leftShoulderRef.current.rotation.z = THREE.MathUtils.lerp(leftShoulderRef.current.rotation.z, 0, 0.08);
        }
      }

      // Responsive resizing
      if (container) {
        const newW = container.clientWidth;
        const newH = container.clientHeight;
        if (newW > 0 && newH > 0 && (newW !== currentWidth || newH !== currentHeight)) {
          currentWidth = newW;
          currentHeight = newH;
          updateCameraFrustum(currentWidth, currentHeight);
          renderer.setSize(currentWidth, currentHeight);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      isDisposed = true;
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
      }
      renderer.dispose();
      scene.clear();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode, activeSection]);

  // =========================================================================
  // SIZE & CONTINUOUS CRISS-CROSS POSITIONING (Anchored flush to screen bottom)
  // =========================================================================
  const isHero = activeSection === 'about';
  const isConnect = activeSection === 'connect';

  // Base dimensions
  let width = 420;
  let height = 380;

  if (isHero) {
    const p = Math.min(Math.max(heroScrollProgress, 0), 1);
    const startW = typeof window !== 'undefined' ? Math.min(Math.round(window.innerWidth * 0.54), 820) : 740;
    const startH = typeof window !== 'undefined' ? Math.min(Math.round(window.innerHeight * 0.78), 750) : 680;
    const endW = 420;
    const endH = 380;

    width = Math.round(startW + (endW - startW) * p);
    height = Math.round(startH + (endH - startH) * p);
  } else if (isConnect) {
    width = 440;
    height = 420;
  } else if (isCircular) {
    width = 140;
    height = 140;
  }

  // Position calculation with fluid transition across all sections
  // bottom: 0px ensures the container sits flush at the very bottom edge of the screen
  const positionStyle: React.CSSProperties = {
    position: 'fixed',
    bottom: isCircular ? '32px' : '0px',
    zIndex: 40,
    width: `${width}px`,
    height: `${height}px`,
    transition: isHero && heroScrollProgress > 0 && heroScrollProgress < 1
      ? 'none'
      : 'left 0.85s cubic-bezier(0.16, 1, 0.3, 1), right 0.85s cubic-bezier(0.16, 1, 0.3, 1), width 0.85s cubic-bezier(0.16, 1, 0.3, 1), height 0.85s cubic-bezier(0.16, 1, 0.3, 1)',
  };

  if (isHero) {
    const p = Math.min(Math.max(heroScrollProgress, 0), 1);
    if (typeof window !== 'undefined') {
      const startRight = window.innerWidth * 0.04;
      const endLeft = 24;
      if (p < 0.5) {
        const rightShift = startRight + (window.innerWidth * 0.35) * (p * 2);
        positionStyle.right = `${rightShift}px`;
        positionStyle.left = 'auto';
      } else {
        const leftTarget = endLeft + (window.innerWidth * 0.35) * ((1 - p) * 2);
        positionStyle.left = `${leftTarget}px`;
        positionStyle.right = 'auto';
      }
    } else {
      positionStyle.right = '4vw';
    }
  } else if (isRightSide) {
    positionStyle.right = isConnect ? '4vw' : '24px';
    positionStyle.left = 'auto';
  } else {
    positionStyle.left = isCircular ? '36px' : '24px';
    positionStyle.right = 'auto';
  }

  return (
    <div
      style={positionStyle}
      className={`select-none touch-none pointer-events-none flex flex-col justify-end items-center ${
        isCircular ? 'rounded-full border-4 border-white bg-[#0047FF] shadow-2xl overflow-hidden' : ''
      }`}
    >
      {/* Speech Bubble (Clean: no icon above the bubble!) */}
      {showSpeech && speechText && !isCircular && heroScrollProgress < 0.85 && (
        <div className="absolute bottom-[calc(100%+14px)] left-1/2 -translate-x-1/2 pointer-events-auto z-50 animate-fade-in-up">
          <div className="bg-white text-neutral-900 px-4 py-2.5 rounded-2xl text-xs md:text-sm font-sans font-bold tracking-tight shadow-2xl border border-black/10 flex items-center gap-2 max-w-[280px] whitespace-normal text-center">
            <span className="leading-snug">{speechText}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowSpeech(false);
              }}
              className="text-neutral-400 hover:text-neutral-900 p-0.5 ml-1 transition-colors cursor-pointer"
              aria-label="Dismiss message"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="w-2.5 h-2.5 bg-white border-r border-b border-black/10 transform rotate-45 -mt-1 mx-auto" />
        </div>
      )}

      {/* 3D Canvas Mount (Anchored flush to screen bottom) */}
      <div
        onClick={handleAvatarClick}
        style={{ width: `${width}px`, height: `${height}px` }}
        className="relative w-full h-full pointer-events-auto cursor-pointer flex items-end justify-center overflow-hidden"
        title="Click me!"
      >
        <div ref={mountRef} className="w-full h-full flex items-end justify-center" />
      </div>
    </div>
  );
};
