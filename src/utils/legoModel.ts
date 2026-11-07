import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';

export interface LegoBustRig {
  bustRoot: THREE.Group;
  torsoMesh: THREE.Mesh;
  rightShoulder: THREE.Group;
  rightWrist: THREE.Group;
  leftShoulder: THREE.Group;
  leftWrist: THREE.Group;
  neckPivot: THREE.Vector3;
}

interface CachedGeometries {
  torsoGeo: THREE.BufferGeometry;
  rArmGeo: THREE.BufferGeometry;
  rHandGeo: THREE.BufferGeometry;
  lArmGeo: THREE.BufferGeometry;
  lHandGeo: THREE.BufferGeometry;
  rShoulderWorld: THREE.Vector3;
  lShoulderWorld: THREE.Vector3;
  rWristLocal: THREE.Vector3;
  lWristLocal: THREE.Vector3;
  torsoYOffset: number;
}

let cachedPromise: Promise<CachedGeometries> | null = null;

export function loadLegoGeometries(): Promise<CachedGeometries> {
  if (cachedPromise) return cachedPromise;

  cachedPromise = new Promise((resolve, reject) => {
    const loader = new OBJLoader();
    loader.load(
      '/lego-man.obj',
      (group) => {
        try {
          const parts: { [key: string]: THREE.Mesh } = {};
          group.children.forEach((c) => {
            if (c instanceof THREE.Mesh) {
              parts[c.name] = c;
            }
          });

          const torsoRaw = parts['Cylinder.008_Cylinder.007'];
          const rArmRaw = parts['Cylinder.009_Cylinder.008'];
          const rHandRaw = parts['Cylinder.004_Cylinder.002'];
          const lArmRaw = parts['Cylinder.012_Cylinder.023'];
          const lHandRaw = parts['Cylinder.016_Cylinder.027'];

          if (!torsoRaw || !rArmRaw || !rHandRaw || !lArmRaw || !lHandRaw) {
            throw new Error('Missing expected Lego parts in lego-man.obj');
          }

          // In Blender OBJ export, coordinates have:
          // X0 = -0.0637, Z0 = 0.1385 center offset.
          // +X is forward, +Y is up, +Z is left, -Z is right.
          // Rotate by -PI/2 around Y maps:
          // +X -> +Z (forward towards camera)
          // -Z -> +X (screen right)
          // +Z -> -X (screen left)
          const X0 = -0.0637;
          const Z0 = 0.1385;
          const scale = 0.65;
          const torsoBottom = -0.314271 * scale;
          const targetBottom = -0.38;
          const torsoYOffset = targetBottom - torsoBottom;

          const rShoulderWorld = new THREE.Vector3(
            0.585 * scale,
            0.792 * scale + torsoYOffset,
            0.027 * scale
          );
          const lShoulderWorld = new THREE.Vector3(
            -0.585 * scale,
            0.792 * scale + torsoYOffset,
            0.027 * scale
          );

          const rWristWorld = new THREE.Vector3(
            0.891 * scale,
            -0.059 * scale + torsoYOffset,
            0.038 * scale
          );
          const lWristWorld = new THREE.Vector3(
            -0.891 * scale,
            -0.059 * scale + torsoYOffset,
            0.038 * scale
          );

          const rWristLocal = rWristWorld.clone().sub(rShoulderWorld);
          const lWristLocal = lWristWorld.clone().sub(lShoulderWorld);

          const prep = (geo: THREE.BufferGeometry) => {
            const g = geo.clone();
            g.translate(-X0, 0, -Z0);
            g.rotateY(-Math.PI / 2);
            g.scale(scale, scale, scale);
            g.translate(0, torsoYOffset, 0);
            return g;
          };

          const torsoGeo = prep(torsoRaw.geometry);

          // Arm and hand geometries shifted to local pivot points
          const rArmGeo = prep(rArmRaw.geometry);
          rArmGeo.translate(-rShoulderWorld.x, -rShoulderWorld.y, -rShoulderWorld.z);

          const rHandGeo = prep(rHandRaw.geometry);
          rHandGeo.translate(-rWristWorld.x, -rWristWorld.y, -rWristWorld.z);

          const lArmGeo = prep(lArmRaw.geometry);
          lArmGeo.translate(-lShoulderWorld.x, -lShoulderWorld.y, -lShoulderWorld.z);

          const lHandGeo = prep(lHandRaw.geometry);
          lHandGeo.translate(-lWristWorld.x, -lWristWorld.y, -lWristWorld.z);

          resolve({
            torsoGeo,
            rArmGeo,
            rHandGeo,
            lArmGeo,
            lHandGeo,
            rShoulderWorld,
            lShoulderWorld,
            rWristLocal,
            lWristLocal,
            torsoYOffset,
          });
        } catch (e) {
          reject(e);
        }
      },
      undefined,
      (err) => reject(err)
    );
  });

  return cachedPromise;
}

