// Shared, mutable stage state. GSAP writes to it, R3F reads it in useFrame.
// Keeping it outside React avoids a re-render on every scroll frame.
export type ScreenRect = { x: number; y: number; w: number; h: number };

export const stage = {
  hero: 0,
  mode: 0,
  dark: 0,
  valley: 0,
  aurora: 0,
  glass: 0,
  instrument: 1,
  scrollVel: 0,
  pointerU: 0.5,
  pointerV: 0.5,
  pointerX: 0,
  pointerY: 0,
  navRect: null as ScreenRect | null,
  glassRect: null as ScreenRect | null,
};

export type StageState = typeof stage;
