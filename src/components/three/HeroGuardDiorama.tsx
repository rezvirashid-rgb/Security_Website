"use client";

import { useCallback, useMemo } from "react";
import * as THREE from "three";
import type { Dictionary } from "@/i18n/dictionaries";
import { ThreeViewport, type SceneHotspot, type ThreeSceneController } from "./ThreeViewport";

function createGuardFigure(shirtColor: number, vestColor: number, isFemale = false) {
  const g = new THREE.Group();
  const navy = new THREE.MeshStandardMaterial({ color: 0x13223d, roughness: 0.7 });
  const shirt = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65 });
  const skin = new THREE.MeshStandardMaterial({ color: 0xb98562, roughness: 0.6 });
  const vest = new THREE.MeshStandardMaterial({
    color: vestColor,
    emissive: 0x3a4a00,
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });

  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.85, 10), navy);
  legs.position.y = 0.42;
  legs.castShadow = true;
  g.add(legs);

  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(isFemale ? 0.19 : 0.22, 0.18, 0.65, 10),
    shirt,
  );
  torso.position.y = 1.15;
  torso.castShadow = true;
  g.add(torso);

  const vestBand = new THREE.Mesh(new THREE.CylinderGeometry(0.225, 0.205, 0.22, 10), vest);
  vestBand.position.y = 1.14;
  g.add(vestBand);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), skin);
  head.position.y = 1.66;
  head.castShadow = true;
  g.add(head);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.1, 12), navy);
  cap.position.y = 1.79;
  g.add(cap);

  return { group: g, vestMat: vest };
}

