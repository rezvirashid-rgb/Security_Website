"use client";

import { useCallback, useMemo, useState } from "react";
import * as THREE from "three";
import type { Dictionary } from "@/i18n/dictionaries";
import { ThreeViewport, type SceneHotspot, type ThreeSceneController } from "./ThreeViewport";

type ExplorerSiteKey = "rmg" | "corporate" | "bank" | "residential";

export function SiteExplorer3D({ d }: { d: Dictionary }) {
  const se = d.threeD.siteExplorer;
  const [activeSite, setActiveSite] = useState<ExplorerSiteKey>("rmg");

  const hotspots = useMemo<SceneHotspot[]>(() => {
    if (activeSite === "rmg") {
      const h = se.sites.rmg.hotspots;
      return [
        { id: "mainGate", position: [-2.8, 1.8, 1.8], label: h.mainGate.label, detail: h.mainGate.detail },
        { id: "femaleCheck", position: [-0.8, 1.7, 2.2], label: h.femaleCheck.label, detail: h.femaleCheck.detail },
        { id: "loadingBay", position: [2.8, 2.1, 0.5], label: h.loadingBay.label, detail: h.loadingBay.detail },
        { id: "fireExit", position: [3.6, 1.8, -2.5], label: h.fireExit.label, detail: h.fireExit.detail },
      ];
    }
    if (activeSite === "corporate") {
      const h = se.sites.corporate.hotspots;
      return [
        { id: "reception", position: [-1.8, 1.5, 1.2], label: h.reception.label, detail: h.reception.detail },
        { id: "turnstile", position: [0.4, 1.4, -0.3], label: h.turnstile.label, detail: h.turnstile.detail },
        { id: "courier", position: [2.4, 1.3, 1.8], label: h.courier.label, detail: h.courier.detail },
        { id: "basement", position: [-3.2, 0.9, -1.8], label: h.basement.label, detail: h.basement.detail },
      ];
    }
    if (activeSite === "bank") {
      const h = se.sites.bank.hotspots;
      return [
        { id: "branchDoor", position: [-1.4, 1.7, 1.6], label: h.branchDoor.label, detail: h.branchDoor.detail },
        { id: "atmVestibule", position: [2.2, 1.8, 1.5], label: h.atmVestibule.label, detail: h.atmVestibule.detail },
        { id: "nightCheck", position: [0.5, 2.3, -1.2], label: h.nightCheck.label, detail: h.nightCheck.detail },
      ];
    }
    const h = se.sites.residential.hotspots;
    return [
      { id: "mainArch", position: [-2.0, 1.9, 2.1], label: h.mainArch.label, detail: h.mainArch.detail },
      { id: "parking", position: [2.2, 1.0, 0.8], label: h.parking.label, detail: h.parking.detail },
      { id: "rooftop", position: [0.2, 3.8, -1.2], label: h.rooftop.label, detail: h.rooftop.detail },
    ];
  }, [activeSite, se]);

  const buildScene = useCallback(
    (scene: THREE.Scene, isNight: boolean): ThreeSceneController => {
      scene.background = new THREE.Color(isNight ? 0x091124 : 0xe8eff5);
      const hemi = new THREE.HemisphereLight(0xffffff, 0x3b4856, isNight ? 0.45 : 1.0);
      scene.add(hemi);
      const dir = new THREE.DirectionalLight(0xfff5de, isNight ? 0.35 : 1.25);
      dir.position.set(8, 12, 8);
      dir.castShadow = true;
      scene.add(dir);

      const nightSpot = new THREE.PointLight(0xffd27d, isNight ? 4.5 : 0, 16);
      nightSpot.position.set(0, 4.5, 2.5);
      scene.add(nightSpot);

      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(10.5, 0.35, 7.5),
        new THREE.MeshStandardMaterial({ color: 0x3c444f, roughness: 0.9 }),
      );
      slab.position.y = -0.18;
      slab.receiveShadow = true;
      scene.add(slab);

      const greenMat = new THREE.MeshStandardMaterial({ color: 0x0a5c45, roughness: 0.55 });
      const navyMat = new THREE.MeshStandardMaterial({ color: 0x0f1e3d, roughness: 0.6 });
      const wallMat = new THREE.MeshStandardMaterial({ color: 0xf0ede4, roughness: 0.8 });
      const glassMat = new THREE.MeshStandardMaterial({
        color: 0x7bc8e6,
        emissive: 0x1b4d3e,
        emissiveIntensity: isNight ? 0.7 : 0.15,
        roughness: 0.2,
      });
      const alertMat = new THREE.MeshStandardMaterial({ color: 0xc8102e, roughness: 0.4 });
      const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.35 });

      if (activeSite === "rmg") {
        // Factory hall + Loading dock + Female screening booth + Fire exit
        const factory = new THREE.Mesh(new THREE.BoxGeometry(7.2, 2.6, 3.6), wallMat);
        factory.position.set(0.2, 1.3, -1.3);
        factory.castShadow = true;
        scene.add(factory);

        const roof = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.25, 3.9), greenMat);
        roof.position.set(0.2, 2.7, -1.3);
        scene.add(roof);

        const truckBay = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.7, 1.8), navyMat);
        truckBay.position.set(2.8, 0.85, 0.8);
        scene.add(truckBay);

        const femaleBooth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.0, 1.4), greenMat);
        femaleBooth.position.set(-0.8, 1.0, 2.2);
        scene.add(femaleBooth);

        const gateArch = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.1, 0.3), goldMat);
        gateArch.position.set(-2.8, 1.05, 1.8);
        scene.add(gateArch);

        const fireDoor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.9, 0.15), alertMat);
        fireDoor.position.set(3.6, 0.95, -2.5);
        scene.add(fireDoor);
      } else if (activeSite === "corporate") {
        // Lobby floor + glass facade + reception desk + turnstiles + courier + basement ramp
        const backTower = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.2, 2.8), glassMat);
        backTower.position.set(0, 1.6, -1.5);
        scene.add(backTower);

        const reception = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.05, 0.8), navyMat);
        reception.position.set(-1.8, 0.52, 1.2);
        scene.add(reception);

        for (let i = -1; i <= 1; i++) {
          const ts = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.95, 1.1), goldMat);
          ts.position.set(0.4 + i * 0.6, 0.48, -0.3);
          scene.add(ts);
        }

        const courier = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.0, 0.9), greenMat);
        courier.position.set(2.4, 0.5, 1.8);
        scene.add(courier);

        const ramp = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 2.4), wallMat);
        ramp.position.set(-3.4, 0.2, -1.5);
        ramp.rotation.x = 0.18;
        scene.add(ramp);
      } else if (activeSite === "bank") {
        // Bank hall + ATM vestibule
        const branch = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.7, 3.6), wallMat);
        branch.position.set(-1.2, 1.35, -0.4);
        scene.add(branch);

        const fascia = new THREE.Mesh(new THREE.BoxGeometry(5.7, 0.45, 3.8), navyMat);
        fascia.position.set(-1.2, 2.85, -0.4);
        scene.add(fascia);

        const atmBox = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.4, 2.0), glassMat);
        atmBox.position.set(2.3, 1.2, 1.2);
        scene.add(atmBox);

        const atmMachine = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.4, 0.5), goldMat);
        atmMachine.position.set(2.3, 0.8, 0.8);
        scene.add(atmMachine);
      } else {
        // Residential apartment tower + main arch + parking + rooftop
        const tower = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.6, 3.2), wallMat);
        tower.position.set(0.2, 1.8, -1.2);
        scene.add(tower);

        const roofBand = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.25, 3.4), greenMat);
        roofBand.position.set(0.2, 3.7, -1.2);
        scene.add(roofBand);

        const gateHouse = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.9, 1.4), navyMat);
        gateHouse.position.set(-2.0, 0.95, 2.1);
        scene.add(gateHouse);

        const parkingDeck = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.2, 2.2), goldMat);
        parkingDeck.position.set(2.2, 0.1, 1.0);
        scene.add(parkingDeck);
      }

      return {
        hotspots,
        initialCamera: { theta: 0.78, phi: 0.95, radius: 12.8, target: [0, 1.1, 0] },
        onThemeChange(night) {
          scene.background = new THREE.Color(night ? 0x091124 : 0xe8eff5);
          hemi.intensity = night ? 0.45 : 1.0;
          dir.intensity = night ? 0.35 : 1.25;
          nightSpot.intensity = night ? 4.8 : 0;
          glassMat.emissiveIntensity = night ? 0.85 : 0.15;
        },
      };
    },
    [activeSite, hotspots],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <p className="text-sm font-semibold text-brand-700">{se.eyebrow}</p>
          <h2 className="mt-1 text-2xl text-navy-900 sm:text-3xl">{se.title}</h2>
          <p className="mt-2 max-w-2xl text-ink-600">{se.lead}</p>
        </div>
        <div className="flex flex-wrap gap-2" role="tablist" aria-label={se.title}>
          {(["rmg", "corporate", "bank", "residential"] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeSite === key}
              onClick={() => setActiveSite(key)}
              className={`min-h-10 rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${
                activeSite === key
                  ? "bg-navy-900 text-gold-300"
                  : "border border-ink-200 bg-white text-ink-700 hover:border-brand-300"
              }`}
            >
              {se.sites[key].tab}
            </button>
          ))}
        </div>
      </div>

      <ThreeViewport
        sceneKey={activeSite}
        title={se.sites[activeSite].tab}
        subtitle={se.sites[activeSite].summary}
        labels={d.threeD.controls}
        hotspots={hotspots}
        buildScene={buildScene}
        className="h-[22rem] sm:h-[27rem]"
      />
    </div>
  );
}
