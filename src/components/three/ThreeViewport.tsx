"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import * as THREE from "three";
import { detectWebGLSupport, prefersReducedMotion } from "@/lib/webgl";
import { Icon } from "@/components/ui/Icon";

const emptySubscribe = () => () => {};
let cachedCap: string | null = null;
function getClientCapSnapshot(): string {
  if (cachedCap === null) {
    cachedCap = `${detectWebGLSupport() ? "1" : "0"}:${prefersReducedMotion() ? "1" : "0"}`;
  }
  return cachedCap;
}

export interface SceneHotspot {
  id: string;
  position: [number, number, number];
  label: string;
  detail: string;
}

export interface ThreeSceneController {
  hotspots: SceneHotspot[];
  initialCamera?: { theta: number; phi: number; radius: number; target?: [number, number, number] };
  onThemeChange?: (isNight: boolean) => void;
  onAnimate?: (elapsed: number, isNight: boolean) => void;
  onSelectHotspot?: (id: string) => void;
}

export interface ThreeViewportLabels {
  dragHint: string;
  resetView: string;
  mode3d: string;
  mode2d: string;
  dayShift: string;
  nightShift: string;
  prevPoint: string;
  nextPoint: string;
}

interface ProjectedPin {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

/**
 * Shared Three.js WebGL stage with pointer orbit, keyboard hotspot cycling,
 * Day/Night shift lighting hook, and automatic 2D blueprint fallback.
 */
export function ThreeViewport({
  title,
  subtitle,
  labels,
  hotspots,
  buildScene,
  allowNightToggle = true,
  defaultNight = false,
  className = "h-[24rem] sm:h-[28rem]",
  sceneKey = "default",
}: {
  title: string;
  subtitle?: string;
  labels: ThreeViewportLabels;
  hotspots: SceneHotspot[];
  buildScene: (scene: THREE.Scene, isNight: boolean) => ThreeSceneController;
  allowNightToggle?: boolean;
  defaultNight?: boolean;
  className?: string;
  sceneKey?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isNight, setIsNight] = useState(defaultNight);
  const [manualMode, setManualMode] = useState<"auto" | "2d" | "3d">("auto");
  const [activeId, setActiveId] = useState<string>(hotspots[0]?.id ?? "");
  const [pins, setPins] = useState<ProjectedPin[]>([]);

  const capStr = useSyncExternalStore(emptySubscribe, getClientCapSnapshot, () => null);
  const webglOk = capStr ? capStr.startsWith("1:") : false;
  const reducedMotion = capStr ? capStr.endsWith(":1") : false;
  const use2D = !capStr || manualMode === "2d" || (manualMode === "auto" && (!webglOk || reducedMotion));

  const effectiveActiveId = hotspots.some((h) => h.id === activeId) ? activeId : (hotspots[0]?.id ?? "");

  const controllerRef = useRef<ThreeSceneController | null>(null);
  const isNightRef = useRef(isNight);
  const resetCamRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    isNightRef.current = isNight;
    controllerRef.current?.onThemeChange?.(isNight);
  }, [isNight]);

  useEffect(() => {
    controllerRef.current?.onSelectHotspot?.(effectiveActiveId);
  }, [effectiveActiveId]);

  useEffect(() => {
    if (use2D) return;

    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const ctrl = buildScene(scene, isNightRef.current);
    controllerRef.current = ctrl;

    const init = ctrl.initialCamera ?? { theta: 0.72, phi: 0.98, radius: 14, target: [0, 0.8, 0] };
    const target = new THREE.Vector3(...(init.target ?? [0, 0.8, 0]));
    let theta = init.theta;
    let phi = init.phi;
    let radius = init.radius;
    let targetTheta = theta;
    let targetPhi = phi;
    let targetRadius = radius;

    resetCamRef.current = () => {
      targetTheta = init.theta;
      targetPhi = init.phi;
      targetRadius = init.radius;
    };

    let dragging = false;
    let lastX = 0;
    let lastY = 0;

    const dom = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      dom.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetTheta -= dx * 0.008;
      targetPhi = Math.max(0.45, Math.min(1.42, targetPhi - dy * 0.006));
    };
    const onPointerUp = (e: PointerEvent) => {
      dragging = false;
      try {
        dom.releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      targetRadius = Math.max(7, Math.min(24, targetRadius + e.deltaY * 0.01));
    };

    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointermove", onPointerMove);
    dom.addEventListener("pointerup", onPointerUp);
    dom.addEventListener("pointercancel", onPointerUp);
    dom.addEventListener("wheel", onWheel, { passive: false });

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(200, entry.contentRect.width);
      const h = Math.max(200, entry.contentRect.height);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(container);

    const clock = new THREE.Clock();
    const projVec = new THREE.Vector3();
    let rafId = 0;
    let frameCounter = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      theta += (targetTheta - theta) * 0.1;
      phi += (targetPhi - phi) * 0.1;
      radius += (targetRadius - radius) * 0.1;

      camera.position.set(
        target.x + radius * Math.sin(phi) * Math.cos(theta),
        target.y + radius * Math.cos(phi),
        target.z + radius * Math.sin(phi) * Math.sin(theta),
      );
      camera.lookAt(target);

      ctrl.onAnimate?.(elapsed, isNightRef.current);
      renderer.render(scene, camera);

      // Update projected HTML hotspot pins every 2nd frame for smooth UI without excess React renders
      frameCounter += 1;
      if (frameCounter % 2 === 0) {
        const nextPins: ProjectedPin[] = ctrl.hotspots.map((hs) => {
          projVec.set(hs.position[0], hs.position[1], hs.position[2]).project(camera);
          const x = (projVec.x * 0.5 + 0.5) * 100;
          const y = (-projVec.y * 0.5 + 0.5) * 100;
          const visible = projVec.z < 1 && x >= 4 && x <= 96 && y >= 8 && y <= 92;
          return { id: hs.id, x, y, visible };
        });
        setPins(nextPins);
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointermove", onPointerMove);
      dom.removeEventListener("pointerup", onPointerUp);
      dom.removeEventListener("pointercancel", onPointerUp);
      dom.removeEventListener("wheel", onWheel);
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
      renderer.dispose();
    };
  }, [buildScene, use2D, sceneKey]);

  const activeHotspot = hotspots.find((h) => h.id === effectiveActiveId) ?? hotspots[0];

  function cycleHotspot(dir: 1 | -1) {
    if (!hotspots.length) return;
    const idx = hotspots.findIndex((h) => h.id === effectiveActiveId);
    const nextIdx = (idx + dir + hotspots.length) % hotspots.length;
    setActiveId(hotspots[nextIdx].id);
  }

  return (
    <div
      className="overflow-hidden rounded-3xl border border-white/15 bg-navy-950 text-white shadow-lift"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") cycleHotspot(1);
        else if (e.key === "ArrowLeft") cycleHotspot(-1);
      }}
    >
      {/* Top Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-navy-900/90 px-4 py-3 text-xs">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-bold text-gold-300">
            <Icon name="box" className="size-4 shrink-0" />
            <span className="truncate">{title}</span>
          </p>
          {subtitle && <p className="truncate text-white/65">{subtitle}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {allowNightToggle && (
            <button
              type="button"
              onClick={() => setIsNight((v) => !v)}
              className={`inline-flex min-h-8 items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                isNight
                  ? "bg-navy-700 text-gold-300 ring-1 ring-gold-400/50"
                  : "bg-gold-500 text-navy-950"
              }`}
            >
              <Icon name={isNight ? "moon" : "sun"} className="size-3.5" />
              {isNight ? labels.nightShift : labels.dayShift}
            </button>
          )}
          {webglOk && (
            <button
              type="button"
              onClick={() => setManualMode(use2D ? "3d" : "2d")}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-medium text-white/85 hover:bg-white/15"
            >
              <Icon name="layers" className="size-3.5" />
              {use2D ? labels.mode3d : labels.mode2d}
            </button>
          )}
          {!use2D && (
            <button
              type="button"
              onClick={() => resetCamRef.current?.()}
              aria-label={labels.resetView}
              title={labels.resetView}
              className="inline-flex min-h-8 items-center gap-1 rounded-lg border border-white/15 bg-white/5 px-2 py-1 text-white/85 hover:bg-white/15"
            >
              <Icon name="rotate-ccw" className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 3D Canvas or 2D Blueprint Fallback */}
      <div className={`relative w-full select-none ${className}`}>
        {use2D ? (
          <div className="flex h-full flex-col justify-between bg-gradient-to-br from-navy-900 via-navy-950 to-brand-950 p-5">
            <div className="flex items-center justify-between text-xs text-white/60">
              <span>{labels.mode2d}</span>
              <span>{isNight ? labels.nightShift : labels.dayShift}</span>
            </div>
            <div className="my-auto grid gap-2.5 sm:grid-cols-2">
              {hotspots.map((hs, i) => (
                <button
                  key={hs.id}
                  type="button"
                  onClick={() => setActiveId(hs.id)}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                    effectiveActiveId === hs.id
                      ? "border-gold-400 bg-gold-500/15 text-white"
                      : "border-white/10 bg-white/5 text-white/80 hover:border-white/30"
                  }`}
                >
                  <span className="grid size-6 shrink-0 place-items-center rounded-full bg-gold-500 text-xs font-bold text-navy-950">
                    {i + 1}
                  </span>
                  <span className="text-xs font-semibold">{hs.label}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
            {/* Projected 3D Hotspot Pins */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {hotspots.map((hs, i) => {
                const pin = pins.find((p) => p.id === hs.id);
                if (!pin || !pin.visible) return null;
                const isActive = effectiveActiveId === hs.id;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    onClick={() => setActiveId(hs.id)}
                    style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                    aria-label={hs.label}
                    className={`pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-bold shadow-lg transition-transform ${
                      isActive
                        ? "scale-110 bg-gold-500 text-navy-950 ring-4 ring-gold-400/35"
                        : "bg-navy-900/90 text-white ring-1 ring-white/40 hover:bg-brand-700"
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <span className="pointer-events-none absolute right-3 bottom-2 rounded-md bg-navy-950/75 px-2 py-0.5 text-[0.7rem] text-white/70">
              {labels.dragHint}
            </span>
          </>
        )}
      </div>

      {/* Bottom Accessible Hotspot Inspector */}
      {activeHotspot && (
        <div className="border-t border-white/10 bg-navy-900 px-4 py-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-bold text-gold-300">{activeHotspot.label}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-white/80">{activeHotspot.detail}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => cycleHotspot(-1)}
                aria-label={labels.prevPoint}
                className="grid size-8 place-items-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15"
              >
                <Icon name="chevron-right" className="size-4 rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => cycleHotspot(1)}
                aria-label={labels.nextPoint}
                className="grid size-8 place-items-center rounded-lg border border-white/15 bg-white/5 text-white hover:bg-white/15"
              >
                <Icon name="chevron-right" className="size-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
