"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import ChapterRail from "@/components/landing/ChapterRail";
import Hero from "@/components/landing/Hero";
import ProductFrame from "@/components/landing/ProductFrame";
import Proof from "@/components/landing/Proof";
import Questions from "@/components/landing/Questions";
import SignalTrace from "@/components/landing/SignalTrace";
import ValleyCta from "@/components/landing/ValleyCta";
import { useLandingMotion } from "@/components/landing/useLandingMotion";

const SceneStage = dynamic(() => import("@/components/scene/SceneStage"), { ssr: false });

export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  useLandingMotion(root);

  return (
    <div ref={root} className="relative min-h-screen bg-transparent text-zinc-200">
      <SceneStage />
      <div className="cursor-aura" aria-hidden />
      <div className="cursor-ring" aria-hidden />
      <div className="tawt-grain" aria-hidden />
      <SiteHeader />
      <ChapterRail />

      <main className="relative z-10">
        <Hero />
        <ProductFrame />
        <SignalTrace />
        <Questions />
        <Proof />
        <ValleyCta />
        <SiteFooter />
      </main>
    </div>
  );
}
