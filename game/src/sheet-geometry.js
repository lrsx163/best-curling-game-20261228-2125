// Sheet geometry: one top-down rink, hack on the left, house on the right.
// Every distance the rules, physics, AI and renderer need lives here.

export const VIEW = { w: 1280, h: 800 };
export const SHEET = { x: 34, y: 104, w: 918, h: 662 };
export const HOUSE = { x: 788, y: 435, r12: 152, r8: 102, r4: 52, button: 19 };
export const HACK = { x: 118, y: 435 };
export const HOG_LINE_X = 318;
export const TEE_LINE_X = HOUSE.x;
export const BACK_LINE_X = 938;
export const CENTRE_Y = HOUSE.y;
export const STONE_R = 21; // big granite: readable at contact-sheet size
export const PANEL_X = 968;

export function distToButton(stone) {
  return Math.hypot(stone.x - HOUSE.x, stone.y - HOUSE.y);
}

export function inHouse(stone) {
  return distToButton(stone) <= HOUSE.r12 + STONE_R;
}

// Free-guard zone: between hog line and tee line, outside the house.
export function inFreeGuardZone(stone) {
  return stone.x > HOG_LINE_X && stone.x < TEE_LINE_X && !inHouse(stone)
    && Math.abs(stone.y - CENTRE_Y) < SHEET.h / 2;
}

export function onSheet(stone) {
  return stone.x > SHEET.x - STONE_R && stone.x < BACK_LINE_X + STONE_R
    && stone.y > SHEET.y + 6 && stone.y < SHEET.y + SHEET.h - 6;
}

// Stones still counting at the end of an end, best first.
export function countingStones(stones) {
  return stones.filter((s) => s.live && inHouse(s))
    .sort((a, b) => distToButton(a) - distToButton(b));
}
