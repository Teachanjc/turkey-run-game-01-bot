export const VIEW_W = 1280;
export const VIEW_H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 300;
export const GOAL_DISTANCE = 1500;
export const GRAVITY = 2400;
export const JUMP_SPEED = 1060;
export const BASE_SPEED = 340;
export const MAX_SPEED = 580;
export const START_LIVES = 3;
export const START_GAP = 240;
export const MAX_GAP = 260;
export const CAUGHT_GAP = 0;
export const STAGES = [
  {
    name: "FARMYARD",
    from: 0,
    skyTop: "#7ec8f2",
    skyMid: "#cfeefb",
    skyLow: "#ffe3a3",
    sun: "#ffd94d",
    hillFar: "#8fbf6a",
    hillNear: "#6da84f",
    ground: "#c98f4e",
    groundDark: "#a96f35",
    accent: "#e2703a",
  },
  {
    name: "THE BARN",
    from: 500,
    skyTop: "#e8823f",
    skyMid: "#f7b267",
    skyLow: "#ffd9a0",
    sun: "#ff9e3d",
    hillFar: "#a8763e",
    hillNear: "#7d5a2e",
    ground: "#b07a3e",
    groundDark: "#8a5c2a",
    accent: "#c94f2e",
  },
  {
    name: "THE KITCHEN",
    from: 1000,
    skyTop: "#2b2a55",
    skyMid: "#4a3a6e",
    skyLow: "#7a4a6e",
    sun: "#f4ead5",
    hillFar: "#3a2f4d",
    hillNear: "#2e2438",
    ground: "#6e4a2f",
    groundDark: "#54371f",
    accent: "#e8a13a",
  },
];
export const OBSTACLES = {
  fence: { w: 64, h: 78, score: 25 },
  hay: { w: 96, h: 58, score: 25 },
  oven: { w: 104, h: 88, score: 50 },
  knife: { w: 54, h: 150, score: 50 },
};
export const PICKUPS = {
  corn: { value: 100, r: 16 },
  feather: { value: 500, r: 18 },
};
export const STORAGE_KEY = "turkey-run-best";