export function HeroGuardDiorama({ d }: { d: Dictionary }) {
  const hd = d.threeD.heroDiorama;
  const labels = d.threeD.controls;

  const hotspots = useMemo<SceneHotspot[]>(
    () => [
      { id: "boom", position: [0.4, 1.35, 1.5], label: hd.hotspots.boom.label, detail: hd.hotspots.boom.detail },
      { id: "booth", position: [-2.4, 2.5, -0.4], label: hd.hotspots.booth.label, detail: hd.hotspots.booth.detail },
      { id: "femaleLane", position: [3.1, 1.8, -0.3], label: hd.hotspots.femaleLane.label, detail: hd.hotspots.femaleLane.detail },
      { id: "mast", position: [-3.4, 4.1, -2.1], label: hd.hotspots.mast.label, detail: hd.hotspots.mast.detail },
    ],
    [hd],
  );

  const buildScene = useCallback(
    (scene: THREE.Scene, initialNight: boolean): ThreeSceneController => {
      scene.background = new THREE.Color(initialNight ? 0x070e20 : 0xdbe9f4);
      scene.fog = new THREE.Fog(initialNight ? 0x070e20 : 0xdbe9f4, 16, 42);

      const hemi = new THREE.HemisphereLight(0xffffff, 0x3b4856, initialNight ? 0.35 : 0.9);
      scene.add(hemi);

      const sun = new THREE.DirectionalLight(0xfff4d6, initialNight ? 0.25 : 1.4);
      sun.position.set(7, 12, 8);
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.near = 1;
      sun.shadow.camera.far = 35;
      sun.shadow.camera.left = -8;
      sun.shadow.camera.right = 8;
      sun.shadow.camera.top = 8;
      sun.shadow.camera.bottom = -8;
      scene.add(sun);

      // Night floodlight & booth interior light
      const flood = new THREE.PointLight(0xffd27d, initialNight ? 4.5 : 0, 14, 1.6);
      flood.position.set(-3.2, 4.0, -1.5);
      scene.add(flood);

      const boothLight = new THREE.PointLight(0x9be7c4, initialNight ? 2.2 : 0, 6, 1.8);
      boothLight.position.set(-2.4, 1.9, -0.3);
      scene.add(boothLight);

      // Ground & driveway apron
      const ground = new THREE.Mesh(
        new THREE.BoxGeometry(11, 0.4, 8),
        new THREE.MeshStandardMaterial({ color: 0x3b434d, roughness: 0.92 }),
      );
      ground.position.y = -0.2;
      ground.receiveShadow = true;
      scene.add(ground);

      const roadMarkingMat = new THREE.MeshStandardMaterial({ color: 0xe8e5dc, roughness: 0.8 });
      for (let z = -2.8; z <= 2.8; z += 1.4) {
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.7), roadMarkingMat);
        stripe.position.set(0.3, 0.01, z);
        scene.add(stripe);
      }

      // Perimeter wall (left & right)
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xe8e3d9, roughness: 0.85 });
      const wallCapMat = new THREE.MeshStandardMaterial({ color: 0x0a5c45, roughness: 0.6 });
      const leftWall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 0.45), wallMat);
      leftWall.position.set(-4.1, 1.1, -2.0);
      leftWall.castShadow = true;
      leftWall.receiveShadow = true;
      scene.add(leftWall);

      const rightWall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.2, 0.45), wallMat);
      rightWall.position.set(3.9, 1.1, -2.0);
      rightWall.castShadow = true;
      rightWall.receiveShadow = true;
      scene.add(rightWall);

      // Guard Booth
      const boothBody = new THREE.Mesh(
        new THREE.BoxGeometry(2.0, 2.3, 2.0),
        new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.75 }),
      );
      boothBody.position.set(-2.4, 1.15, -0.4);
      boothBody.castShadow = true;
      boothBody.receiveShadow = true;
      scene.add(boothBody);

      const boothRoof = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.22, 2.35), wallCapMat);
      boothRoof.position.set(-2.4, 2.38, -0.4);
      boothRoof.castShadow = true;
      scene.add(boothRoof);

      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x7ec8e3,
        emissive: 0x225544,
        emissiveIntensity: initialNight ? 0.8 : 0.15,
        roughness: 0.15,
        metalness: 0.2,
      });
      const frontWin = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 0.08), glassMat);
      frontWin.position.set(-2.4, 1.45, 0.61);
      scene.add(frontWin);

      // Boom barrier pedestal & striped arm
      const pedestal = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 1.1, 0.45),
        new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.4, metalness: 0.3 }),
      );
      pedestal.position.set(-1.05, 0.55, 1.5);
      pedestal.castShadow = true;
      scene.add(pedestal);

      const boomGroup = new THREE.Group();
      boomGroup.position.set(-0.9, 0.95, 1.5);
      const redMat = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.4 });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
      for (let i = 0; i < 6; i++) {
        const seg = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.09, 0.09), i % 2 === 0 ? redMat : whiteMat);
        seg.position.x = 0.26 + i * 0.48;
        seg.castShadow = true;
        boomGroup.add(seg);
      }
      scene.add(boomGroup);

      // Female Screening Lane Canopy
      const laneDesk = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.0, 0.7),
        new THREE.MeshStandardMaterial({ color: 0x0f1e3d, roughness: 0.6 }),
      );
      laneDesk.position.set(3.2, 0.5, -0.3);
      laneDesk.castShadow = true;
      scene.add(laneDesk);

      const laneCanopy = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.14, 2.0),
        new THREE.MeshStandardMaterial({ color: 0x0a5c45, roughness: 0.55 }),
      );
      laneCanopy.position.set(3.1, 2.45, -0.3);
      laneCanopy.castShadow = true;
      scene.add(laneCanopy);

      const pillarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6, roughness: 0.3 });
      for (const px of [2.2, 4.0]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.45, 8), pillarMat);
        p.position.set(px, 1.22, -1.1);
        scene.add(p);
      }

      // Floodlight Mast
      const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 4.2, 10), pillarMat);
      mastPole.position.set(-3.4, 2.1, -2.1);
      mastPole.castShadow = true;
      scene.add(mastPole);

      const lampHeadMat = new THREE.MeshStandardMaterial({
        color: 0xfff5d6,
        emissive: 0xffd27d,
        emissiveIntensity: initialNight ? 1.8 : 0.1,
      });
      const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.28), lampHeadMat);
      lampHead.position.set(-3.2, 4.15, -2.0);
      scene.add(lampHead);

      // Male Guard at Boom Gate + Female Guard at Screening Lane
      const maleGuard = createGuardFigure(0x1e6b52, 0xd4e600, false);
      maleGuard.group.position.set(-1.3, 0, 0.9);
      scene.add(maleGuard.group);

      const femaleGuard = createGuardFigure(0x1e6b52, 0xd4e600, true);
      femaleGuard.group.position.set(2.55, 0, -0.2);
      femaleGuard.group.rotation.y = -0.35;
      scene.add(femaleGuard.group);

      return {
        hotspots,
        initialCamera: { theta: 0.85, phi: 1.05, radius: 11.5, target: [0.2, 1.1, -0.2] },
        onThemeChange(night) {
          const bg = night ? 0x070e20 : 0xdbe9f4;
          scene.background = new THREE.Color(bg);
          scene.fog = new THREE.Fog(bg, 16, 42);
          hemi.intensity = night ? 0.35 : 0.9;
          sun.intensity = night ? 0.22 : 1.4;
          flood.intensity = night ? 5.0 : 0;
          boothLight.intensity = night ? 2.4 : 0;
          glassMat.emissiveIntensity = night ? 0.9 : 0.15;
          lampHeadMat.emissiveIntensity = night ? 2.0 : 0.1;
          maleGuard.vestMat.emissiveIntensity = night ? 0.9 : 0.25;
          femaleGuard.vestMat.emissiveIntensity = night ? 0.9 : 0.25;
        },
        onAnimate(elapsed) {
          // Subtle realistic boom barrier lift cycle
          boomGroup.rotation.z = Math.max(0, Math.sin(elapsed * 0.55) * 0.35);
        },
      };
    },
    [hotspots],
  );

  return (
    <ThreeViewport
      title={hd.title}
      subtitle={hd.subtitle}
      labels={labels}
      hotspots={hotspots}
      buildScene={buildScene}
      className="h-[22rem] sm:h-[26rem]"
    />
  );
}