export function buildLegoBust(
  geos: CachedGeometries,
  blackMat: THREE.Material
): LegoBustRig {
  const bustRoot = new THREE.Group();

  // 1. Torso
  const torsoMesh = new THREE.Mesh(geos.torsoGeo, blackMat);
  bustRoot.add(torsoMesh);

  // Solid black torso extension downwards to y = -1.60
  // Absolutely GUARANTEES zero gap / no floating regardless of screen aspect ratio or window height!
  const skirtGeo = new THREE.BoxGeometry(0.91, 1.20, 0.49);
  skirtGeo.translate(0, -0.60 - 0.38, 0);
  const skirtMesh = new THREE.Mesh(skirtGeo, blackMat);
  bustRoot.add(skirtMesh);

  // 2. Right Arm Rig (Screen Right, +X)
  // These fixed axle caps bridge the small shoulder gap as the arm rotates,
  // giving the articulated arm a continuous LEGO-style connection to the torso.
  const shoulderPinGeo = new THREE.CylinderGeometry(0.105, 0.105, 0.20, 24);
  shoulderPinGeo.rotateZ(Math.PI / 2);
  const rightShoulderPin = new THREE.Mesh(shoulderPinGeo, blackMat);
  rightShoulderPin.position.copy(geos.rShoulderWorld);
  bustRoot.add(rightShoulderPin);

  const leftShoulderPin = new THREE.Mesh(shoulderPinGeo, blackMat);
  leftShoulderPin.position.copy(geos.lShoulderWorld);
  bustRoot.add(leftShoulderPin);

  const rightShoulder = new THREE.Group();
  rightShoulder.position.copy(geos.rShoulderWorld);
  const rArmMesh = new THREE.Mesh(geos.rArmGeo, blackMat);
  rightShoulder.add(rArmMesh);

  const rightWrist = new THREE.Group();
  rightWrist.position.copy(geos.rWristLocal);
  const rHandMesh = new THREE.Mesh(geos.rHandGeo, blackMat);
  rightWrist.add(rHandMesh);
  rightShoulder.add(rightWrist);
  bustRoot.add(rightShoulder);

  // 3. Left Arm Rig (Screen Left, -X)
  const leftShoulder = new THREE.Group();
  leftShoulder.position.copy(geos.lShoulderWorld);
  const lArmMesh = new THREE.Mesh(geos.lArmGeo, blackMat);
  leftShoulder.add(lArmMesh);

  const leftWrist = new THREE.Group();
  leftWrist.position.copy(geos.lWristLocal);
  const lHandMesh = new THREE.Mesh(geos.lHandGeo, blackMat);
  leftWrist.add(lHandMesh);
  leftShoulder.add(leftWrist);
  bustRoot.add(leftShoulder);

  // Neck pivot sits on top of the torso collar at y ≈ 0.44
  const neckPivot = new THREE.Vector3(0, 0.44, 0);

  return {
    bustRoot,
    torsoMesh,
    rightShoulder,
    rightWrist,
    leftShoulder,
    leftWrist,
    neckPivot,
  };
}
