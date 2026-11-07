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
  } else if (type === 'projects') {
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
  const [viewportSize, setViewportSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  useEffect(() => {
    const updateViewportSize = () => setViewportSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', updateViewportSize, { passive: true });
    return () => window.removeEventListener('resize', updateViewportSize);
  }, []);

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
  let isRightSide = true;
  let isCircular = activeSection !== 'about' && activeSection !== 'intro';
  let sectionSpeech = "Oh hi! Want the tour? 👋";
  const isDocked = activeSection !== 'about' && activeSection !== 'intro';

  switch (activeSection) {
    case 'about':
      mode = heroScrollProgress > 0.45 ? 'pointing-right' : 'waving';
      isRightSide = heroScrollProgress < 0.5;
      sectionSpeech = "Oh hi, you're back! Want a tour again?";
      break;
    case 'intro':
      mode = 'pointing-right';
      isRightSide = false; // LEFT
      sectionSpeech = 'I build thoughtful tools for people.';
      break;
    case 'projects':
      mode = 'idle';
      isRightSide = true;
      sectionSpeech = "Pick a project. I'll show you around.";
      break;
    case 'skills':
      mode = 'idle';
      isRightSide = true;
      sectionSpeech = 'Curious about my toolkit? Chat is coming soon.';
      break;
    case 'writing':
      mode = 'idle';
      isRightSide = true;
      sectionSpeech = "Notes from what I'm learning.";
      break;
    case 'connect':
      mode = 'waving';
      isRightSide = true; // RIGHT
      sectionSpeech = "Got an idea? Let's build it.";
      break;
    default:
      mode = 'waving';
      isRightSide = true;
      sectionSpeech = "Oh hi, you're back! Want a tour again?";
  }

  const speechHighlightBySection: Record<string, string> = {
    about: "you're back",
    intro: 'thoughtful tools',
    projects: 'Pick a project',
    writing: 'learning',
    connect: "Let's build",
  };
  const speechHighlight = speechHighlightBySection[activeSection] ?? '';
  const speechHighlightStart = speechText.indexOf(speechHighlight);
  const speechContent = speechHighlightStart >= 0 && speechHighlight
    ? <>{speechText.slice(0, speechHighlightStart)}<span className="text-[#2860E8]">{speechHighlight}</span>{speechText.slice(speechHighlightStart + speechHighlight.length)}</>
    : speechText;

  // Keep the WebGL scene alive while its section-driven pose changes.
  const activeSectionRef = useRef(activeSection);
  const modeRef = useRef(mode);
  activeSectionRef.current = activeSection;
  modeRef.current = mode;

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
      setShowSpeech(!isDocked);
    } else {
      setShowSpeech(false);
    }
  }, [activeSection, sectionSpeech, isDocked]);

  const handleAvatarClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    blinkStartRef.current = Date.now();
    if (isDocked) setSpeechText('Chat is coming soon.');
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

      // Give the full hair and arm span breathing room across wide and square mounts.
      const viewHalfWidth = 1.5;
      const baseHalfHeight = viewHalfWidth / aspect;
      const targetY = 0.45;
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
        const smileGeo = makeSmileGeometry(activeSectionRef.current);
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
    let previousFrameTime = performance.now();
    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);

      const now = Date.now();
      const frameTime = performance.now();
      const delta = Math.min((frameTime - previousFrameTime) / 1000, 0.05);
      previousFrameTime = frameTime;
      const armEase = 1 - Math.exp(-8 * delta);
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

        const section = activeSectionRef.current;
        if (section === 'kavach') {
          // Charismatic "The Rock" raised eyebrow smirk!
          targetRightBrowY = 0.302;
          targetRightBrowZ = 0.15;
          targetLeftBrowY = 0.258;
          targetLeftBrowZ = -0.06;
        } else if (section === 'campus' || section === 'connect') {
          // Enthusiastic / excited raised eyebrows
          targetLeftBrowY = 0.292;
          targetRightBrowY = 0.292;
          targetLeftBrowZ = 0.08;
          targetRightBrowZ = -0.08;
        } else if (section === 'intro' || section === 'learnopia') {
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

        const section = activeSectionRef.current;
        if (section === 'kavach') {
          targetSmileRotZ = 0.08;
          targetSmileY = 0.090;
        } else if (section === 'campus' || section === 'connect') {
          targetSmileY = 0.092;
        }

        smileMeshRef.current.position.y = THREE.MathUtils.lerp(smileMeshRef.current.position.y, targetSmileY, 0.1);
        smileMeshRef.current.rotation.z = THREE.MathUtils.lerp(smileMeshRef.current.rotation.z, targetSmileRotZ, 0.1);
      }

      // 5. Minifigure-style shoulder hinge poses. Keep the C-hands nearly neutral
      // so they stay aligned with the one-piece arms instead of twisting into them.
      if (
        rightShoulderRef.current &&
        rightWristRef.current &&
        leftShoulderRef.current &&
        leftWristRef.current
      ) {
        const currentMode = modeRef.current;
        const pose = {
          rightShoulder: new THREE.Euler(0, 0, 0),
          rightWrist: new THREE.Euler(0, 0, 0),
          leftShoulder: new THREE.Euler(0, 0, 0),
          leftWrist: new THREE.Euler(0, 0, 0),
        };

        if (currentMode === 'waving') {
          // Lift from the shoulder and make a compact side-to-side wave.
          // Keeping the wrist neutral makes the C-hand stay seated on the arm.
          pose.leftShoulder.set(0.02, 0.08, 0.92 + Math.sin(now * 0.0017) * 0.13);
        } else if (currentMode === 'pointing-right') {
          // A restrained outward gesture; avoid twisting the hand off the body line.
          pose.rightShoulder.set(0.02, -0.08, 0.32);
          pose.rightWrist.set(0, 0, 0);
        }

        const easeRotation = (current: THREE.Euler, target: THREE.Euler) => {
          current.x = THREE.MathUtils.lerp(current.x, target.x, armEase);
          current.y = THREE.MathUtils.lerp(current.y, target.y, armEase);
          current.z = THREE.MathUtils.lerp(current.z, target.z, armEase);
        };
        easeRotation(rightShoulderRef.current.rotation, pose.rightShoulder);
        easeRotation(rightWristRef.current.rotation, pose.rightWrist);
        easeRotation(leftShoulderRef.current.rotation, pose.leftShoulder);
        easeRotation(leftWristRef.current.rotation, pose.leftWrist);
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
  }, []);

  // =========================================================================
  // SIZE & CONTINUOUS CRISS-CROSS POSITIONING (Anchored flush to screen bottom)
  // =========================================================================
  // Keep the hero transform alive after scroll-spy changes to intro. This avoids
  // snapping the figure to its docked size halfway through the handoff.
  const isHero = activeSection === 'about' || (activeSection === 'intro' && heroScrollProgress < 1);

  // Base dimensions
  const viewportWidth = viewportSize.width;
  const gutter = Math.max(18, viewportWidth * 0.025);
  let width = Math.min(460, Math.max(300, viewportWidth * 0.34), viewportWidth - gutter * 2);
  let height = Math.round(width * 0.92);

  if (isHero) {
    const rawProgress = Math.min(Math.max(heroScrollProgress, 0), 1);
    const p = rawProgress * rawProgress * (3 - 2 * rawProgress);
    const startW = Math.min(Math.round(Math.max(viewportWidth * 0.54, 300)), 820, viewportWidth - gutter * 2);
    const startH = Math.min(Math.round(viewportSize.height * 0.78), 750, Math.round(startW * 1.15));
    const endW = Math.min(460, Math.max(220, viewportWidth * 0.34), viewportWidth - gutter * 2);
    const endH = Math.round(endW * 0.92);

    width = Math.round(startW + (endW - startW) * p);
    height = Math.round(startH + (endH - startH) * p);
  } else if (isDocked) {
    width = Math.min(viewportWidth < 768 ? 96 : 156, viewportWidth - gutter * 2);
    height = width;
  }

  if (viewportWidth < 768 && !isDocked) {
    width = Math.min(width, activeSection === 'about' ? 230 : 190);
    height = Math.min(height, activeSection === 'about' ? 270 : 220);
  }

  // Keep a single animated horizontal coordinate. Switching between `left` and
  // `right: auto` made the avatar jump instead of gliding at lower sections.
  let left = isDocked ? viewportWidth - width - gutter : (isRightSide ? viewportWidth - width - gutter : gutter);
  if (isHero) {
    const rawProgress = Math.min(Math.max(heroScrollProgress, 0), 1);
    const p = rawProgress * rawProgress * (3 - 2 * rawProgress);
    const startLeft = viewportWidth - gutter - width;
    left = startLeft + (gutter - startLeft) * p;
  }

  const positionStyle: React.CSSProperties = {
    position: 'fixed',
    bottom: isDocked ? '20px' : '0px',
    zIndex: 40,
    width: `${width}px`,
    height: `${height}px`,
    left: `${left}px`,
    display: 'flex',
    transition: isHero && heroScrollProgress > 0 && heroScrollProgress < 1
      ? 'none'
      : 'left 1.1s cubic-bezier(0.4, 0, 0.2, 1), width 0.9s cubic-bezier(0.4, 0, 0.2, 1), height 0.9s cubic-bezier(0.4, 0, 0.2, 1)',
  };
  return (
    <div
      style={positionStyle}
    className="select-none touch-none pointer-events-none flex flex-col justify-end items-center"
    >
      {showSpeech && speechText && <div key={activeSection} className={`avatar-message absolute bottom-[calc(100%+16px)] left-1/2 z-50 w-[min(350px,calc(100vw-36px))] pointer-events-auto ${isDocked ? 'avatar-message-projects' : ''}`}>
          <div className="avatar-message-card px-5 py-4 pr-10 text-left font-display text-base font-bold leading-[1.12] tracking-[-0.035em] sm:text-lg md:text-xl">
            <span className="leading-snug">{speechContent}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowSpeech(false);
              }}
              className="absolute right-2.5 top-2.5 rounded-full p-1 text-neutral-500 transition-colors hover:bg-[#FFDE3D] hover:text-neutral-950 cursor-pointer"
              aria-label="Dismiss message"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <span className="avatar-message-tail" aria-hidden="true" />
        </div>}

      {/* 3D Canvas Mount (Anchored flush to screen bottom) */}
      <div
        onClick={handleAvatarClick}
        style={{ width: `${width}px`, height: `${height}px` }}
        className={`relative w-full h-full pointer-events-auto cursor-pointer flex items-end justify-center overflow-hidden ${isCircular ? 'overflow-hidden rounded-full border-[3px] border-[#2860E8] bg-[#F7F7F3] shadow-[0_12px_40px_rgba(0,0,0,.28)]' : ''}`}
        title={isDocked ? 'Chat with Deepak’s avatar (coming soon)' : 'Meet the portfolio avatar'}
        aria-label={isDocked ? 'Chat with Deepak’s avatar, coming soon' : 'Interactive portfolio avatar'}
      >
        <div ref={mountRef} className="w-full h-full flex items-end justify-center" />
      </div>
    </div>
  );
};
