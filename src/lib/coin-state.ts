// Where the five area coins are on screen. The story writes this as the page scrolls;
// the 3D layer reads it every frame. No Three.js here, so the page can load without it.

export interface Coin {
  /** Centre, in viewport pixels. */
  x: number;
  y: number;
  /** Diameter, in pixels. */
  size: number;
  /** Which way it faces, in radians: 0 is straight at the reader. */
  turn: number;
  /** 0 sharp, 1 out of the camera's focus. */
  blur: number;
  /** How far towards the reader, in scene units. */
  depth: number;
  opacity: number;
}

export const coinState: Coin[] = Array.from({ length: 5 }, () => ({
  x: 0,
  y: 0,
  size: 0,
  turn: 0,
  blur: 0,
  depth: 0,
  opacity: 0,
}));

/** 0 shows the 3D mark, 1 puts it away: the coins have the stage to themselves. */
export const markState = { hidden: 0 };
