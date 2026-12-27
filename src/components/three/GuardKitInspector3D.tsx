"use client";

import { useCallback, useMemo } from "react";
import * as THREE from "three";
import type { Dictionary } from "@/i18n/dictionaries";
import { ThreeViewport, type SceneHotspot, type ThreeSceneController } from "./ThreeViewport";

export function GuardKitInspector3D({ d }: { d: Dictionary }) {
  const eq = d.threeD.equipmentInspector;

  const hotspots = useMemo<SceneHotspot[]>(
    () => [
      { id: "uniform", position: [-2.4, 1.3, 0], label: eq.items.uniform.label, detail: eq.items.uniform.detail },
      { id: "qrBadge", position: [-1.1, 1.15, 0.8], label: eq.items.qrBadge.label, detail: eq.items.qrBadge.detail },
      { id: "torch", position: [0.1, 0.9, 0.4], label: eq.items.torch.label, detail: eq.items.torch.detail },
      { id: "logbook", position: [1.3, 0.85, -0.4], label: eq.items.logbook.label, detail: eq.items.logbook.detail },
      { id: "whistleRadio", position: [2.5, 1.1, 0.2], label: eq.items.whistleRadio.label, detail: eq.items.whistleRadio.detail },
    ],
    [eq],
  );

  const buildScene = useCallback(
    (scene: THREE.Scene, isNight: boolean): ThreeSceneController => {
      scene.background = new THREE.Color(isNight ? 0x0a1328 : 0x101f3e);
      const hemi = new THREE.HemisphereLight(0xffffff, 0x223344, 0.85);
      scene.add(hemi);
      const key = new THREE.DirectionalLight(0xfff4d9, 1.3);
      key.position.set(5, 9, 6);
      key.castShadow = true;
      scene.add(key);

      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(3.6, 3.8, 0.35, 32),
        new THREE.MeshStandardMaterial({ color: 0x182b4d, roughness: 0.5, metalness: 0.25 }),
      );
      pedestal.position.y = -0.18;
      pedestal.receiveShadow = true;
      scene.add(pedestal);

      // 1. Uniform & Reflective Vest Stand
      const torsoStand = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.28, 1.1, 14),
        new THREE.MeshStandardMaterial({ color: 0x0a5c45, roughness: 0.6 }),
      );
      torsoStand.position.set(-2.4, 0.8, 0);
      scene.add(torsoStand);
      const vestStrip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.34, 0.32, 0.28, 14),
        new THREE.MeshStandardMaterial({ color: 0xd4e600, emissive: 0x3b4800, emissiveIntensity: 0.5 }),
      );
      vestStrip.position.set(-2.4, 0.8, 0);
      scene.add(vestStrip);

      // 2. QR Verification Badge Card
      const card = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 0.8, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }),
      );
      card.position.set(-1.1, 0.75, 0.7);
      card.rotation.x = -0.25;
      scene.add(card);
      const qrSquare = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.3, 0.06),
        new THREE.MeshStandardMaterial({ color: 0x0f1e3d, roughness: 0.4 }),
      );
      qrSquare.position.set(-1.1, 0.65, 0.71);
      qrSquare.rotation.x = -0.25;
      scene.add(qrSquare);

      // 3. Heavy-duty LED Torch
      const torchBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.1, 0.9, 12),
        new THREE.MeshStandardMaterial({ color: 0x2a313c, metalness: 0.7, roughness: 0.3 }),
      );
      torchBody.position.set(0.1, 0.6, 0.35);
      torchBody.rotation.z = -0.5;
      scene.add(torchBody);
      const torchLens = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.12, 0.18, 12),
        new THREE.MeshStandardMaterial({ color: 0xffe49e, emissive: 0xffd27d, emissiveIntensity: 0.9 }),
      );
      torchLens.position.set(0.34, 0.98, 0.35);
      torchLens.rotation.z = -0.5;
      scene.add(torchLens);

      // 4. Occurrence Logbook & NFC Tag
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.14, 0.95),
        new THREE.MeshStandardMaterial({ color: 0x0a5c45, roughness: 0.65 }),
      );
      book.position.set(1.3, 0.25, -0.35);
      book.rotation.y = 0.2;
      scene.add(book);
      const nfcDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 0.05, 16),
        new THREE.MeshStandardMaterial({ color: 0xc9a227, metalness: 0.4, roughness: 0.3 }),
      );
      nfcDisc.position.set(1.35, 0.35, -0.25);
      scene.add(nfcDisc);

      // 5. Radio & Whistle
      const radio = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.65, 0.18),
        new THREE.MeshStandardMaterial({ color: 0x1b2028, roughness: 0.5 }),
      );
      radio.position.set(2.5, 0.55, 0.15);
      scene.add(radio);
      const antenna = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.025, 0.45, 8),
        new THREE.MeshStandardMaterial({ color: 0x111111 }),
      );
      antenna.position.set(2.58, 1.05, 0.15);
      scene.add(antenna);

      return {
        hotspots,
        initialCamera: { theta: 1.57, phi: 1.05, radius: 7.8, target: [0, 0.7, 0] },
      };
    },
    [hotspots],
  );

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold text-brand-700">{eq.eyebrow}</p>
        <h2 className="mt-1 text-xl text-navy-900 sm:text-2xl">{eq.title}</h2>
        <p className="mt-1.5 text-sm text-ink-600">{eq.lead}</p>
      </div>
      <ThreeViewport
        title={eq.title}
        labels={d.threeD.controls}
        hotspots={hotspots}
        buildScene={buildScene}
        allowNightToggle={false}
        className="h-[19rem] sm:h-[22rem]"
      />
    </div>
  );
}
