"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import "./CleaningIntroReveal.css";

const homePathRegex = /^\/(?:es|de|fr|it)?\/?$/;

interface Sparkle {
  x: number;
  y: number;
  size: number;
  born: number;
  life: number;
}

interface Bubble {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  born: number;
  life: number;
}

function cubicBezierPt(
  t: number,
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
): [number, number] {
  const u = 1 - t;
  const tt = t * t;
  const uu = u * u;
  const uuu = uu * u;
  const ttt = tt * t;
  return [
    uuu * p0[0] + 3 * uu * t * p1[0] + 3 * u * tt * p2[0] + ttt * p3[0],
    uuu * p0[1] + 3 * uu * t * p1[1] + 3 * u * tt * p2[1] + ttt * p3[1],
  ];
}

// Trayectoria en 3 pasadas curvas amplias limpiando toda la pantalla como en la imagen
function getSweepPosition(progress: number, w: number, h: number): { x: number; y: number; tilt: number } {
  if (progress < 0.34) {
    // Pasada 1: arriba de izquierda a derecha en arco suave
    const t = progress / 0.34;
    const [x, y] = cubicBezierPt(
      t,
      [-0.08 * w, 0.16 * h],
      [0.24 * w, 0.08 * h],
      [0.65 * w, 0.14 * h],
      [0.98 * w, 0.25 * h],
    );
    return { x, y, tilt: -6 + t * 14 };
  }
  if (progress < 0.68) {
    // Pasada 2: centro de derecha a izquierda en arco
    const t = (progress - 0.34) / 0.34;
    const [x, y] = cubicBezierPt(
      t,
      [0.98 * w, 0.25 * h],
      [0.85 * w, 0.44 * h],
      [0.35 * w, 0.46 * h],
      [0.02 * w, 0.56 * h],
    );
    return { x, y, tilt: 8 - t * 18 };
  }
  // Pasada 3: abajo de izquierda a derecha saliendo de pantalla
  const t = Math.min(1, (progress - 0.68) / 0.32);
  const [x, y] = cubicBezierPt(
    t,
    [0.02 * w, 0.56 * h],
    [0.28 * w, 0.78 * h],
    [0.72 * w, 0.76 * h],
    [1.12 * w, 0.92 * h],
  );
  return { x, y, tilt: -10 + t * 16 };
}

function drawFourPointStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, alpha: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(255, 255, 255, 0.9)";
  ctx.shadowBlur = 10;
  ctx.beginPath();
  const inner = r * 0.22;
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(inner * 0.4, -inner * 0.4, r, 0);
  ctx.quadraticCurveTo(inner * 0.4, inner * 0.4, 0, r);
  ctx.quadraticCurveTo(-inner * 0.4, inner * 0.4, -r, 0);
  ctx.quadraticCurveTo(-inner * 0.4, -inner * 0.4, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function createFoamCanvas(w: number, h: number): HTMLCanvasElement {
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d");
  if (!ctx) return off;

  // Base suave de espuma azul-turquesa helada (idéntica al estilo de la imagen)
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "rgba(182, 215, 228, 0.94)");
  bg.addColorStop(0.5, "rgba(198, 228, 238, 0.93)");
  bg.addColorStop(1, "rgba(170, 208, 222, 0.95)");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Ondas suaves de jabón / espuma en diagonal
  ctx.fillStyle = "rgba(232, 247, 252, 0.42)";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    const yBase = (h / 5) * i;
    ctx.moveTo(0, yBase);
    ctx.bezierCurveTo(w * 0.3, yBase - 80, w * 0.7, yBase + 90, w, yBase - 20);
    ctx.lineTo(w, yBase + 65);
    ctx.bezierCurveTo(w * 0.65, yBase + 150, w * 0.32, yBase - 10, 0, yBase + 75);
    ctx.closePath();
    ctx.fill();
  }

  // Burbujas blancas esponjosas esparcidas por toda la espuma
  const bubbleCount = Math.max(48, Math.round((w * h) / 22000));
  for (let i = 0; i < bubbleCount; i++) {
    const bx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * w;
    const by = ((Math.sin(i * 78.233) * 19341.123) % 1 + 1) % 1 * h;
    const br = 8 + (i % 5) * 7;

    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? "rgba(255, 255, 255, 0.65)" : "rgba(236, 249, 255, 0.45)";
    ctx.fill();

    // Brillo especular dentro de la burbuja
    ctx.beginPath();
    ctx.arc(bx - br * 0.32, by - br * 0.32, br * 0.25, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
    ctx.fill();
  }

  // Sello sutil de la marca en el centro sobre la espuma (que se borra al pasar la mano)
  ctx.save();
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(6, 56, 63, 0.32)";
  ctx.font = `800 ${Math.round(Math.min(w * 0.08, 64))}px Georgia, serif`;
  ctx.fillText("MAGIE", w / 2, h / 2 - 6);
  ctx.font = `700 ${Math.round(Math.min(w * 0.022, 16))}px "Segoe UI", sans-serif`;
  ctx.fillText("FACILITY SERVICE C&D", w / 2, h / 2 + 24);
  ctx.restore();

  return off;
}

