// Stage layouts: Autumn Farmyard (1), Barn & Smokehouse (2), and Farmhouse Kitchen (3).

export function buildStageLayout(stageIndex) {
  if (stageIndex === 0) {
    return {
      index: 0,
      theme: 'farmyard',
      start: { x: 110, y: 360 },
      exit: { x: 1175, y: 315, w: 72, h: 115, label: 'BARN GATE' },
      obstacles: [
        { x: 265, y: 150, w: 96, h: 74, kind: 'hay' },
        { x: 280, y: 495, w: 96, h: 74, kind: 'hay' },
        { x: 545, y: 285, w: 108, h: 86, kind: 'wagon' },
        { x: 790, y: 145, w: 96, h: 74, kind: 'hay' },
        { x: 825, y: 475, w: 96, h: 74, kind: 'hay' },
        { x: 995, y: 280, w: 58, h: 140, kind: 'fence' },
      ],
      hidingSpots: [
        { x: 313, y: 187, r: 58, kind: 'hay', label: 'Hay Bale' },
        { x: 328, y: 532, r: 58, kind: 'hay', label: 'Hay Bale' },
        { x: 838, y: 182, r: 58, kind: 'hay', label: 'Hay Bale' },
        { x: 873, y: 512, r: 58, kind: 'hay', label: 'Hay Bale' },
      ],
      ovens: [
        { x: 645, y: 120, w: 78, h: 66, dir: 'down', cycle: 4.4, phase: 0.8 },
        { x: 645, y: 560, w: 78, h: 66, dir: 'up', cycle: 4.8, phase: 2.6 },
      ],
      slicks: [
        { x: 445, y: 420, r: 44 },
        { x: 940, y: 190, r: 42 },
      ],
      pumpkins: [
        { x: 185, y: 135, r: 22 },
        { x: 215, y: 605, r: 24 },
        { x: 485, y: 130, r: 20 },
        { x: 1080, y: 565, r: 26 },
        { x: 1110, y: 145, r: 21 },
      ],
      corn: [
        { x: 220, y: 290, collected: false, golden: false },
        { x: 390, y: 215, collected: false, golden: false },
        { x: 430, y: 525, collected: false, golden: true },
        { x: 600, y: 210, collected: false, golden: false },
        { x: 690, y: 425, collected: false, golden: false },
        { x: 895, y: 310, collected: false, golden: true },
        { x: 1085, y: 245, collected: false, golden: false },
        { x: 1085, y: 465, collected: false, golden: false },
      ],
      farmers: [
        {
          x: 680,
          y: 355,
          waypoints: [
            { x: 460, y: 200 },
            { x: 760, y: 240 },
            { x: 760, y: 470 },
            { x: 460, y: 480 },
          ],
        },
      ],
    };
  }

  if (stageIndex === 1) {
    return {
      index: 1,
      theme: 'barn',
      start: { x: 105, y: 360 },
      exit: { x: 1175, y: 295, w: 72, h: 125, label: 'KITCHEN DOOR' },
      obstacles: [
        { x: 255, y: 190, w: 76, h: 76, kind: 'barrel' },
        { x: 255, y: 455, w: 76, h: 76, kind: 'barrel' },
        { x: 485, y: 135, w: 110, h: 78, kind: 'hay' },
        { x: 505, y: 330, w: 96, h: 74, kind: 'crate' },
        { x: 485, y: 515, w: 110, h: 78, kind: 'hay' },
        { x: 780, y: 235, w: 86, h: 86, kind: 'barrel' },
        { x: 780, y: 425, w: 86, h: 86, kind: 'barrel' },
        { x: 990, y: 165, w: 72, h: 120, kind: 'crate' },
        { x: 990, y: 455, w: 72, h: 120, kind: 'crate' },
      ],
      hidingSpots: [
        { x: 293, y: 228, r: 54, kind: 'barrel', label: 'Cider Barrel' },
        { x: 293, y: 493, r: 54, kind: 'barrel', label: 'Cider Barrel' },
        { x: 540, y: 174, r: 58, kind: 'hay', label: 'Hay Stack' },
        { x: 540, y: 554, r: 58, kind: 'hay', label: 'Hay Stack' },
        { x: 823, y: 278, r: 56, kind: 'barrel', label: 'Cider Barrel' },
      ],
      ovens: [
        { x: 380, y: 95, w: 78, h: 66, dir: 'down', cycle: 4.0, phase: 0.4 },
        { x: 675, y: 565, w: 78, h: 66, dir: 'up', cycle: 3.9, phase: 2.0 },
        { x: 910, y: 95, w: 78, h: 66, dir: 'down', cycle: 3.8, phase: 1.2 },
      ],
      slicks: [
        { x: 400, y: 365, r: 44 },
        { x: 690, y: 365, r: 46 },
        { x: 930, y: 360, r: 42 },
      ],
      pumpkins: [
        { x: 180, y: 120, r: 22 },
        { x: 180, y: 600, r: 22 },
      ],
      corn: [
        { x: 215, y: 360, collected: false, golden: false },
        { x: 385, y: 245, collected: false, golden: false },
        { x: 405, y: 505, collected: false, golden: true },
        { x: 645, y: 225, collected: false, golden: false },
        { x: 655, y: 465, collected: false, golden: false },
        { x: 880, y: 225, collected: false, golden: true },
        { x: 895, y: 515, collected: false, golden: false },
        { x: 1105, y: 360, collected: false, golden: true },
      ],
      farmers: [
        {
          x: 640,
          y: 240,
          waypoints: [
            { x: 390, y: 230 },
            { x: 700, y: 230 },
            { x: 700, y: 495 },
            { x: 390, y: 495 },
          ],
        },
        {
          x: 935,
          y: 440,
          waypoints: [
            { x: 910, y: 215 },
            { x: 1100, y: 215 },
            { x: 1100, y: 510 },
            { x: 910, y: 510 },
          ],
        },
      ],
    };
  }

  return {
    index: 2,
    theme: 'kitchen',
    start: { x: 105, y: 365 },
    exit: { x: 1178, y: 290, w: 72, h: 135, label: 'PANTRY WINDOW' },
    obstacles: [
      { x: 270, y: 220, w: 120, h: 72, kind: 'island' },
      { x: 270, y: 440, w: 120, h: 72, kind: 'island' },
      { x: 540, y: 295, w: 145, h: 115, kind: 'table' },
      { x: 825, y: 185, w: 110, h: 72, kind: 'island' },
      { x: 825, y: 475, w: 110, h: 72, kind: 'island' },
    ],
    hidingSpots: [
      { x: 330, y: 256, r: 64, kind: 'island', label: 'Under Counter' },
      { x: 330, y: 476, r: 64, kind: 'island', label: 'Under Counter' },
      { x: 612, y: 352, r: 78, kind: 'table', label: 'Under Table' },
      { x: 880, y: 221, r: 62, kind: 'island', label: 'Under Counter' },
      { x: 880, y: 511, r: 62, kind: 'island', label: 'Under Counter' },
    ],
    ovens: [
      { x: 430, y: 88, w: 86, h: 68, dir: 'down', cycle: 3.4, phase: 0.3 },
      { x: 705, y: 88, w: 86, h: 68, dir: 'down', cycle: 3.4, phase: 1.9 },
      { x: 430, y: 566, w: 86, h: 68, dir: 'up', cycle: 3.5, phase: 1.4 },
      { x: 705, y: 566, w: 86, h: 68, dir: 'up', cycle: 3.5, phase: 0.1 },
    ],
    slicks: [
      { x: 455, y: 360, r: 42 },
      { x: 765, y: 360, r: 44 },
      { x: 1020, y: 360, r: 46 },
    ],
    pumpkins: [
      { x: 165, y: 120, r: 20 },
      { x: 165, y: 605, r: 20 },
      { x: 1090, y: 130, r: 22 },
      { x: 1090, y: 590, r: 22 },
    ],
    corn: [
      { x: 215, y: 365, collected: false, golden: false },
      { x: 450, y: 225, collected: false, golden: true },
      { x: 450, y: 495, collected: false, golden: false },
      { x: 612, y: 215, collected: false, golden: false },
      { x: 612, y: 505, collected: false, golden: true },
      { x: 765, y: 255, collected: false, golden: false },
      { x: 985, y: 245, collected: false, golden: true },
      { x: 985, y: 485, collected: false, golden: false },
    ],
    farmers: [
      {
        x: 470,
        y: 250,
        waypoints: [
          { x: 445, y: 200 },
          { x: 755, y: 200 },
          { x: 755, y: 510 },
          { x: 445, y: 510 },
        ],
      },
      {
        x: 1025,
        y: 420,
        waypoints: [
          { x: 985, y: 195 },
          { x: 1110, y: 195 },
          { x: 1110, y: 525 },
          { x: 985, y: 525 },
        ],
      },
    ],
  };
}
