"use client";

import { useCallback, useMemo, useState } from "react";
import * as THREE from "three";
import bdDivisions from "@/data/bd-divisions.json";
import { divisions } from "@/data/catalog";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries";
import { localDigits } from "@/i18n/format";
import { ThreeViewport, type SceneHotspot, type ThreeSceneController } from "./ThreeViewport";

type DivisionKey = (typeof divisions)[number]["key"];

// Bangladesh geographic center for planar projection
const LON_CENTER = 90.35;
const LAT_CENTER = 23.75;
const SCALE = 1.65;

function projectLonLat(lon: number, lat: number): [number, number] {
  return [(lon - LON_CENTER) * SCALE, (lat - LAT_CENTER) * SCALE];
}

function getRingCentroid(ring: number[][]): [number, number] {
  let sx = 0;
  let sy = 0;
  for (const [lon, lat] of ring) {
    sx += lon;
    sy += lat;
  }
  return [sx / ring.length, sy / ring.length];
}

export function Bangladesh3DMap({ locale, d }: { locale: Locale; d: Dictionary }) {
  const cm = d.threeD.coverageMap;
  const [selectedDiv, setSelectedDiv] = useState<DivisionKey>("dhaka");

  const hotspots = useMemo<SceneHotspot[]>(() => {
    return divisions.map((div) => {
      const feature = bdDivisions.find((f) => f.key === div.key);
      const mainPoly = feature?.polygons.reduce((a, b) => (b.length > a.length ? b : a), feature.polygons[0] ?? []);
      const [cLon, cLat] = mainPoly?.length ? getRingCentroid(mainPoly) : [LON_CENTER, LAT_CENTER];
      const [px, py] = projectLonLat(cLon, cLat);
      const office = "office" in div ? div.office : undefined;
      const badge =
        office === "hq" ? cm.hqBadge : office === "branch" ? cm.branchBadge : cm.deployableBadge;
      const deployTime = office ? cm.deployMetro : cm.deployRegional;

      return {
        id: div.key,
        // Shape is extruded on XY then rotated -PI/2 on X so +Y becomes -Z
        position: [px, office === "hq" ? 1.05 : office === "branch" ? 0.78 : 0.45, -py],
        label: `${d.divisions[div.key]} — ${badge}`,
        detail: `${cm.districtsLabel}: ${localDigits(div.districts, locale)} · ${cm.deployTimeLabel}: ${deployTime}`,
      };
    });
  }, [cm, d.divisions, locale]);

  const buildScene = useCallback(
    (scene: THREE.Scene, isNight: boolean): ThreeSceneController => {
      scene.background = new THREE.Color(isNight ? 0x071124 : 0xedf3f7);

      const hemi = new THREE.HemisphereLight(0xffffff, 0x334155, isNight ? 0.5 : 1.05);
      scene.add(hemi);
      const sun = new THREE.DirectionalLight(0xfff6e0, isNight ? 0.45 : 1.25);
      sun.position.set(6, 14, 9);
      sun.castShadow = true;
      scene.add(sun);

      const baseDisc = new THREE.Mesh(
        new THREE.CylinderGeometry(6.8, 7.1, 0.25, 48),
        new THREE.MeshStandardMaterial({ color: 0x0f1e3d, roughness: 0.75 }),
      );
      baseDisc.position.y = -0.15;
      baseDisc.receiveShadow = true;
      scene.add(baseDisc);

      const meshMap = new Map<string, THREE.Mesh>();

      for (const div of divisions) {
        const feature = bdDivisions.find((f) => f.key === div.key);
        if (!feature) continue;

        const office = "office" in div ? div.office : undefined;
        const depth = office === "hq" ? 0.72 : office === "branch" ? 0.52 : 0.28;
        const baseColor =
          office === "hq" ? 0xc9a227 : office === "branch" ? 0x0a5c45 : 0x1d8462;

        const mat = new THREE.MeshStandardMaterial({
          color: baseColor,
          roughness: 0.45,
          metalness: office === "hq" ? 0.25 : 0.1,
          emissive: 0x000000,
        });

        for (const ring of feature.polygons) {
          if (ring.length < 4) continue;
          const shape = new THREE.Shape();
          ring.forEach(([lon, lat], idx) => {
            const [x, y] = projectLonLat(lon, lat);
            if (idx === 0) shape.moveTo(x, y);
            else shape.lineTo(x, y);
          });
          shape.closePath();

          const geom = new THREE.ExtrudeGeometry(shape, {
            depth,
            bevelEnabled: true,
            bevelThickness: 0.03,
            bevelSize: 0.02,
            bevelSegments: 2,
          });
          const mesh = new THREE.Mesh(geom, mat);
          mesh.rotation.x = -Math.PI / 2;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          scene.add(mesh);
          if (!meshMap.has(div.key)) meshMap.set(div.key, mesh);
        }
      }

      return {
        hotspots,
        initialCamera: { theta: 1.57, phi: 0.78, radius: 13.5, target: [0, 0.3, 0.3] },
        onThemeChange(night) {
          scene.background = new THREE.Color(night ? 0x071124 : 0xedf3f7);
          hemi.intensity = night ? 0.5 : 1.05;
          sun.intensity = night ? 0.45 : 1.25;
        },
        onSelectHotspot(id) {
          if (divisions.some((x) => x.key === id)) {
            setSelectedDiv(id as DivisionKey);
          }
          meshMap.forEach((mesh, k) => {
            const mat = mesh.material as THREE.MeshStandardMaterial;
            mat.emissive.setHex(k === id ? 0x224433 : 0x000000);
          });
        },
      };
    },
    [hotspots],
  );

  const selectedDivision = divisions.find((x) => x.key === selectedDiv) ?? divisions[0];
  const selectedOffice = "office" in selectedDivision ? selectedDivision.office : undefined;

  return (
    <div className="space-y-4">
      <ThreeViewport
        title={cm.eyebrow}
        subtitle={`${d.divisions[selectedDiv]} · ${
          selectedOffice === "hq"
            ? cm.hqBadge
            : selectedOffice === "branch"
              ? cm.branchBadge
              : cm.deployableBadge
        }`}
        labels={d.threeD.controls}
        hotspots={hotspots}
        buildScene={buildScene}
        className="h-[22rem] sm:h-[26rem]"
      />
    </div>
  );
}