export default function CleaningIntroReveal() {
  const pathname = usePathname();
  // The admin embeds the public layout, but editing must never mount the intro.
  if (/^\/(es|de|fr|it)\/editor(?:\/|$)/.test(pathname)) return null;
  return <CleaningIntroAnimation />;
}

function CleaningIntroAnimation() {
  const [runId, setRunId] = useState(1);
  const [phase, setPhase] = useState<"cleaning" | "fading" | "idle">("cleaning");
  const pathname = usePathname();
  const prevPathnameRef = useRef(pathname);
  const lastTriggerRef = useRef<number>(Date.now());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handRef = useRef<HTMLDivElement | null>(null);

  const triggerAnimation = useCallback(() => {
    const now = Date.now();
    if (now - lastTriggerRef.current < 250) return;
    lastTriggerRef.current = now;
    setRunId((id) => id + 1);
    setPhase("cleaning");
  }, []);

  useEffect(() => {
    const prev = prevPathnameRef.current;
    prevPathnameRef.current = pathname;
    if (prev !== pathname && homePathRegex.test(pathname)) {
      triggerAnimation();
    }
  }, [pathname, triggerAnimation]);

  useEffect(() => {
    const handleCustomTrigger = () => triggerAnimation();

    const handleDocumentClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest("a");
      if (!target) return;
      if (target.classList.contains("public-brand")) {
        triggerAnimation();
        return;
      }
      const rawHref = target.getAttribute("href");
      if (!rawHref) return;
      try {
        const parsed = new URL(rawHref, window.location.origin);
        if (parsed.origin === window.location.origin && homePathRegex.test(parsed.pathname)) {
          triggerAnimation();
        }
      } catch {
        if (homePathRegex.test(rawHref)) triggerAnimation();
      }
    };

    window.addEventListener("magie:clean-intro", handleCustomTrigger);
    document.addEventListener("click", handleDocumentClick, true);
    return () => {
      window.removeEventListener("magie:clean-intro", handleCustomTrigger);
      document.removeEventListener("click", handleDocumentClick, true);
    };
  }, [triggerAnimation]);

  useEffect(() => {
    if (phase === "idle") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Offscreen mask: empieza lleno de espuma y lo borramos con destination-out
    const maskCanvas = createFoamCanvas(w, h);
    const maskCtx = maskCanvas.getContext("2d");
    if (!maskCtx) return;

    const brushRadius = Math.max(135, Math.min(w, h) * 0.24);
    const duration = 2900; // 2.9 segundos de recorrido suave
    const startTime = performance.now();

    const sparkles: Sparkle[] = [];
    const bubbles: Bubble[] = [];
    let lastPos = getSweepPosition(0, w, h);
    let lastEffectTime = 0;
    let rafId = 0;
    let fadeTimerId: ReturnType<typeof setTimeout> | undefined;
    let fadeTriggered = false;
    let markedReady = false;

    const render = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / duration);
      // Curva suave easeInOutSine para movimiento humano constante
      const progress = -(Math.cos(Math.PI * rawT) - 1) / 2;

      const pos = getSweepPosition(progress, w, h);

      // Interpolar pasos entre lastPos y pos para borrar la espuma sin huecos
      const dist = Math.hypot(pos.x - lastPos.x, pos.y - lastPos.y);
      const steps = Math.max(1, Math.ceil(dist / 12));

      maskCtx.save();
      maskCtx.globalCompositeOperation = "destination-out";
      for (let s = 1; s <= steps; s++) {
        const k = s / steps;
        const ix = lastPos.x + (pos.x - lastPos.x) * k;
        const iy = lastPos.y + (pos.y - lastPos.y) * k;

        // Borde suave de borrado + círculo principal del paño
        const grad = maskCtx.createRadialGradient(ix, iy, brushRadius * 0.72, ix, iy, brushRadius);
        grad.addColorStop(0, "rgba(0,0,0,1)");
        grad.addColorStop(0.86, "rgba(0,0,0,0.96)");
        grad.addColorStop(1, "rgba(0,0,0,0)");
        maskCtx.fillStyle = grad;
        maskCtx.beginPath();
        maskCtx.arc(ix, iy, brushRadius, 0, Math.PI * 2);
        maskCtx.fill();
      }
      maskCtx.restore();

      // Generar destellos blancos (✦) y burbujitas de espuma en el borde recién limpiado
      if (now - lastEffectTime > 65 && rawT < 0.94) {
        lastEffectTime = now;
        const angle = Math.random() * Math.PI * 2;
        const edgeDist = brushRadius * (0.65 + Math.random() * 0.35);
        sparkles.push({
          x: pos.x + Math.cos(angle) * edgeDist * 0.55,
          y: pos.y + Math.sin(angle) * edgeDist * 0.55,
          size: 11 + Math.random() * 14,
          born: now,
          life: 650 + Math.random() * 350,
        });
        for (let b = 0; b < 2; b++) {
          const ba = Math.random() * Math.PI * 2;
          bubbles.push({
            x: pos.x + Math.cos(ba) * brushRadius * 0.92,
            y: pos.y + Math.sin(ba) * brushRadius * 0.92,
            r: 5 + Math.random() * 11,
            vx: (Math.random() - 0.5) * 0.6,
            vy: -0.4 - Math.random() * 0.8,
            born: now,
            life: 750 + Math.random() * 450,
          });
        }
      }

      lastPos = pos;

      // Pintar frame final en el canvas visible
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(maskCanvas, 0, 0, w, h);

      if (!markedReady && containerRef.current) {
        markedReady = true;
        containerRef.current.classList.add("is-canvas-ready");
      }

      // Dibujar burbujitas frescas en los bordes del arco limpio
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        const age = now - b.born;
        if (age > b.life) {
          bubbles.splice(i, 1);
          continue;
        }
        b.x += b.vx;
        b.y += b.vy;
        const alpha = (1 - age / b.life) * 0.85;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.fill();
        ctx.strokeStyle = "rgba(220, 245, 255, 0.95)";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      }

      // Dibujar estrellas de brillo cristalino (✦)
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        const age = now - sp.born;
        if (age > sp.life) {
          sparkles.splice(i, 1);
          continue;
        }
        const t = age / sp.life;
        const scale = Math.sin(t * Math.PI);
        drawFourPointStar(ctx, sp.x, sp.y, sp.size * scale, scale);
      }

      {/* Posicionar la mano realista con el paño amarillo exactamente sobre el punto de limpieza */}
      if (handRef.current) {
        const handEl = handRef.current;
        const hw = handEl.offsetWidth || 380;
        const hh = handEl.offsetHeight || 380;
        const tx = pos.x - hw * 0.5;
        const ty = pos.y - hh * 0.49;
        handEl.style.transform = `translate3d(${tx}px, ${ty}px, 0) rotate(${pos.tilt.toFixed(2)}deg)`;
        handEl.style.opacity = rawT > 0.92 ? `${Math.max(0, 1 - (rawT - 0.92) / 0.08)}` : "1";
      }

      if (rawT < 1) {
        rafId = requestAnimationFrame(render);
      } else if (!fadeTriggered) {
        fadeTriggered = true;
        setPhase("fading");
        fadeTimerId = setTimeout(() => setPhase("idle"), 560);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      if (fadeTimerId) clearTimeout(fadeTimerId);
    };
  }, [runId, phase === "idle"]);

  if (phase === "idle") return null;

  return (
    <div
      key={runId}
      ref={containerRef}
      className={`magie-clean-intro ${phase === "fading" ? "is-fading" : ""}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="magie-clean-intro__canvas" />

      {/* Mano realista con toallita de microfibra amarilla limpiando la espuma */}
      <div ref={handRef} className="magie-clean-intro__hand">
        <img
          src="/images/cleaning-hand-cloth.webp"
          alt=""
          className="magie-clean-intro__hand-img"
          loading="eager"
          decoding="sync"
          draggable={false}
        />
      </div>
    </div>
  );
}
