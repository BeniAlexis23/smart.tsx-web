"use client";
import { useEffect, useRef } from "react";

// Project a twisted bundle of luminous filaments, drawing the far side first.
export default function Sculpture() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current!,
      ctx = c.getContext("2d")!;
    ctx.scale(2, 2);
    const { sin, cos, PI } = Math;
    let seed = 48;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 1200; i++) {
      const x = random() * 680,
        y = random() * 600;
      ctx.fillStyle = "rgba(72,173,255," + random() * 0.67 + ")";
      ctx.fillRect(x, y, random() * 2, 1.4);
    }
    function point(t: number, a: number) {
      const twist = a + t * 1.5;
      const radius =
        174 + 48 * cos(3 * t + 0.65) + (75 + 17 * cos(3 * t)) * cos(twist);
      const z = 100 * sin(3 * t + 0.65) + 83 * sin(twist);
      const x = radius * cos(t),
        y = radius * sin(t);
      return [
        340 + x * 0.94 + y * 0.32,
        297 + y * 0.79 - x * 0.29 + z * 0.52,
        z * 0.85 - y * 0.5,
      ];
    }
    const strips = [];
    const steps = 420;
    for (let i = 0; i < steps; i++) {
      const t = (i * 2 * PI) / steps;
      for (let j = 0; j < 100; j++) {
        const a = (j * PI) / 50;
        const p = point(t, a),
          q = point(t + (2 * PI) / steps, a);
        strips.push({ p, q, t, a, j, i });
      }
    }
    strips.sort((u, v) => u.p[2] - v.p[2]);
    ctx.lineCap = "round";
    for (const { p, q, t, a, j, i } of strips) {
      const f = (sin(a + 1.5 * t) + 1) / 2;
      const light = 0.5 + 0.5 * cos(t * 2 + a * 0.5 - 0.7);
      const cyan = 0.5 + 0.5 * cos(t - 3.85 + 0.75 * sin(a * 2 + t * 3));
      const l = 24 + f * 31 + light * 12;
      const color = "hsl(" + (228 - cyan * 44) + " 100% " + l + "%)";
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.18 + f * 0.46;
      ctx.lineWidth = j % 9 === 0 ? 1.6 : 0.8;
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.lineTo(q[0], q[1]);
      ctx.stroke();
      if (i % 3 === 0 || random() < 0.09) {
        ctx.globalAlpha = 0.4 + random() * 0.6;
        ctx.fillStyle = random() < 0.11 ? "#dbffff" : color;
        ctx.beginPath();
        ctx.arc(p[0], p[1], random() * 0.98 + 0.35, 0, PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }, []);
  return (
    <div className="art" aria-hidden>
      <canvas ref={canvas} width="1360" height="1200" />
    </div>
  );
}
