"use client";

import { useEffect, type RefObject } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { stage } from "@/components/scene/stage";
import { CHAPTERS } from "./data";

gsap.registerPlugin(ScrollTrigger);

export function useLandingMotion(root: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    stage.hero = 0;
    stage.mode = 0;
    stage.dark = 0;
    stage.valley = 0;
    stage.instrument = 1;
  }, []);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      stage.scrollVel = Math.max(-36, Math.min(36, y - last));
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const cleanups: Array<() => void> = [];

        // 1. Mask and blur word reveal, each word unmasked independently.
        gsap.from(".hero-word-inner", {
          yPercent: 115,
          filter: "blur(8px)",
          opacity: 0,
          duration: 1,
          ease: "expo.out",
          stagger: 0.05,
        });
        gsap.from(".hero-fade", {
          y: 16,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.07,
          delay: 0.4,
        });

        // 2. The pinned hero. The plate pushes in, the line draws, the copy leaves.
        ScrollTrigger.create({
          trigger: "#top",
          start: "top top",
          end: "bottom bottom",
          onUpdate: (self) => {
            stage.hero = self.progress;
            stage.dark = self.progress * 0.35;
          },
        });
        gsap.to(".hero-copy", {
          yPercent: -14,
          scale: 0.975,
          opacity: 0,
          filter: "blur(7px)",
          ease: "none",
          scrollTrigger: { trigger: "#top", start: "top top", end: "bottom bottom", scrub: true },
        });
        gsap.to(".hero-route", {
          yPercent: 50,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: "#top", start: "top top", end: "bottom bottom", scrub: true },
        });

        // 3. Custom cursor spotlight + tilt on the product frame.
        const frame = root.current?.querySelector<HTMLElement>(".product-frame");
        const spotlight = root.current?.querySelector<HTMLElement>(".spotlight");
        if (frame && spotlight) {
          const moveX = gsap.quickTo(spotlight, "x", { duration: 0.55, ease: "power3.out" });
          const moveY = gsap.quickTo(spotlight, "y", { duration: 0.55, ease: "power3.out" });
          const tiltX = gsap.quickTo(frame, "rotationX", { duration: 0.6, ease: "power3.out" });
          const tiltY = gsap.quickTo(frame, "rotationY", { duration: 0.6, ease: "power3.out" });
          const move = (event: PointerEvent) => {
            const rect = frame.getBoundingClientRect();
            const px = event.clientX - rect.left;
            const py = event.clientY - rect.top;
            moveX(px);
            moveY(py);
            tiltY(((px / rect.width) - 0.5) * 3);
            tiltX(((py / rect.height) - 0.5) * -3);
          };
          const leave = () => {
            moveX(-400);
            moveY(-400);
            tiltX(0);
            tiltY(0);
          };
          frame.addEventListener("pointermove", move);
          frame.addEventListener("pointerleave", leave);
          gsap.set(spotlight, { x: -400, y: -400 });
          cleanups.push(() => {
            frame.removeEventListener("pointermove", move);
            frame.removeEventListener("pointerleave", leave);
          });
        }

        // 4. Data-driven signal trace: the real 24-hour curve draws itself on scroll.
        const trace = root.current?.querySelector<SVGPathElement>(".trace-line");
        if (trace) {
          const length = trace.getTotalLength();
          gsap.set(trace, { strokeDasharray: length, strokeDashoffset: length });
          gsap.to(trace, {
            strokeDashoffset: 0,
            ease: "none",
            scrollTrigger: {
              trigger: ".signal-trace",
              start: "top 85%",
              end: "bottom 45%",
              scrub: 0.6,
            },
          });
        }
        gsap.fromTo(
          ".trace-bar",
          { scaleY: 0, transformOrigin: "bottom center" },
          {
            scaleY: 1,
            ease: "none",
            stagger: { each: 0.012 },
            scrollTrigger: {
              trigger: ".signal-trace",
              start: "top 85%",
              end: "bottom 45%",
              scrub: 0.6,
            },
          },
        );
        ScrollTrigger.create({
          trigger: ".signal-trace",
          start: "top bottom",
          end: "bottom top",
          onUpdate: () => {
            stage.dark = 0.78;
            stage.instrument = 0.7;
            stage.mode = 4;
          },
        });

        // 5. The five questions. Each row changes the instrument behind it.
        gsap.utils.toArray<HTMLElement>(".question-row").forEach((row, index) => {
          gsap.from(row, {
            y: 28,
            opacity: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: { trigger: row, start: "top 88%", once: true },
          });
          ScrollTrigger.create({
            trigger: row,
            start: "top 68%",
            end: "bottom 32%",
            onEnter: () => {
              stage.mode = index;
              stage.dark = 0.92;
              stage.instrument = 1;
            },
            onEnterBack: () => {
              stage.mode = index;
              stage.dark = 0.92;
              stage.instrument = 1;
            },
          });
        });

        // 6. Odometer stats, only once in view.
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
          const target = Number(el.dataset.count);
          const decimals = Number(el.dataset.decimals ?? 0);
          const prefix = el.dataset.prefix ?? "";
          const suffix = el.dataset.suffix ?? "";
          ScrollTrigger.create({
            trigger: el,
            start: "top 92%",
            once: true,
            onEnter: () => {
              const counter = { value: 0 };
              gsap.to(counter, {
                value: target,
                duration: 1.5,
                ease: "power2.out",
                onUpdate: () => {
                  el.textContent = `${prefix}${counter.value.toFixed(decimals)}${suffix}`;
                },
              });
            },
          });
        });

        // 7. Frame entrance and proof.
        gsap.from(".product-frame", {
          y: 46,
          opacity: 0.5,
          scale: 0.97,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".product-frame", start: "top 88%", once: true },
        });
        ScrollTrigger.create({
          trigger: "#proof",
          start: "top bottom",
          end: "bottom top",
          onUpdate: () => {
            stage.dark = 0.96;
            stage.instrument = 0.28;
            stage.mode = 2;
          },
        });

        // 8. The pinned valley. The plate rises, the CTA arrives.
        ScrollTrigger.create({
          trigger: "#desk",
          start: "top bottom",
          end: "top 18%",
          onUpdate: (self) => {
            stage.valley = self.progress;
            stage.dark = 1 - self.progress;
            stage.instrument = 0.2 * (1 - self.progress);
            stage.mode = 4;
          },
        });
        gsap.from(".valley-inner", {
          y: 42,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: { trigger: "#desk", start: "top 70%", once: true },
        });
        gsap.to(".valley-inner", {
          y: -40,
          ease: "none",
          scrollTrigger: { trigger: "#desk", start: "top bottom", end: "bottom bottom", scrub: true },
        });

        // 9. Chapter rail.
        CHAPTERS.forEach(({ id }) => {
          ScrollTrigger.create({
            trigger: `#${id}`,
            start: "top center",
            end: "bottom center",
            onToggle: (self) => {
              document
                .querySelector(`.chapter-dot[data-chapter="${id}"]`)
                ?.classList.toggle("is-active", self.isActive);
            },
          });
        });

        // 10. A visible cursor light, separate from the shader.
        const aura = root.current?.querySelector<HTMLElement>(".cursor-aura");
        const ring = root.current?.querySelector<HTMLElement>(".cursor-ring");
        if (aura && window.matchMedia("(pointer: fine)").matches) {
          const x = gsap.quickTo(aura, "x", { duration: 0.55, ease: "power3" });
          const y = gsap.quickTo(aura, "y", { duration: 0.55, ease: "power3" });
          const rx = ring ? gsap.quickTo(ring, "x", { duration: 0.16, ease: "power3" }) : null;
          const ry = ring ? gsap.quickTo(ring, "y", { duration: 0.16, ease: "power3" }) : null;
          const move = (event: PointerEvent) => {
            gsap.set(aura, { opacity: 0.72 });
            x(event.clientX);
            y(event.clientY);
            if (ring && rx && ry) {
              gsap.set(ring, { opacity: 0.9 });
              rx(event.clientX);
              ry(event.clientY);
            }
          };
          const down = () => {
            if (ring) gsap.to(ring, { scale: 0.72, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" });
          };
          window.addEventListener("pointermove", move, { passive: true });
          window.addEventListener("pointerdown", down, { passive: true });
          cleanups.push(() => {
            window.removeEventListener("pointermove", move);
            window.removeEventListener("pointerdown", down);
          });
        }

        return () => cleanups.forEach((fn) => fn());
      });

      return () => media.revert();
    },
    { scope: root },
  );
}
