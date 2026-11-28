// Turkey Escape — tuning constants. One place for every number the game
// balances on, so a tweak here retunes the whole run.
export const CONFIG = {
  // Canvas (internal resolution; CSS scales it to the window).
  width: 1280,
  height: 720,
  groundY: 620,

  // The run.
  startSpeed: 420, // px/s of world scroll
  maxSpeed: 780,
  speedPerMetre: 0.9, // extra px/s per metre travelled
  pxPerMetre: 50,
  escapeDistance: 1000, // metres to the forest gate

  // The turkey.
  playerX: 300,
  gravity: 2600,
  jumpVelocity: -1020,
  doubleJumpVelocity: -880,
  slideTime: 0.55, // seconds a slide lasts

  // Lives and the farmer.
  lives: 3,
  farmerStartGap: 150, // px behind the turkey
  farmerGainOnHit: 70, // px the farmer closes in after a stumble
  farmerDriftBack: 9, // px/s the gap recovers while running clean
  farmerCatchGap: 26, // px gap at which the farmer grabs the turkey
  invulnerableTime: 1.6, // seconds of flashing after a hit

  // Spawning (seconds between spawns shrink as the run speeds up).
  spawnMin: 0.85,
  spawnMax: 1.6,
  knifeEveryMin: 6, // seconds, at the earliest
  knifeEveryMax: 11,

  // Scoring.
  pointsPerMetre: 10,
  cornPoints: 50,
  featherPoints: 100,

  // Day cycle: palettes the sky shifts through as distance grows.
  dayStops: [
    { at: 0, sky: ['#8ec9ee', '#dff3ff'], sun: '#ffd94d' },
    { at: 350, sky: ['#a8d8f0', '#fdf3d8'], sun: '#ffcf3d' },
    { at: 650, sky: ['#f7b267', '#f4845f'], sun: '#ff9a3d' },
    { at: 850, sky: ['#5b5f97', '#2d2a4a'], sun: '#f4f1de' },
  ],
};
