// Shared, mutable stage state. GSAP writes to it, R3F reads it in useFrame.
// Keeping it outside React avoids a re-render on every scroll frame.
export const stage = {
  hero: 0,
  mode: 0,
  dark: 0,
  valley: 0,
  instrument: 1,
  scrollVel: 0,
  pointerU: 0.5,
  pointerV: 0.5,
  pointerX: 0,
  pointerY: 0,
};

export type StageState = typeof stage;
