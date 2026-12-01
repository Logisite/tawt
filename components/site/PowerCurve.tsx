"use client";

import { useEffect, useRef } from "react";
import { CURVE } from "@/components/landing/data";

const W = 1000;
const H = 210;
const LO = 39.2;
const HI = 50.4;
const HASH_BE = 43.73;
const SWEEP_MS = 18000;
const HOLD_MS = 1400;

const x = (index: number) => (index / 23) * (W - 24) + 12;
const y = (value: number) => 12 + ((HI - value) / (HI - LO)) * (H - 40);
const points = CURVE.map((value, index) => `${x(index)},${y(value)}`).join(" ");

const START_HOUR = 17;

/**
 * The day ahead curve, walked hour by hour. The dot follows the real polyline
 * and the label reads the real price for that hour, so the motion is a reading
 * of the data rather than decoration. Holds still at 17:00 under reduced
 * motion, and stops when the panel is off screen or the tab is hidden.
 */
export default function PowerCurve() {
  const dot = useRef<SVGGElement>(null);
  const rule = useRef<SVGLineElement>(null);
  const label = useRef<SVGTextElement>(null);
  const shadow = useRef<SVGTextElement>(null);

  useEffect(() => {
    const dotEl = dot.current;
    const ruleEl = rule.current;
    const labelEl = label.current;
    const shadowEl = shadow.current;
    if (!dotEl || !ruleEl || !labelEl || !shadowEl) return;

    const place = (px: number, py: number, hour: number) => {
      dotEl.setAttribute("transform", `translate(${px} ${py})`);
      ruleEl.setAttribute("x1", String(px));
      ruleEl.setAttribute("x2", String(px));
      const text = `${String(hour).padStart(2, "0")}:00  $${CURVE[hour].toFixed(2)}`;
      const anchor = px > W - 190 ? "end" : "start";
      const lx = px > W - 190 ? px - 12 : px + 12;
      const ly = Math.max(24, py - 16);
      [labelEl, shadowEl].forEach((el) => {
        el.textContent = text;
        el.setAttribute("x", String(lx));
        el.setAttribute("y", String(ly));
        el.setAttribute("text-anchor", anchor);
      });
    };

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) {
      place(x(START_HOUR), y(CURVE[START_HOUR]), START_HOUR);
      return;
    }

    // Cumulative distance along the polyline, so the dot moves at a steady rate.
    const lengths: number[] = [0];
    let total = 0;
    for (let i = 1; i < CURVE.length; i += 1) {
      total += Math.hypot(x(i) - x(i - 1), y(CURVE[i]) - y(CURVE[i - 1]));
      lengths.push(total);
    }

    const at = (distance: number) => {
      let i = 1;
      while (i < lengths.length - 1 && lengths[i] < distance) i += 1;
      const span = lengths[i] - lengths[i - 1] || 1;
      const f = Math.min(1, Math.max(0, (distance - lengths[i - 1]) / span));
      return {
        px: x(i - 1) + (x(i) - x(i - 1)) * f,
        py: y(CURVE[i - 1]) + (y(CURVE[i]) - y(CURVE[i - 1])) * f,
        hour: f < 0.5 ? i - 1 : i,
      };
    };

    let raf = 0;
    let visible = true;
    let last = 0;
    let elapsed = 0;
    let push = 0;

    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = last ? Math.min(now - last, 80) : 16;
      last = now;
      elapsed += dt;
      if (elapsed > SWEEP_MS + HOLD_MS) elapsed = 0;
      const t = elapsed <= SWEEP_MS ? elapsed / SWEEP_MS : 1;
      const p = at(Math.min(total, total * t));
      // Throttle DOM writes to roughly 20 a second; the dot is slow.
      push += dt;
      if (push > 50) {
        push = 0;
        place(p.px, p.py, p.hour);
      }
      raf = requestAnimationFrame(loop);
    };

    const play = () => {
      if (raf || !visible || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting;
      if (!visible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      play();
    });
    io.observe(dotEl);

    const onVisibility = () => play();
    document.addEventListener("visibilitychange", onVisibility);
    place(x(0), y(CURVE[0]), 0);
    play();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mt-9 w-full" role="img" aria-label="Day ahead NP15 curve against the hash break even, walked hour by hour">
      {CURVE.map((value, index) => (
        <rect
          key={index}
          x={x(index) - 8}
          y={Math.min(y(value), y(HASH_BE))}
          width="16"
          height={Math.max(2, Math.abs(y(value) - y(HASH_BE)))}
          rx="2"
          fill={value > HASH_BE ? "#9c5a17" : "#2c6748"}
          opacity="0.5"
        />
      ))}
      <polyline points={points} fill="none" stroke="#12110f" strokeWidth="2.4" strokeLinejoin="round" />
      <line x1="12" x2={W - 12} y1={y(HASH_BE)} y2={y(HASH_BE)} stroke="#9c5a17" strokeWidth="1.6" strokeDasharray="7 6" />
      <g ref={dot}>
        <circle r="9" fill="#12110f" opacity="0.12" />
        <circle r="4.5" fill="#12110f" stroke="#fffdf8" strokeWidth="2.5" />
      </g>
      <line ref={rule} x1={x(START_HOUR)} x2={x(START_HOUR)} y1="10" y2={H - 6} stroke="#12110f" strokeWidth="1" opacity="0.18" />
      <text ref={shadow} x={x(START_HOUR) + 12} y={y(CURVE[START_HOUR]) - 16} fontSize="17" fill="#fffdf8" stroke="#fffdf8" strokeWidth="4" paintOrder="stroke" />
      <text ref={label} x={x(START_HOUR) + 12} y={y(CURVE[START_HOUR]) - 16} fontSize="17" fill="#12110f" fontFamily="ui-monospace, monospace">
        {String(START_HOUR).padStart(2, "0")}:00 ${CURVE[START_HOUR].toFixed(2)}
      </text>
    </svg>
  );
}
