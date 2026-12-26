import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { SKILL_CRYSTAL_GROUPS, STATION_STOPS } from '../data/planetWorldData';

interface PlanetWorldCanvasProps {
  enteredWorld: boolean;
  activeStationIndex: number;
  visitedStations: number[];
  cardOpen: boolean;
  driversCab: boolean;
  wholePlanetView: boolean;
  activeCrystalCluster: number | null;
  lanternCount: number;
  mailPlaneFlightTrigger: number;
  onReady: () => void;
  onTransitStateChange: (inTransit: boolean) => void;
  onSelectStationFrom3D: (stationIndex: number) => void;
  onSelectCrystalFrom3D: (clusterIndex: number) => void;
  onOpenLanternComposerFrom3D: () => void;
  labelsContainerRef: React.RefObject<HTMLDivElement | null>;
}

const PLANET_RADIUS = 11.2;

// Right-handed spherical surface transform (orthoForward × normal = +side, det = +1)
function setSphericalTransform(
  obj: THREE.Object3D,
  alpha: number,
  beta: number,
  elevation = 0,
  yawOffset = 0
) {
  const cosB = Math.cos(beta);
  const sinB = Math.sin(beta);
  const sinA = Math.sin(alpha);
  const cosA = Math.cos(alpha);

  const normal = new THREE.Vector3(sinA * cosB, cosA * cosB, sinB).normalize();
  const r = PLANET_RADIUS + elevation;
  obj.position.copy(normal).multiplyScalar(r);

  const forward = new THREE.Vector3(cosA, -sinA, 0).normalize();
  const side = new THREE.Vector3().crossVectors(forward, normal).normalize();
  const orthoForward = new THREE.Vector3().crossVectors(normal, side).normalize();

  const basis = new THREE.Matrix4().makeBasis(orthoForward, normal, side);
  obj.quaternion.setFromRotationMatrix(basis);
  if (yawOffset !== 0) {
    obj.rotateY(yawOffset);
  }
}

