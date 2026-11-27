// Gobble Gauntlet — core tuning constants, autumn palette, and stage metadata.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const TURKEY_TUNING = {
  radius: 18,
  walkSpeed: 215,
  dashSpeed: 365,
  maxStamina: 100,
  dashDrainPerSec: 46,
  staminaRegenPerSec: 26,
  flutterDuration: 0.44,
  flutterCooldown: 0.65,
  flutterHeight: 38,
  invulnDuration: 1.5,
  maxLives: 3,
  decoyCooldown: 3.5,
};

export const FARMER_TUNING = {
  radius: 23,
  patrolSpeed: 108,
  searchSpeed: 138,
  chaseSpeed: 188,
  visionRange: 255,
  visionHalfAngle: 0.56,
  hearingRange: 110,
  knifeCooldown: 2.3,
  knifeSpeed: 350,
  loseSightTime: 3.0,
};

export const AUTUMN_PALETTE = {
  farmGround: '#596b38',
  farmPath: '#b58d59',
  barnFloor: '#6b472b',
  barnPlank: '#573820',
  kitchenTileA: '#d9b58f',
  kitchenTileB: '#c4966c',
  hayGold: '#e3b34c',
  pumpkinOrange: '#e67e22',
  mapleRed: '#c0392b',
  emberGlow: '#ff6b35',
  turkeyBody: '#6e3b1e',
  turkeyWing: '#8d4f28',
  turkeyWattle: '#d63031',
  farmerOveralls: '#2e5984',
  farmerShirt: '#c0392b',
  farmerHat: '#dfb459',
};

export const STAGE_METADATA = [
  {
    id: 0,
    shortName: '1/3 FARMYARD',
    title: 'Autumn Farmyard',
    subtitle: 'Slip past Farmer Clem, hide in hay bales, and reach the Barn Gate!',
    clearTitle: 'FARMYARD ESCAPED!',
    clearDesc: 'You vaulted the fence! Next: The Barn & Smokehouse — watch for sizzling ovens!',
    theme: 'farmyard',
    bonus: 500,
  },
  {
    id: 1,
    shortName: '2/3 BARN',
    title: 'Barn & Smokehouse',
    subtitle: 'Weave through cider barrels and roasting ovens to reach the Back Door!',
    clearTitle: 'BARN BREACHED!',
    clearDesc: 'One last sprint: The Farmhouse Kitchen! Dodge carving knives to the Pantry Window!',
    theme: 'barn',
    bonus: 800,
  },
  {
    id: 2,
    shortName: '3/3 KITCHEN',
    title: 'Farmhouse Kitchen',
    subtitle: 'Avoid the roaring cast-iron ovens and leap out the open Pantry Window!',
    clearTitle: 'FREEDOM IN THE WOODS!',
    clearDesc: 'You escaped Thanksgiving dinner and made it to the Autumn Woods!',
    theme: 'kitchen',
    bonus: 1200,
  },
];