function shortestAngleDelta(from: number, to: number): number {
  let diff = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export const PlanetWorldCanvas: React.FC<PlanetWorldCanvasProps> = ({
  enteredWorld,
  activeStationIndex,
  visitedStations,
  cardOpen,
  driversCab,
  wholePlanetView,
  activeCrystalCluster,
  lanternCount,
  mailPlaneFlightTrigger,
  onReady,
  onTransitStateChange,
  onSelectStationFrom3D,
  onSelectCrystalFrom3D,
  onOpenLanternComposerFrom3D,
  labelsContainerRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const callbacksRef = useRef({
    onReady,
    onTransitStateChange,
    onSelectStationFrom3D,
    onSelectCrystalFrom3D,
    onOpenLanternComposerFrom3D,
  });

  useEffect(() => {
    callbacksRef.current = {
      onReady,
      onTransitStateChange,
      onSelectStationFrom3D,
      onSelectCrystalFrom3D,
      onOpenLanternComposerFrom3D,
    };
  }, [
    onReady,
    onTransitStateChange,
    onSelectStationFrom3D,
    onSelectCrystalFrom3D,
    onOpenLanternComposerFrom3D,
  ]);

  const stateRef = useRef({
    enteredWorld,
    activeStationIndex,
    visitedStations,
    cardOpen,
    driversCab,
    wholePlanetView,
    activeCrystalCluster,
    lanternCount,
    mailPlaneFlightTrigger,
  });

  useEffect(() => {
    stateRef.current = {
      enteredWorld,
      activeStationIndex,
      visitedStations,
      cardOpen,
      driversCab,
      wholePlanetView,
      activeCrystalCluster,
      lanternCount,
      mailPlaneFlightTrigger,
    };
  }, [
    enteredWorld,
    activeStationIndex,
    visitedStations,
    cardOpen,
    driversCab,
    wholePlanetView,
    activeCrystalCluster,
    lanternCount,
    mailPlaneFlightTrigger,
  ]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      callbacksRef.current.onReady();
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070813);
    scene.fog = new THREE.FogExp2(0x0b0d1f, 0.011);

    const camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      220
    );
    camera.position.set(0, PLANET_RADIUS + 5.2, 13.5);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 5.2;
    controls.maxDistance = 52; // Allows zooming all the way out to admire the whole planet!
    controls.target.set(0, PLANET_RADIUS + 0.8, 0);

    // =========================================================================
    // 1. DARKER NOCTURNAL SKY DOME, STARS & TWILIGHT HORIZON HALO
    // =========================================================================
    const skyGeo = new THREE.SphereGeometry(110, 32, 24);
    const skyPos = skyGeo.attributes.position;
    const skyColors = new Float32Array(skyPos.count * 3);
    const cZenith = new THREE.Color(0x060711);
    const cMid = new THREE.Color(0x12132b);
    const cHorizon = new THREE.Color(0x3a1e4d);
    const cDeep = new THREE.Color(0x080914);

    for (let i = 0; i < skyPos.count; i++) {
      const yNorm = skyPos.getY(i) / 110;
      const col = new THREE.Color();
      if (yNorm > 0.15) {
        col.lerpColors(cMid, cZenith, Math.min(1, (yNorm - 0.15) / 0.85));
      } else if (yNorm > -0.22) {
        col.lerpColors(cHorizon, cMid, (yNorm + 0.22) / 0.37);
      } else {
        col.lerpColors(cDeep, cHorizon, Math.max(0, (yNorm + 0.7) / 0.48));
      }
      skyColors[i * 3] = col.r;
      skyColors[i * 3 + 1] = col.g;
      skyColors[i * 3 + 2] = col.b;
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(skyColors, 3));
    const skyDome = new THREE.Mesh(
      skyGeo,
      new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false })
    );
    scene.add(skyDome);

    const STAR_COUNT = 720;
    const starPositions = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const rad = 82 + Math.random() * 18;
      starPositions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = rad * Math.cos(phi);
      starPositions[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        color: 0xf4e8d1,
        size: 0.3,
        transparent: true,
        opacity: 0.88,
        fog: false,
      })
    );
    scene.add(stars);

    const moonMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.85, 2),
      new THREE.MeshBasicMaterial({ color: 0xf6e7c8, fog: false })
    );
    moonMesh.position.set(-26, 33, -42);
    scene.add(moonMesh);

    const hemiLight = new THREE.HemisphereLight(0x52589c, 0x1a1429, 1.08);
    scene.add(hemiLight);

    const moonDirLight = new THREE.DirectionalLight(0xc9d6ff, 1.38);
    moonDirLight.position.set(-14, 26, 14);
    moonDirLight.castShadow = true;
    moonDirLight.shadow.mapSize.width = 1024;
    moonDirLight.shadow.mapSize.height = 1024;
    scene.add(moonDirLight);

    const duskRimLight = new THREE.DirectionalLight(0xb55382, 0.88);
    duskRimLight.position.set(16, 8, -18);
    scene.add(duskRimLight);

    const activeCrestWarmLight = new THREE.PointLight(0xffb85c, 2.6, 12);
    activeCrestWarmLight.position.set(0, PLANET_RADIUS + 3.2, 0.6);
    scene.add(activeCrestWarmLight);

    // =========================================================================
    // 2. ROTATING LOW-POLY SPHERICAL PLANET & NOCTURNAL BIOMES
    // =========================================================================
    const worldSpinner = new THREE.Group();
    scene.add(worldSpinner);

    const rawPlanetGeo = new THREE.IcosahedronGeometry(PLANET_RADIUS, 5);
    const planetGeo = rawPlanetGeo.toNonIndexed();
    const pAttr = planetGeo.attributes.position;
    const pColors = new Float32Array(pAttr.count * 3);

    const colForest = new THREE.Color(0x1f453c);
    const colMoss = new THREE.Color(0x2a5c4e);
    const colDeepPine = new THREE.Color(0x16332c);
    const colSand = new THREE.Color(0x6e5b49);
    const colWater = new THREE.Color(0x123e52);
    const colRock = new THREE.Color(0x3a4057);
    const colSnow = new THREE.Color(0xd7e1f2);
    const colTrackBed = new THREE.Color(0x2d2b3d);

    const displaceVertex = (v: THREE.Vector3): { radius: number; betaAbs: number; alpha: number } => {
      const dir = v.clone().normalize();
      const beta = Math.asin(Math.max(-1, Math.min(1, dir.z)));
      const alpha = Math.atan2(dir.x, dir.y);
      const betaAbs = Math.abs(beta);

      const n1 = Math.sin(alpha * 5 + 0.7) * Math.cos(beta * 6);
      const n2 = Math.cos(alpha * 11 - beta * 9) * 0.5;
      const noise = n1 * 0.6 + n2 * 0.4;

      const flatten = THREE.MathUtils.smoothstep(betaAbs, 0.11, 0.26);

      let height = noise * 0.65 * flatten;
      if (betaAbs > 0.34 && noise > 0.22) {
        height += (noise - 0.22) * 1.95 * flatten;
      }
      if (betaAbs > 0.22 && noise < -0.32) {
        height = -0.34 * flatten;
      }

      return { radius: PLANET_RADIUS + height, betaAbs, alpha };
    };

    for (let i = 0; i < pAttr.count; i += 3) {
      const v0 = new THREE.Vector3().fromBufferAttribute(pAttr, i);
      const v1 = new THREE.Vector3().fromBufferAttribute(pAttr, i + 1);
      const v2 = new THREE.Vector3().fromBufferAttribute(pAttr, i + 2);

      const d0 = displaceVertex(v0);
      const d1 = displaceVertex(v1);
      const d2 = displaceVertex(v2);

      v0.normalize().multiplyScalar(d0.radius);
      v1.normalize().multiplyScalar(d1.radius);
      v2.normalize().multiplyScalar(d2.radius);

      pAttr.setXYZ(i, v0.x, v0.y, v0.z);
      pAttr.setXYZ(i + 1, v1.x, v1.y, v1.z);
      pAttr.setXYZ(i + 2, v2.x, v2.y, v2.z);

      const avgH = (d0.radius + d1.radius + d2.radius) / 3 - PLANET_RADIUS;
      const avgBeta = (d0.betaAbs + d1.betaAbs + d2.betaAbs) / 3;

      let faceColor = colForest;
      if (avgBeta < 0.055) {
        faceColor = colTrackBed;
      } else if (avgH < -0.14) {
        faceColor = colWater;
      } else if (avgH < -0.04 && avgBeta > 0.16) {
        faceColor = colSand;
      } else if (avgH > 0.78) {
        faceColor = colSnow;
      } else if (avgH > 0.36) {
        faceColor = colRock;
      } else if ((i / 3) % 3 === 0) {
        faceColor = colMoss;
      } else if ((i / 3) % 5 === 0) {
        faceColor = colDeepPine;
      }

      for (let k = 0; k < 3; k++) {
        pColors[(i + k) * 3] = faceColor.r;
        pColors[(i + k) * 3 + 1] = faceColor.g;
        pColors[(i + k) * 3 + 2] = faceColor.b;
      }
    }

    planetGeo.computeVertexNormals();
    planetGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));

    const planetMesh = new THREE.Mesh(
      planetGeo,
      new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.88,
        metalness: 0.06,
        flatShading: true,
      })
    );
    planetMesh.receiveShadow = true;
    worldSpinner.add(planetMesh);

    // =========================================================================
    // 3. CONTINUOUS WOODEN-SLEEPER & DUAL-STEEL-RAIL PLANETARY TRACK
    // =========================================================================
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7c4d30, roughness: 0.85, flatShading: true });
    const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x4f301e, roughness: 0.88, flatShading: true });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x9aa4bd, metalness: 0.65, roughness: 0.35 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x5c6278, roughness: 0.85, flatShading: true });
    const creamWallMat = new THREE.MeshStandardMaterial({ color: 0xd6c7b2, roughness: 0.8, flatShading: true });
    const roofRedMat = new THREE.MeshStandardMaterial({ color: 0xa83c32, roughness: 0.72, flatShading: true });
    const tealMat = new THREE.MeshStandardMaterial({ color: 0x266e6c, roughness: 0.65, flatShading: true });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xe3b04b, metalness: 0.7, roughness: 0.25 });

    const SLEEPER_COUNT = 168;
    const sleeperGeo = new THREE.BoxGeometry(0.16, 0.06, 0.78);
    for (let i = 0; i < SLEEPER_COUNT; i++) {
      const a = (i / SLEEPER_COUNT) * Math.PI * 2;
      const sleeper = new THREE.Mesh(sleeperGeo, i % 2 === 0 ? woodMat : darkWoodMat);
      setSphericalTransform(sleeper, a, 0, 0.025);
      worldSpinner.add(sleeper);
    }

    [-0.24, 0.24].forEach((zOff) => {
      const railGeo = new THREE.TorusGeometry(PLANET_RADIUS + 0.065, 0.026, 8, 180);
      const rail = new THREE.Mesh(railGeo, steelMat);
      rail.position.z = zOff;
      worldSpinner.add(rail);
    });

    const pineMat1 = new THREE.MeshStandardMaterial({ color: 0x1d5243, roughness: 0.85, flatShading: true });
    const pineMat2 = new THREE.MeshStandardMaterial({ color: 0x2a6955, roughness: 0.85, flatShading: true });
    const snowCapTreeMat = new THREE.MeshStandardMaterial({ color: 0xcbd7eb, roughness: 0.8, flatShading: true });

    const buildTree = (snowy: boolean) => {
      const g = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.28, 6), darkWoodMat);
      trunk.position.y = 0.14;
      g.add(trunk);
      const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 6), pineMat1);
      cone1.position.y = 0.46;
      g.add(cone1);
      const cone2 = new THREE.Mesh(
        new THREE.ConeGeometry(0.21, 0.45, 6),
        snowy ? snowCapTreeMat : pineMat2
      );
      cone2.position.y = 0.74;
      g.add(cone2);
      return g;
    };

    for (let i = 0; i < 92; i++) {
      const alpha = (i * 2.39996) % (Math.PI * 2);
      const sideSign = i % 2 === 0 ? 1 : -1;
      const beta = sideSign * (0.19 + (i % 7) * 0.065);
      const tree = buildTree(Math.abs(beta) > 0.42);
      const scale = 0.72 + (i % 5) * 0.14;
      tree.scale.setScalar(scale);
      setSphericalTransform(tree, alpha, beta, -0.04, i);
      worldSpinner.add(tree);
    }

    const cloudClusters: { group: THREE.Group; speed: number; baseAlpha: number; beta: number }[] = [];
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0x9aa4c4,
      roughness: 0.9,
      flatShading: true,
      transparent: true,
      opacity: 0.74,
    });
    for (let i = 0; i < 14; i++) {
      const cg = new THREE.Group();
      for (let b = 0; b < 3; b++) {
        const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36 - b * 0.06, 0), cloudMat);
        puff.position.set((b - 1) * 0.34, (b % 2) * 0.09, 0);
        cg.add(puff);
      }
      const baseAlpha = (i / 14) * Math.PI * 2;
      const beta = (i % 2 === 0 ? 1 : -1) * (0.25 + (i % 4) * 0.12);
      setSphericalTransform(cg, baseAlpha, beta, 3.3 + (i % 3) * 0.45);
      worldSpinner.add(cg);
      cloudClusters.push({ group: cg, speed: 0.015 + (i % 3) * 0.006, baseAlpha, beta });
    }

    // =========================================================================
    // 4. NINE HAND-CRAFTED 3D STATION LANDMARKS + CLICKABLE CRYSTALS & PROPS
    // =========================================================================
    const clickableStationMeshes: THREE.Object3D[] = [];
    const clickableCrystalMeshes: THREE.Object3D[] = [];
    const stationWindowMaterials: THREE.MeshStandardMaterial[] = [];
    const stationAnchors: {
      text: string;
      stationIndex: number;
      anchor: THREE.Object3D;
      isSub?: boolean;
      isLanternSign?: boolean;
      isCrystalHint?: boolean;
    }[] = [];

    const crystalMeshesByCluster: THREE.Mesh[][] = [];
    const crystalHoldersByCluster: THREE.Group[] = [];
    const crystalMatsByCluster: THREE.MeshStandardMaterial[] = [];

    let trophyTopMesh = null as THREE.Group | null;
    let mailPlaneGroup = null as THREE.Group | null;
    let mailPropeller = null as THREE.Mesh | null;
    const lanternHillMeshes: { mesh: THREE.Mesh; phase: number; baseY: number }[] = [];
    let lanternHillRoot = null as THREE.Group | null;

    // Sparkle burst pool for Crystal taps, rising Lanterns & soaring Mail Biplane!
    interface SparklePuff {
      mesh: THREE.Mesh;
      vel: THREE.Vector3;
      life: number;
    }
    const sparklePool: SparklePuff[] = [];
    const sparkleGeo = new THREE.OctahedronGeometry(0.065, 0);

    const spawnSparklesAt = (worldPos: THREE.Vector3, colorHex: string | number, count = 10) => {
      const mat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.95,
      });
      const upNormal = worldPos.clone().normalize();
      for (let i = 0; i < count; i++) {
        const sp = new THREE.Mesh(sparkleGeo, mat.clone());
        sp.position.copy(worldPos);
        scene.add(sp);
        sparklePool.push({
          mesh: sp,
          vel: upNormal
            .clone()
            .multiplyScalar(0.9 + Math.random() * 1.1)
            .add(
              new THREE.Vector3(
                (Math.random() - 0.5) * 1.1,
                (Math.random() - 0.3) * 0.8,
                (Math.random() - 0.5) * 1.1
              )
            ),
          life: 1.0,
        });
      }
    };

    const registerClickable = (root: THREE.Object3D, stationIdx: number, isLanternSign = false) => {
      root.traverse((child) => {
        if (typeof child.userData.crystalClusterIndex === 'number') return;
        child.userData.stationIndex = stationIdx;
        if (isLanternSign) {
          child.userData.isLanternSign = true;
        }
      });
      clickableStationMeshes.push(root);
    };

    const hitSphereMat = new THREE.MeshBasicMaterial({ visible: false });

    STATION_STOPS.forEach((st) => {
      const alpha = THREE.MathUtils.degToRad(st.angleDeg);
      const stationGroup = new THREE.Group();
      setSphericalTransform(stationGroup, alpha, -0.105, 0);
      worldSpinner.add(stationGroup);

      const platformSlab = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.22, 1.05), stoneMat);
      platformSlab.position.set(0, 0.08, 0.22);
      platformSlab.receiveShadow = true;
      stationGroup.add(platformSlab);

      const winMat = new THREE.MeshStandardMaterial({
        color: 0xffc46b,
        emissive: 0xff9d2e,
        emissiveIntensity: 0.25,
        roughness: 0.3,
      });
      stationWindowMaterials.push(winMat);

      const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.92, 6), darkWoodMat);
      lampPole.position.set(0.88, 0.55, 0.55);
      stationGroup.add(lampPole);
      const lampBulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), winMat);
      lampBulb.position.set(0.88, 1.02, 0.55);
      stationGroup.add(lampBulb);

      if (st.slug === 'home') {
        const base = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72, 0.72), woodMat);
        base.position.set(0, 0.52, 0.05);
        stationGroup.add(base);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.05, 0.54, 4), roofRedMat);
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.15, 1, 0.78);
        roof.position.set(0, 1.14, 0.05);
        stationGroup.add(roof);

        const win1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.75), winMat);
        win1.position.set(-0.34, 0.56, 0.05);
        stationGroup.add(win1);
        const win2 = win1.clone();
        win2.position.x = 0.34;
        stationGroup.add(win2);

        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.18, 0.08), creamWallMat);
        signBoard.position.set(0, 1.44, 0.12);
        stationGroup.add(signBoard);
      } else if (st.slug === 'about') {
        const walls = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.85, 0.82), creamWallMat);
        walls.position.set(0, 0.58, 0.05);
        stationGroup.add(walls);

        const roof = new THREE.Mesh(new THREE.ConeGeometry(1.04, 0.65, 4), roofRedMat);
        roof.rotation.y = Math.PI / 4;
        roof.scale.set(1.1, 1, 0.85);
        roof.position.set(0, 1.32, 0.05);
        stationGroup.add(roof);

        const door = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.85), darkWoodMat);
        door.position.set(-0.22, 0.41, 0.05);
        stationGroup.add(door);

        const cottageWin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.28, 0.86), winMat);
        cottageWin.position.set(0.28, 0.62, 0.05);
        stationGroup.add(cottageWin);
      } else if (st.slug === 'education') {
        const hall = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.86, 0.78), roofRedMat);
        hall.position.set(0, 0.58, 0.02);
        stationGroup.add(hall);

        const portico = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.78, 0.28), creamWallMat);
        portico.position.set(0, 0.55, 0.46);
        stationGroup.add(portico);

        [-0.24, 0.24].forEach((cx) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.72, 8), creamWallMat);
          col.position.set(cx, 0.52, 0.62);
          stationGroup.add(col);
        });

        const clockTower = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.58, 0.42), creamWallMat);
        clockTower.position.set(0, 1.24, 0.05);
        stationGroup.add(clockTower);

        const clockFace = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.45, 12), winMat);
        clockFace.rotation.x = Math.PI / 2;
        clockFace.position.set(0, 1.28, 0.05);
        stationGroup.add(clockFace);

        [-0.56, 0.56].forEach((wx) => {
          const w = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.82), winMat);
          w.position.set(wx, 0.6, 0.02);
          stationGroup.add(w);
        });
      } else if (st.slug === 'experience') {
        const tower = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.55, 0.62), tealMat);
        tower.position.set(-0.68, 0.94, 0.0);
        stationGroup.add(tower);
        [0.55, 0.88, 1.21].forEach((wy) => {
          const band = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.11, 0.65), winMat);
          band.position.set(-0.68, wy, 0.0);
          stationGroup.add(band);
        });

        const labCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.42, 0.68, 12), stoneMat);
        labCyl.position.set(0.05, 0.52, 0.08);
        stationGroup.add(labCyl);
        const labDome = new THREE.Mesh(
          new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
          creamWallMat
        );
        labDome.position.set(0.05, 0.86, 0.08);
        stationGroup.add(labDome);
        const labPortal = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 8, 16), winMat);
        labPortal.position.set(0.05, 0.52, 0.48);
        stationGroup.add(labPortal);

        const subBox = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.56, 0.52), tealMat);
        subBox.position.set(0.74, 0.46, 0.06);
        stationGroup.add(subBox);
        const pylon = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.85, 4), steelMat);
        pylon.position.set(0.74, 1.14, 0.06);
        stationGroup.add(pylon);
        const cyanBeacon = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.09, 0),
          new THREE.MeshBasicMaterial({ color: 0x38e8ff })
        );
        cyanBeacon.position.set(0.74, 1.58, 0.06);
        stationGroup.add(cyanBeacon);
      } else if (st.slug === 'projects') {
        const pumpHall = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.82, 0.72), stoneMat);
        pumpHall.position.set(-0.38, 0.58, 0.05);
        stationGroup.add(pumpHall);

        const hallRoof = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.12, 0.8), tealMat);
        hallRoof.position.set(-0.38, 1.04, 0.05);
        stationGroup.add(hallRoof);

        const hallWin = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.75), winMat);
        hallWin.position.set(-0.38, 0.65, 0.05);
        stationGroup.add(hallWin);

        const silo = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 1.38, 12), creamWallMat);
        silo.position.set(0.58, 0.86, 0.04);
        stationGroup.add(silo);

        const siloCap = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.32, 12), roofRedMat);
        siloCap.position.set(0.58, 1.7, 0.04);
        stationGroup.add(siloCap);

        const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.96, 8), brassMat);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(0.12, 0.92, 0.05);
        stationGroup.add(pipe);
      } else if (st.slug === 'skills') {
        // Platform 5: Astronomical Geodesic Observatory + Tappable 7-Cluster Crystal Garden!
        const obsBase = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, 0.72, 10), creamWallMat);
        obsBase.position.set(0, 0.54, -0.08);
        stationGroup.add(obsBase);

        const obsDome = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 1), tealMat);
        obsDome.position.set(0, 0.96, -0.08);
        stationGroup.add(obsDome);

        const telescopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.68, 8), brassMat);
        telescopeTube.rotation.x = Math.PI / 4;
        telescopeTube.position.set(0, 1.28, 0.24);
        stationGroup.add(telescopeTube);

        const obsWin = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 1.15), winMat);
        obsWin.position.set(0, 0.55, -0.08);
        stationGroup.add(obsWin);

        // 7 Tappable Glowing Crystal Clusters arranged prominently around the Observatory & Trackside!
        SKILL_CRYSTAL_GROUPS.forEach((cg, idx) => {
          const cCol = new THREE.Color(cg.crystalColorHex);
          const cMat = new THREE.MeshStandardMaterial({
            color: cCol,
            emissive: cCol,
            emissiveIntensity: 0.58,
            roughness: 0.16,
            metalness: 0.2,
            flatShading: true,
          });
          crystalMatsByCluster.push(cMat);

          const clusterMeshes: THREE.Mesh[] = [];
          const clusterHolder = new THREE.Group();
          const spreadAngle = -1.25 + (idx / 6) * 2.5;
          // Place crystals prominently across front & sides of the Observatory so every spire is easy to tap!
          clusterHolder.position.set(
            Math.sin(spreadAngle) * 1.32,
            0.2,
            Math.cos(spreadAngle) * 0.62 + 0.26
          );
          stationGroup.add(clusterHolder);
          crystalHoldersByCluster.push(clusterHolder);

          for (let s = 0; s < 3; s++) {
            const h = 0.48 + (s === 1 ? 0.28 : 0);
            const shard = new THREE.Mesh(new THREE.ConeGeometry(0.115, h, 5), cMat);
            shard.position.set((s - 1) * 0.13, h / 2, (s % 2) * 0.07);
            shard.rotation.z = (s - 1) * 0.22;
            shard.userData.crystalClusterIndex = idx;
            clusterHolder.add(shard);
            clusterMeshes.push(shard);
            clickableCrystalMeshes.push(shard);
          }

          // Generous invisible touch/click collider sphere around each crystal cluster
          const hitSphere = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 8), hitSphereMat);
          hitSphere.position.y = 0.35;
          hitSphere.userData.crystalClusterIndex = idx;
          clusterHolder.add(hitSphere);
          clickableCrystalMeshes.push(hitSphere);
        });

        const crystalGardenHintAnchor = new THREE.Object3D();
        crystalGardenHintAnchor.position.set(-1.15, 1.05, 0.45);
        stationGroup.add(crystalGardenHintAnchor);
        stationAnchors.push({
          text: '💎 Tap crystals to light',
          stationIndex: st.index,
          anchor: crystalGardenHintAnchor,
          isCrystalHint: true,
        });
      } else if (st.slug === 'achievements') {
        const podiumBase = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.22, 0.85), creamWallMat);
        podiumBase.position.set(0, 0.28, 0.04);
        stationGroup.add(podiumBase);

        [
          [-0.52, -0.26],
          [0.52, -0.26],
          [-0.52, 0.32],
          [0.52, 0.32],
        ].forEach(([cx, cz]) => {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.78, 8), creamWallMat);
          col.position.set(cx, 0.78, cz);
          stationGroup.add(col);
        });

        const pediment = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.42, 4), creamWallMat);
        pediment.rotation.y = Math.PI / 4;
        pediment.scale.set(1.15, 1, 0.72);
        pediment.position.set(0, 1.36, 0.04);
        stationGroup.add(pediment);

        trophyTopMesh = new THREE.Group();
        trophyTopMesh.position.set(0, 1.72, 0.04);
        const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.18, 8), brassMat);
        trophyTopMesh.add(cupStem);
        const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.09, 0.24, 10), brassMat);
        cupBowl.position.y = 0.18;
        trophyTopMesh.add(cupBowl);
        stationGroup.add(trophyTopMesh);
      } else if (st.slug === 'gallery') {
        const museum = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.88, 0.78), creamWallMat);
        museum.position.set(0, 0.62, 0.04);
        stationGroup.add(museum);

        [-0.45, 0.05, 0.55].forEach((sx) => {
          const saw = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.34, 4), tealMat);
          saw.rotation.y = Math.PI / 4;
          saw.position.set(sx, 1.22, 0.04);
          stationGroup.add(saw);
        });

        const frameColors = [0x38e8ff, 0xc084fc, 0xffb347];
        frameColors.forEach((hex, idx) => {
          const art = new THREE.Mesh(
            new THREE.BoxGeometry(0.32, 0.28, 0.05),
            new THREE.MeshStandardMaterial({
              color: hex,
              emissive: hex,
              emissiveIntensity: 0.35,
            })
          );
          art.position.set((idx - 1) * 0.46, 0.64, 0.44);
          stationGroup.add(art);
        });
      } else if (st.slug === 'contact') {
        // Platform 8: Post Office + Prominent Mail Biplane Runway + Lantern Hill!
        const postOffice = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.84, 0.74), creamWallMat);
        postOffice.position.set(-0.36, 0.6, 0.0);
        stationGroup.add(postOffice);

        const poRoof = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.56, 4), roofRedMat);
        poRoof.rotation.y = Math.PI / 4;
        poRoof.scale.set(1.05, 1, 0.8);
        poRoof.position.set(-0.36, 1.28, 0.0);
        stationGroup.add(poRoof);

        const poWin = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.78), winMat);
        poWin.position.set(-0.54, 0.62, 0.0);
        stationGroup.add(poWin);

        const redPostbox = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.34, 8), roofRedMat);
        redPostbox.position.set(0.08, 0.35, 0.46);
        stationGroup.add(redPostbox);

        const portalArch = new THREE.Mesh(
          new THREE.TorusGeometry(0.26, 0.035, 8, 18, Math.PI),
          new THREE.MeshBasicMaterial({ color: 0x38e8ff })
        );
        portalArch.position.set(0.32, 0.2, 0.38);
        stationGroup.add(portalArch);

        // Prominent Vintage Mail Biplane ready for takeoff!
        mailPlaneGroup = new THREE.Group();
        mailPlaneGroup.position.set(0.76, 0.38, 0.26);
        mailPlaneGroup.scale.setScalar(1.22);
        const fuselage = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.17, 0.17), roofRedMat);
        mailPlaneGroup.add(fuselage);
        const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.04), roofRedMat);
        tailFin.position.set(-0.24, 0.12, 0);
        mailPlaneGroup.add(tailFin);
        const wingTop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.032, 0.72), creamWallMat);
        wingTop.position.set(0.05, 0.14, 0);
        mailPlaneGroup.add(wingTop);
        const wingBot = wingTop.clone();
        wingBot.position.y = -0.04;
        mailPlaneGroup.add(wingBot);
        mailPropeller = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.3, 0.045), brassMat);
        mailPropeller.position.set(0.3, 0.02, 0);
        mailPlaneGroup.add(mailPropeller);
        stationGroup.add(mailPlaneGroup);

        // Wooden "Leave a lantern" Billboard Sign
        const signGroup = new THREE.Group();
        signGroup.position.set(-1.32, 0.42, -0.35);
        const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.65, 6), darkWoodMat);
        postL.position.x = -0.28;
        signGroup.add(postL);
        const postR = postL.clone();
        postR.position.x = 0.28;
        signGroup.add(postR);
        const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.06), creamWallMat);
        board.position.y = 0.14;
        signGroup.add(board);
        stationGroup.add(signGroup);
        registerClickable(signGroup, st.index, true);

        const signAnchor = new THREE.Object3D();
        signAnchor.position.set(0, 0.46, 0);
        signGroup.add(signAnchor);
        stationAnchors.push({
          text: '✨ Leave a lantern',
          stationIndex: st.index,
          anchor: signAnchor,
          isLanternSign: true,
        });

        // Lantern Hill floating glowing golden sky-lanterns!
        lanternHillRoot = new THREE.Group();
        lanternHillRoot.position.set(-1.55, 0.55, -0.68);
        stationGroup.add(lanternHillRoot);

        const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffd269 });
        for (let l = 0; l < 28; l++) {
          const lMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.058, 0.15, 7), lanternMat);
          const lx = (Math.random() - 0.5) * 1.75;
          const ly = 0.35 + Math.random() * 1.85;
          const lz = (Math.random() - 0.5) * 1.3;
          lMesh.position.set(lx, ly, lz);
          lanternHillRoot.add(lMesh);
          lanternHillMeshes.push({ mesh: lMesh, phase: l * 0.9, baseY: ly });
        }
      }

      registerClickable(stationGroup, st.index);

      const labelAnchor = new THREE.Object3D();
      labelAnchor.position.set(0, 1.85, 0);
      stationGroup.add(labelAnchor);
      stationAnchors.push({
        text: st.name,
        stationIndex: st.index,
        anchor: labelAnchor,
      });

      st.subLabels?.forEach((sub) => {
        const subAnchor = new THREE.Object3D();
        setSphericalTransform(
          subAnchor,
          THREE.MathUtils.degToRad(st.angleDeg + sub.offsetAngleDeg),
          -0.12,
          sub.heightOffset
        );
        worldSpinner.add(subAnchor);
        stationAnchors.push({
          text: sub.text,
          stationIndex: st.index,
          anchor: subAnchor,
          isSub: true,
        });
      });
    });

    // =========================================================================
    // 5. 3-CAR VINTAGE MIDNIGHT EXPRESS TRAIN + SIDE-VIEW-ONLY SMOKE PUFFS
    // =========================================================================
    const trainCar1 = new THREE.Group();
    const trainCar2 = new THREE.Group();
    const trainCar3 = new THREE.Group();
    worldSpinner.add(trainCar1, trainCar2, trainCar3);

    const locoBodyMat = new THREE.MeshStandardMaterial({ color: 0xb5382e, roughness: 0.5, flatShading: true });
    const ironDarkMat = new THREE.MeshStandardMaterial({ color: 0x202236, roughness: 0.6, metalness: 0.4 });
    const trainGlowMat = new THREE.MeshBasicMaterial({ color: 0xffcf70 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.14, 0.46), ironDarkMat);
    chassis.position.y = 0.18;
    trainCar1.add(chassis);

    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.62, 12), ironDarkMat);
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(0.16, 0.36, 0);
    trainCar1.add(boiler);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.46), locoBodyMat);
    cab.position.set(-0.28, 0.44, 0);
    trainCar1.add(cab);

    const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.06, 0.52), brassMat);
    cabRoof.position.set(-0.28, 0.68, 0);
    trainCar1.add(cabRoof);

    const cabWin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.48), trainGlowMat);
    cabWin.position.set(-0.28, 0.49, 0);
    trainCar1.add(cabWin);

    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.055, 0.28, 8), ironDarkMat);
    chimney.position.set(0.34, 0.58, 0);
    trainCar1.add(chimney);

    const headlamp = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.06, 10), trainGlowMat);
    headlamp.rotation.z = Math.PI / 2;
    headlamp.position.set(0.49, 0.38, 0);
    trainCar1.add(headlamp);

    // Volumetric Headlamp Cone (strictly hidden in Driver's Cab View so it never creates a foggy ring!)
    const beamCone = new THREE.Mesh(
      new THREE.ConeGeometry(0.36, 1.35, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xffe29a,
        transparent: true,
        opacity: 0.13,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beamCone.rotation.z = Math.PI / 2;
    beamCone.position.set(1.15, 0.34, 0);
    trainCar1.add(beamCone);

    const chimneyTipAnchor = new THREE.Object3D();
    chimneyTipAnchor.position.set(0.34, 0.74, 0);
    trainCar1.add(chimneyTipAnchor);

    const addWheels = (carGroup: THREE.Group, offsets: number[]) => {
      offsets.forEach((wx) => {
        [-0.23, 0.23].forEach((wz) => {
          const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 10), brassMat);
          wh.rotation.x = Math.PI / 2;
          wh.position.set(wx, 0.12, wz);
          carGroup.add(wh);
        });
      });
    };
    addWheels(trainCar1, [-0.3, 0.04, 0.34]);

    const wagonBase = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.32, 0.44), woodMat);
    wagonBase.position.y = 0.29;
    trainCar2.add(wagonBase);
    const oreCrate = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), brassMat);
    oreCrate.position.set(0, 0.5, 0);
    trainCar2.add(oreCrate);
    addWheels(trainCar2, [-0.22, 0.22]);

    const coachBody = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.44, 0.46), tealMat);
    coachBody.position.y = 0.36;
    trainCar3.add(coachBody);
    const coachRoof = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.07, 0.5), creamWallMat);
    coachRoof.position.y = 0.61;
    trainCar3.add(coachRoof);
    [-0.26, 0, 0.26].forEach((wx) => {
      const cw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.48), trainGlowMat);
      cw.position.set(wx, 0.4, 0);
      trainCar3.add(cw);
    });
    addWheels(trainCar3, [-0.28, 0.28]);

    interface SmokePuff {
      mesh: THREE.Mesh;
      vel: THREE.Vector3;
      life: number;
    }
    const smokePool: SmokePuff[] = [];
    const smokeGeo = new THREE.IcosahedronGeometry(0.09, 0);
    const smokeMatTemplate = new THREE.MeshStandardMaterial({
      color: 0xd9d4ec,
      roughness: 0.9,
      flatShading: true,
      transparent: true,
      opacity: 0.75,
    });

    // =========================================================================
    // 6. RAYCAST TAPPING ON 3D CRYSTALS, STATION BUILDINGS & LANTERN SIGN
    // =========================================================================
    const raycaster = new THREE.Raycaster();
    const pointerDownPos = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      if (!stateRef.current.enteredWorld) return;
      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);
      const crystalHit = raycaster.intersectObjects(clickableCrystalMeshes, false);
      if (crystalHit.length > 0) {
        renderer.domElement.style.cursor = 'pointer';
        return;
      }
      const buildingHit = raycaster.intersectObjects(clickableStationMeshes, true);
      renderer.domElement.style.cursor = buildingHit.length > 0 ? 'pointer' : 'grab';
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos.x = e.clientX;
      pointerDownPos.y = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!stateRef.current.enteredWorld) return;
      const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moved > 7) return;

      const rect = renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      raycaster.setFromCamera(ndc, camera);

      // 1. Check Direct 3D Crystal Garden Taps FIRST!
      const crystalHits = raycaster.intersectObjects(clickableCrystalMeshes, false);
      if (crystalHits.length > 0) {
        const cIdx = crystalHits[0].object.userData.crystalClusterIndex;
        if (typeof cIdx === 'number') {
          const holder = crystalHoldersByCluster[cIdx];
          if (holder) {
            const wp = new THREE.Vector3();
            holder.getWorldPosition(wp);
            spawnSparklesAt(wp, SKILL_CRYSTAL_GROUPS[cIdx]?.crystalColorHex ?? '#38e8ff', 14);
          }
          callbacksRef.current.onSelectCrystalFrom3D(cIdx);
          return;
        }
      }

      // 2. Check 3D Station Buildings & Wooden Lantern Billboard
      const hits = raycaster.intersectObjects(clickableStationMeshes, true);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        if (hitObj.userData.isLanternSign) {
          callbacksRef.current.onOpenLanternComposerFrom3D();
          return;
        }
        if (typeof hitObj.userData.stationIndex === 'number') {
          callbacksRef.current.onSelectStationFrom3D(hitObj.userData.stationIndex);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // =========================================================================
    // 7. PROJECTED 3D FLOATING PILL LABELS
    // =========================================================================
    const labelDomNodes: HTMLButtonElement[] = [];
    const labelsHost = labelsContainerRef.current;
    if (labelsHost) {
      labelsHost.innerHTML = '';
      stationAnchors.forEach((item) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `planet-3d-pill ${item.isSub ? 'is-sub-pill' : ''} ${
          item.isLanternSign ? 'is-lantern-pill' : ''
        } ${item.isCrystalHint ? 'is-crystal-pill' : ''}`;
        btn.textContent = item.text;
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
        btn.style.transform = 'translate3d(-9999px, -9999px, 0)';
        btn.addEventListener('click', (ev) => {
          ev.stopPropagation();
          if (item.isLanternSign) {
            callbacksRef.current.onOpenLanternComposerFrom3D();
          } else if (item.isCrystalHint) {
            const nextC = ((stateRef.current.activeCrystalCluster ?? 0) + 1) % SKILL_CRYSTAL_GROUPS.length;
            const holder = crystalHoldersByCluster[nextC];
            if (holder) {
              const wp = new THREE.Vector3();
              holder.getWorldPosition(wp);
              spawnSparklesAt(wp, SKILL_CRYSTAL_GROUPS[nextC]?.crystalColorHex ?? '#38e8ff', 14);
            }
            callbacksRef.current.onSelectCrystalFrom3D(nextC);
          } else {
            callbacksRef.current.onSelectStationFrom3D(item.stationIndex);
          }
        });
        labelsHost.appendChild(btn);
        labelDomNodes.push(btn);
      });
    }

    // =========================================================================
    // 8. ANIMATION LOOP: 45/55 FRAMING, CAB SMOKE-FREE VIEW, WHOLE PLANET, PLANE & LANTERNS
    // =========================================================================
    const initStop = STATION_STOPS[stateRef.current.activeStationIndex] ?? STATION_STOPS[0];
    let trainAngle = THREE.MathUtils.degToRad(initStop.angleDeg);
    let worldRoll = trainAngle;
    let wasInTransit = false;
    let smokeTimer = 0;

    let planeFlightTime = -1;
    let planeSparkleTimer = 0;
    let lastPlaneTrigger = stateRef.current.mailPlaneFlightTrigger;

    let risingLanternTime = -1;
    let lastLanternCount = stateRef.current.lanternCount;
    let risingLanternMesh: THREE.Mesh | null = null;
    if (lanternHillRoot) {
      risingLanternMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.085, 0.22, 8),
        new THREE.MeshBasicMaterial({ color: 0xffe48f })
      );
      risingLanternMesh.visible = false;
      lanternHillRoot.add(risingLanternMesh);
    }

    // Smooth camera framing glide timer (allows free mouse-wheel zoom once settled!)
    let cameraGlideTimer = 1.2;
    let prevCamStateKey = '';

    const clock = new THREE.Clock();
    let animId = 0;

    renderer.render(scene, camera);
    callbacksRef.current.onReady();

    const desiredCamPos = new THREE.Vector3();
    const desiredCamTarget = new THREE.Vector3();
    const tempWorldPos = new THREE.Vector3();
    const planetCenter = new THREE.Vector3(0, 0, 0);

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();
      const st = stateRef.current;

      const camStateKey = `${st.enteredWorld}-${st.activeStationIndex}-${st.cardOpen}-${st.driversCab}-${st.wholePlanetView}`;
      if (camStateKey !== prevCamStateKey) {
        prevCamStateKey = camStateKey;
        cameraGlideTimer = 1.25;
      }
      if (cameraGlideTimer > 0) {
        cameraGlideTimer = Math.max(0, cameraGlideTimer - dt);
      }

      // Trigger soaring 3D Mail Biplane flight when user sends a mail!
      if (st.mailPlaneFlightTrigger !== lastPlaneTrigger) {
        lastPlaneTrigger = st.mailPlaneFlightTrigger;
        planeFlightTime = 0;
        planeSparkleTimer = 0;
      }

      // Trigger rising glowing 3D Sky-Lantern when user leaves a lantern!
      if (st.lanternCount > lastLanternCount) {
        lastLanternCount = st.lanternCount;
        risingLanternTime = 0;
        if (risingLanternMesh) {
          risingLanternMesh.visible = true;
          risingLanternMesh.position.set(0.15, 0.1, 0.25);
          const wp = new THREE.Vector3();
          risingLanternMesh.getWorldPosition(wp);
          spawnSparklesAt(wp, 0xffd269, 16);
        }
      }

      // 1. Train & Planet Kinematics
      const targetStop = STATION_STOPS[st.activeStationIndex] ?? STATION_STOPS[0];
      const targetAngle = THREE.MathUtils.degToRad(targetStop.angleDeg);

      if (!st.enteredWorld) {
        worldRoll = (worldRoll + dt * 0.16) % (Math.PI * 2);
        trainAngle = worldRoll;
      } else if (st.wholePlanetView) {
        // Gentle orbital rotation in Whole-Planet Zoom View
        worldRoll = (worldRoll + dt * 0.11) % (Math.PI * 2);
        const delta = shortestAngleDelta(trainAngle, targetAngle);
        if (Math.abs(delta) > 0.01) {
          trainAngle = (trainAngle + Math.sign(delta) * Math.min(Math.abs(delta), dt * 2.0) + Math.PI * 2) % (Math.PI * 2);
        }
        if (wasInTransit) {
          wasInTransit = false;
          callbacksRef.current.onTransitStateChange(false);
        }
      } else {
        const delta = shortestAngleDelta(trainAngle, targetAngle);
        const absDelta = Math.abs(delta);
        const inTransitNow = absDelta > 0.012;

        if (inTransitNow !== wasInTransit) {
          wasInTransit = inTransitNow;
          callbacksRef.current.onTransitStateChange(inTransitNow);
        }

        if (inTransitNow) {
          const maxStep = dt * 2.25;
          const step =
            Math.sign(delta) *
            Math.min(absDelta, Math.max(absDelta * 4.5 * dt, Math.min(maxStep, absDelta)));
          trainAngle = (trainAngle + step + Math.PI * 2) % (Math.PI * 2);
        } else {
          trainAngle = targetAngle;
        }

        const rollDelta = shortestAngleDelta(worldRoll, trainAngle);
        worldRoll = (worldRoll + rollDelta * Math.min(1, dt * 6.5) + Math.PI * 2) % (Math.PI * 2);
      }

      worldSpinner.rotation.z = worldRoll;

      setSphericalTransform(trainCar1, trainAngle + 0.03, 0, 0.06);
      setSphericalTransform(trainCar2, trainAngle - 0.055, 0, 0.06);
      setSphericalTransform(trainCar3, trainAngle - 0.145, 0, 0.06);

      // 2. Smoke Puffs & Headlamp Beam Cone:
      // STRICTLY DISABLED / HIDDEN IN DRIVER'S CAB VIEW so cab windshield is 100% crystal clear,
      // while 100% PRESERVED IN NORMAL SIDE VIEW!
      beamCone.visible = !st.driversCab;

      if (!st.driversCab) {
        smokeTimer += dt;
        const puffInterval = wasInTransit ? 0.11 : 0.34;
        if (smokeTimer >= puffInterval && smokePool.length < 36) {
          smokeTimer = 0;
          chimneyTipAnchor.getWorldPosition(tempWorldPos);
          const puffMat = smokeMatTemplate.clone();
          const puff = new THREE.Mesh(smokeGeo, puffMat);
          puff.position.copy(tempWorldPos);
          const outward = tempWorldPos.clone().normalize();
          scene.add(puff);
          smokePool.push({
            mesh: puff,
            vel: outward
              .multiplyScalar(0.85 + Math.random() * 0.45)
              .add(new THREE.Vector3((Math.random() - 0.5) * 0.25, 0.2, (Math.random() - 0.5) * 0.25)),
            life: 1.0,
          });
        }
      }

      for (let i = smokePool.length - 1; i >= 0; i--) {
        const sp = smokePool[i];
        sp.mesh.visible = !st.driversCab;
        sp.life -= dt * (st.driversCab ? 2.5 : 0.62);
        if (sp.life <= 0) {
          scene.remove(sp.mesh);
          (sp.mesh.material as THREE.Material).dispose();
          smokePool.splice(i, 1);
          continue;
        }
        sp.mesh.position.addScaledVector(sp.vel, dt);
        const s = 1 + (1 - sp.life) * 2.1;
        sp.mesh.scale.setScalar(s);
        sp.mesh.rotation.x += dt * 1.1;
        sp.mesh.rotation.y += dt * 0.9;
        (sp.mesh.material as THREE.MeshStandardMaterial).opacity = sp.life * 0.65;
      }

      // Update Sparkle Bursts (Crystal taps, Lantern launch, Mail Plane contrail)
      for (let i = sparklePool.length - 1; i >= 0; i--) {
        const sp = sparklePool[i];
        sp.life -= dt * 0.95;
        if (sp.life <= 0) {
          scene.remove(sp.mesh);
          (sp.mesh.material as THREE.Material).dispose();
          sparklePool.splice(i, 1);
          continue;
        }
        sp.mesh.position.addScaledVector(sp.vel, dt);
        sp.mesh.rotation.y += dt * 4;
        sp.mesh.scale.setScalar(sp.life * 1.25);
        (sp.mesh.material as THREE.MeshBasicMaterial).opacity = sp.life;
      }

      // 3. Clouds, Windows, Interactive Crystals, Trophy, Rising Lantern & Soaring Mail Biplane
      cloudClusters.forEach((c) => {
        const a = c.baseAlpha + elapsed * c.speed;
        setSphericalTransform(c.group, a, c.beta, 3.35);
      });

      stationWindowMaterials.forEach((mat, idx) => {
        const isAwake = idx === st.activeStationIndex || st.visitedStations.includes(idx);
        const targetEmissive = idx === st.activeStationIndex ? 1.35 : isAwake ? 0.85 : 0.14;
        mat.emissiveIntensity += (targetEmissive - mat.emissiveIntensity) * 0.08;
      });

      crystalMatsByCluster.forEach((cMat, idx) => {
        const isSelected = st.activeCrystalCluster === idx;
        const targetInt = isSelected ? 2.6 : 0.55 + 0.18 * Math.sin(elapsed * 2.2 + idx);
        cMat.emissiveIntensity += (targetInt - cMat.emissiveIntensity) * 0.12;
        const meshes = crystalMeshesByCluster[idx];
        if (meshes) {
          const targetScale = isSelected ? 1.44 + 0.08 * Math.sin(elapsed * 6) : 1.0;
          meshes.forEach((m) => {
            m.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.14);
          });
        }
      });

      if (trophyTopMesh) {
        trophyTopMesh.rotation.y = elapsed * 1.2;
      }

      lanternHillMeshes.forEach((item, idx) => {
        item.mesh.visible = idx < Math.min(28, st.lanternCount + 14);
        item.mesh.position.y = item.baseY + Math.sin(elapsed * 1.5 + item.phase) * 0.12;
      });

      if (risingLanternMesh && risingLanternTime >= 0) {
        risingLanternTime += dt;
        risingLanternMesh.position.y = 0.15 + risingLanternTime * 0.72;
        risingLanternMesh.position.x = Math.sin(risingLanternTime * 2.2) * 0.25;
        if (risingLanternTime > 3.6) {
          risingLanternTime = -1;
          risingLanternMesh.visible = false;
        }
      }

      // Dramatic Soaring Mail Biplane Fly-Out across the Sky when Mail is Sent!
      if (mailPlaneGroup && mailPropeller) {
        if (planeFlightTime >= 0) {
          planeFlightTime += dt;
          mailPropeller.rotation.x += dt * 38;
          const t = planeFlightTime;
          const duration = 5.4;
          if (t < duration) {
            const u = t / duration; // 0 -> 1
            // Wide sweeping 3D flight path: taxi forward, soar high above roof & across left sky, bank smoothly back to runway!
            const loopAngle = u * Math.PI * 2;
            const altitude = Math.sin(u * Math.PI) * 2.85;
            mailPlaneGroup.position.set(
              0.76 - Math.sin(loopAngle) * 2.35,
              0.38 + altitude,
              0.26 + (1 - Math.cos(loopAngle)) * 1.05
            );
            mailPlaneGroup.rotation.y = -loopAngle + Math.PI * 0.5;
            mailPlaneGroup.rotation.z = Math.sin(u * Math.PI) * 0.32;
            mailPlaneGroup.rotation.x = Math.cos(u * Math.PI) * 0.22;

            planeSparkleTimer += dt;
            if (planeSparkleTimer >= 0.08) {
              planeSparkleTimer = 0;
              const wp = new THREE.Vector3();
              mailPlaneGroup.getWorldPosition(wp);
              spawnSparklesAt(wp, 0xffd269, 2);
            }
          } else {
            planeFlightTime = -1;
            mailPlaneGroup.position.set(0.76, 0.38, 0.26);
            mailPlaneGroup.rotation.set(0, 0, 0);
          }
        } else {
          mailPropeller.rotation.x += dt * 2.8;
        }
      }

      // 4. Camera Choreography:
      // - Whole Planet Zoom View: full 360° miniature globe centered at (0,0,0)!
      // - Driver's Cab View: crystal-clear unobstructed first-person view down the curved tracks!
      // - 55% Card / 45% Train Side View: shifts target right by xShift = 2.45 so the train & building sit squarely centered in the left 45% viewport!
      const isDesktop = container.clientWidth >= 960;
      if (!st.enteredWorld) {
        controls.enabled = false;
        desiredCamPos.set(0, PLANET_RADIUS + 4.8, 12.6);
        desiredCamTarget.set(0, PLANET_RADIUS - 0.4, 0);
        camera.position.lerp(desiredCamPos, 0.04);
        controls.target.lerp(desiredCamTarget, 0.04);
        camera.lookAt(controls.target);
      } else if (st.wholePlanetView) {
        controls.enabled = true;
        desiredCamTarget.set(0, 0, 0);
        controls.target.lerp(desiredCamTarget, 0.07);
        if (cameraGlideTimer > 0) {
          desiredCamPos.set(0, 4.2, 33.5);
          camera.position.lerp(desiredCamPos, 0.07);
        }
        controls.update();
      } else if (st.driversCab) {
        controls.enabled = false;
        trainCar1.getWorldPosition(tempWorldPos);
        const upDir = tempWorldPos.clone().normalize();
        const fwdWorld = new THREE.Vector3(1, 0, 0).applyQuaternion(
          trainCar1.getWorldQuaternion(new THREE.Quaternion())
        );
        // Position camera cleanly ahead of the chimney & cab roof looking forward down the curved rails!
        desiredCamPos
          .copy(tempWorldPos)
          .addScaledVector(upDir, 0.88)
          .addScaledVector(fwdWorld, 0.48);
        desiredCamTarget
          .copy(tempWorldPos)
          .addScaledVector(fwdWorld, 4.2)
          .addScaledVector(upDir, 0.08);
        camera.position.lerp(desiredCamPos, 0.14);
        controls.target.lerp(desiredCamTarget, 0.14);
        camera.lookAt(controls.target);
      } else if (wasInTransit) {
        controls.enabled = false;
        const xShift = isDesktop && st.cardOpen ? 1.95 : 0.0;
        desiredCamPos.set(xShift - 1.55, PLANET_RADIUS + 3.3, 8.1);
        desiredCamTarget.set(xShift + 0.12, PLANET_RADIUS + 0.72, -0.5);
        camera.position.lerp(desiredCamPos, 0.07);
        controls.target.lerp(desiredCamTarget, 0.08);
        camera.lookAt(controls.target);
      } else {
        controls.enabled = true;
        // Shift target right by 1.95 on desktop so the 3D train & station center cleanly inside the left 55% window!
        const xShift = isDesktop && st.cardOpen ? 1.95 : 0.0;
        desiredCamTarget.set(xShift, PLANET_RADIUS + 0.8, -0.55);
        controls.target.lerp(desiredCamTarget, 0.07);

        if (cameraGlideTimer > 0) {
          desiredCamPos.set(xShift - 0.9, PLANET_RADIUS + 3.05, 7.85);
          camera.position.lerp(desiredCamPos, 0.07);
        }
        controls.update();
      }

      // 5. Project 3D Floating Pill Labels
      if (labelDomNodes.length === stationAnchors.length) {
        const w = container.clientWidth;
        const h = container.clientHeight;
        const camDir = new THREE.Vector3();

        stationAnchors.forEach((item, idx) => {
          const dom = labelDomNodes[idx];
          if (!dom) return;

          if (st.driversCab && (item.isSub || item.isCrystalHint)) {
            dom.style.transform = 'translate3d(-9999px, -9999px, 0)';
            dom.style.opacity = '0';
            dom.style.pointerEvents = 'none';
            return;
          }

          item.anchor.getWorldPosition(tempWorldPos);
          const surfNormal = tempWorldPos.clone().sub(planetCenter).normalize();
          camDir.copy(camera.position).sub(tempWorldPos).normalize();
          const facing = surfNormal.dot(camDir);

          const nearActive = item.stationIndex === st.activeStationIndex;
          const showSub = !item.isSub || nearActive || !st.enteredWorld || st.wholePlanetView;
          const showLantern =
            !item.isLanternSign || (st.enteredWorld && (st.activeStationIndex === 8 || st.wholePlanetView));
          const showCrystalHint =
            !item.isCrystalHint || (st.enteredWorld && st.activeStationIndex === 5 && !st.wholePlanetView);

          if (facing > 0.02 && showSub && showLantern && showCrystalHint) {
            const projected = tempWorldPos.clone().project(camera);
            if (projected.z < 1) {
              const sx = (projected.x * 0.5 + 0.5) * w;
              const sy = (-projected.y * 0.5 + 0.5) * h;
              // Hide projected pills that drift behind the right 45% Information Card on desktop
              const underRightCard =
                isDesktop && st.enteredWorld && st.cardOpen && !st.wholePlanetView && !st.driversCab && sx > w * 0.54;

              if (!underRightCard) {
                dom.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
                dom.style.opacity = nearActive || st.wholePlanetView ? '1' : '0.84';
                dom.style.pointerEvents = st.enteredWorld ? 'auto' : 'none';
                dom.dataset.active = nearActive ? 'true' : 'false';
                return;
              }
            }
          }

          dom.style.transform = 'translate3d(-9999px, -9999px, 0)';
          dom.style.opacity = '0';
          dom.style.pointerEvents = 'none';
        });
      }

      renderer.render(scene, camera);
    };

    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(container.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [labelsContainerRef]);

  return <div ref={mountRef} className="planet-canvas-host" />;
};
