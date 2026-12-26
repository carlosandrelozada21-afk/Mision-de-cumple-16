import {
  GAME_HEIGHT,
  GAME_WIDTH,
  MAZE_COLS,
  MAZE_EXIT_TILE,
  MAZE_GRID,
  MAZE_ROWS,
  MAZE_WORLD_H,
  MAZE_WORLD_W,
  TILE_SIZE,
  tileCenter,
} from './maze';
import { getSprites } from './sprites';
import {
  BossState,
  CannonBall,
  FallingIcicle,
  FireworkRocket,
  FishRainState,
  GamePhase,
  IceBeamState,
  MagicSnowball,
  MazeCannon,
  MazeGhost,
  MazePickup,
  MazeSlime,
  MiniSnowman,
  Particle,
  PlayerState,
  RaceState,
  RainShadow,
  ShockwaveRing,
  SnowFlake,
} from './types';

// 4 evenly spaced doors across the 544px castle hall
export const DOOR_POSITIONS = [
  { index: 0, x: 92, y: 126, label: '1' },
  { index: 1, x: 212, y: 126, label: '2' },
  { index: 2, x: 332, y: 126, label: '3' },
  { index: 3, x: 452, y: 126, label: '4' },
];

export const GUARDIAN_POS = { x: 272, y: 170 };
export const GIFT_POS = { x: 272, y: 178 };
export const RACE_TRACK_LEFT = 86;
export const RACE_TRACK_RIGHT = 458;

const STARS = Array.from({ length: 48 }, (_, i) => ({
  x: ((i * 97 + 29) % (GAME_WIDTH - 12)) + 6,
  y: ((i * 53 + 11) % 150) + 8,
  size: i % 5 === 0 ? 3 : 2,
  phase: i * 0.73,
}));

function safeMod2(val: number): 0 | 1 {
  return (Math.abs(Math.floor(val)) % 2) as 0 | 1;
}

function drawPenguin(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  scale = 2,
  overrideFrame?: 0 | 1
) {
  const sprites = getSprites();
  if (player.invulnTimer > 0 && safeMod2(player.invulnTimer * 18) === 0) {
    return;
  }

  const frame = overrideFrame ?? safeMod2(player.animTimer * 7);
  let img = sprites.penguinDown[frame];
  if (player.dir === 'up') img = sprites.penguinUp[frame];
  else if (player.dir === 'right') img = sprites.penguinRight[frame];
  else if (player.dir === 'left') img = sprites.penguinLeft[frame];

  const w = img.width * scale;
  const h = img.height * scale;
  const shadowY = Math.round(player.y + h * 0.42);

  ctx.fillStyle = 'rgba(5, 8, 24, 0.42)';
  ctx.fillRect(Math.round(player.x - w * 0.34), shadowY - 2, Math.round(w * 0.68), 5);

  const bob = player.moving ? (frame === 1 ? -2 : 0) : 0;
  ctx.drawImage(
    img,
    Math.round(player.x - w / 2),
    Math.round(player.y - h / 2 - player.jumpOffset + bob),
    w,
    h
  );
}

function drawNightSky(ctx: CanvasRenderingContext2D, time: number) {
  const bands = ['#070b1a', '#0c132b', '#111b3d', '#162552', '#1d3068'];
  const bandH = 42;
  bands.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * bandH, GAME_WIDTH, bandH + 2);
  });
  ctx.fillStyle = '#233b7a';
  ctx.fillRect(0, bands.length * bandH, GAME_WIDTH, GAME_HEIGHT);

  const auroraColors = ['rgba(72, 232, 212, 0.14)', 'rgba(130, 118, 255, 0.12)'];
  for (let band = 0; band < 2; band++) {
    ctx.fillStyle = auroraColors[band];
    for (let x = 0; x < GAME_WIDTH; x += 8) {
      const wave =
        Math.sin(x * 0.015 + time * (0.7 + band * 0.25) + band * 2) * 14 +
        Math.cos(x * 0.03 - time * 0.5) * 6;
      const y = Math.round(62 + band * 28 + wave);
      const h = Math.round(14 + Math.sin(x * 0.04 + time) * 4);
      ctx.fillRect(x, y, 8, h);
    }
  }

  STARS.forEach((s) => {
    const twinkle = Math.sin(time * 2.4 + s.phase);
    if (twinkle > -0.35) {
      ctx.fillStyle = twinkle > 0.5 ? '#fff8d6' : '#c8e0ff';
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }
  });

  const mx = 466;
  const my = 46;
  ctx.fillStyle = '#ffeaa0';
  ctx.fillRect(mx - 12, my - 12, 24, 24);
  ctx.fillRect(mx - 16, my - 8, 32, 16);
  ctx.fillRect(mx - 8, my - 16, 16, 32);
  ctx.fillStyle = '#0c132b';
  ctx.fillRect(mx - 6, my - 12, 20, 20);
  ctx.fillRect(mx - 2, my - 16, 16, 24);
}

function drawFestiveGarland(ctx: CanvasRenderingContext2D, yStart: number, time: number) {
  const colors = ['#ff5d8f', '#ffd93d', '#6fffe9', '#ff9f1c', '#c77dff'];
  let idx = 0;
  for (let x = 0; x < GAME_WIDTH; x += 24) {
    const sag = Math.round(Math.sin((x / GAME_WIDTH) * Math.PI * 3) * 8);
    const y = yStart + Math.abs(sag);
    ctx.fillStyle = '#2f3e6e';
    ctx.fillRect(x, y, 24, 2);
    ctx.fillStyle = colors[idx % colors.length];
    ctx.fillRect(x + 4, y + 2, 12, 4);
    ctx.fillRect(x + 6, y + 6, 8, 4);
    ctx.fillRect(x + 8, y + 10, 4, 3);
    const lit = Math.sin(time * 4 + idx) > 0;
    ctx.fillStyle = lit ? '#fff8d6' : colors[(idx + 2) % colors.length];
    ctx.fillRect(x + 19, y + 1, 3, 3);
    idx++;
  }
}

function drawSnow(ctx: CanvasRenderingContext2D, snow: SnowFlake[]) {
  snow.forEach((f) => {
    ctx.fillStyle = `rgba(240, 248, 255, ${f.alpha})`;
    ctx.fillRect(Math.round(f.x), Math.round(f.y), f.size, f.size);
  });
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  particles.forEach((p) => {
    const alpha = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    const s = Math.round(p.size);
    const px = Math.round(p.x - s / 2);
    const py = Math.round(p.y - s / 2);
    if (p.kind === 'star') {
      ctx.fillRect(px, py - s, s, s * 3);
      ctx.fillRect(px - s, py, s * 3, s);
    } else if (p.kind === 'confetti') {
      const squash = Math.max(1, Math.round(s * (0.4 + Math.abs(Math.cos(p.spin)) * 0.6)));
      ctx.fillRect(px, py, s, squash);
    } else {
      ctx.fillRect(px, py, s, s);
    }
  });
  ctx.globalAlpha = 1;
}

export interface RenderContext {
  ctx: CanvasRenderingContext2D;
  phase: GamePhase;
  time: number;
  player: PlayerState;
  snow: SnowFlake[];
  particles: Particle[];
  rockets: FireworkRocket[];
  unlockedDoors: number;
  guardianCleared: boolean;
  giftOpened: boolean;
  nearGift: boolean;
  shakeTimer: number;
  damageFlash: number;
  // Maze
  ghosts: MazeGhost[];
  cannons: MazeCannon[];
  cannonBalls: CannonBall[];
  slimes: MazeSlime[];
  pickups: MazePickup[];
  keysCollected: number;
  // Boss
  boss: BossState;
  snowballs: MagicSnowball[];
  icicles: FallingIcicle[];
  miniSnowmen: MiniSnowman[];
  shockwaves: ShockwaveRing[];
  rainShadows: RainShadow[];
  iceBeam: IceBeamState;
  superCharge: number;
  dashActive: boolean;
  dashCooldownRatio: number;
  // Fish Rain
  fishRain: FishRainState;
  // Race
  race: RaceState;
}

export function renderGame(rc: RenderContext) {
  const { ctx, phase, time } = rc;
  ctx.imageSmoothingEnabled = false;

  ctx.save();
  if (rc.shakeTimer > 0) {
    const mag = Math.min(7, rc.shakeTimer * 20);
    ctx.translate(
      Math.round((Math.random() - 0.5) * mag * 2),
      Math.round((Math.random() - 0.5) * mag * 2)
    );
  }

  if (phase === GamePhase.TITLE) {
    renderTitleScene(ctx, time, rc.snow, rc.particles);
  } else if (phase === GamePhase.MAZE) {
    renderMazeScene(rc);
  } else if (phase === GamePhase.BOSS) {
    renderBossScene(rc);
  } else if (phase === GamePhase.FISH_RAIN) {
    renderFishRainScene(rc);
  } else if (phase === GamePhase.RACE) {
    renderRaceScene(rc);
  } else if (
    phase === GamePhase.DOORS ||
    phase === GamePhase.GIFT ||
    phase === GamePhase.CELEBRATION
  ) {
    renderHallScene(rc);
  } else if (phase === GamePhase.GAME_OVER) {
    drawNightSky(ctx, time);
    drawSnow(ctx, rc.snow);
  }

  if (rc.damageFlash > 0) {
    ctx.fillStyle = `rgba(255, 50, 80, ${Math.min(0.45, rc.damageFlash * 0.9)})`;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }

  ctx.restore();
}

function renderTitleScene(
  ctx: CanvasRenderingContext2D,
  time: number,
  snow: SnowFlake[],
  particles: Particle[]
) {
  const sprites = getSprites();
  drawNightSky(ctx, time);

  const peaks = [
    [0, 210, 120],
    [90, 172, 150],
    [220, 198, 130],
    [330, 168, 170],
    [450, 200, 140],
  ];
  peaks.forEach(([x, y, w]) => {
    for (let dy = 0; dy < 120; dy += 6) {
      const half = Math.round((dy / 120) * (w * 0.75));
      ctx.fillStyle = dy < 24 ? '#dceeff' : dy < 40 ? '#8ab8f2' : '#1b2c5e';
      ctx.fillRect(x + w / 2 - half, y + dy, half * 2, 6);
    }
  });

  ctx.fillStyle = '#b9dcff';
  ctx.fillRect(0, 266, GAME_WIDTH, 90);
  ctx.fillStyle = '#e8f5ff';
  ctx.fillRect(0, 262, GAME_WIDTH, 16);
  ctx.fillStyle = '#f8fcff';
  ctx.fillRect(0, 260, GAME_WIDTH, 6);

  const treeXs = [58, 112, 434, 488];
  treeXs.forEach((tx, i) => {
    const ty = i % 2 === 0 ? 236 : 244;
    ctx.fillStyle = '#5c3c24';
    ctx.fillRect(tx - 4, ty + 18, 8, 12);
    [
      { y: ty - 14, w: 12 },
      { y: ty - 4, w: 22 },
      { y: ty + 8, w: 30 },
    ].forEach((l) => {
      ctx.fillStyle = '#185952';
      ctx.fillRect(tx - l.w / 2, l.y, l.w, 12);
      ctx.fillStyle = '#e8f5ff';
      ctx.fillRect(tx - l.w / 2 + 2, l.y, l.w - 4, 3);
    });
  });

  const gx = 332;
  const gy = 248 + Math.round(Math.sin(time * 3) * 2);
  ctx.fillStyle = 'rgba(5,8,24,0.25)';
  ctx.fillRect(gx - 18, 282, 36, 5);
  ctx.drawImage(sprites.giftClosed, gx - 20, gy - 18, 40, 36);

  const frame = safeMod2(time * 3.5);
  const bounce = Math.round(Math.abs(Math.sin(time * 3.5)) * 7);
  const pw = 16 * 3;
  const ph = 18 * 3;
  ctx.fillStyle = 'rgba(5, 8, 24, 0.25)';
  ctx.fillRect(GAME_WIDTH / 2 - 22, 282, 44, 6);
  ctx.drawImage(
    sprites.penguinDown[frame],
    Math.round(GAME_WIDTH / 2 - pw / 2),
    Math.round(234 - bounce),
    pw,
    ph
  );

  [
    [224, 224],
    [318, 218],
    [358, 240],
  ].forEach(([sx, sy], i) => {
    if (Math.sin(time * 4 + i * 2) > 0.2) {
      ctx.fillStyle = '#ffd93d';
      ctx.fillRect(sx - 1, sy - 4, 2, 8);
      ctx.fillRect(sx - 4, sy - 1, 8, 2);
    }
  });

  drawFestiveGarland(ctx, 10, time);
  drawParticles(ctx, particles);
  drawSnow(ctx, snow);
}

function renderMazeScene(rc: RenderContext) {
  const { ctx, time, player, ghosts, cannons, cannonBalls, slimes, pickups, keysCollected } = rc;
  const sprites = getSprites();

  // Scrolling camera centered smoothly on penguin, clamped to world bounds
  const camX = Math.max(0, Math.min(MAZE_WORLD_W - GAME_WIDTH, Math.round(player.x - GAME_WIDTH / 2)));
  const camY = Math.max(0, Math.min(MAZE_WORLD_H - GAME_HEIGHT, Math.round(player.y - GAME_HEIGHT / 2)));

  ctx.save();
  ctx.translate(-camX, -camY);

  const startCol = Math.max(0, Math.floor(camX / TILE_SIZE));
  const endCol = Math.min(MAZE_COLS - 1, Math.ceil((camX + GAME_WIDTH) / TILE_SIZE));
  const startRow = Math.max(0, Math.floor(camY / TILE_SIZE));
  const endRow = Math.min(MAZE_ROWS - 1, Math.ceil((camY + GAME_HEIGHT) / TILE_SIZE));

  for (let r = startRow; r <= endRow; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const x = c * TILE_SIZE;
      const y = r * TILE_SIZE;
      if (MAZE_GRID[r][c] === 0) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#122147' : '#152752';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = 'rgba(130, 210, 255, 0.14)';
        if ((r * 7 + c * 3) % 4 === 0) {
          ctx.fillRect(x + 8, y + 10, 2, 2);
          ctx.fillRect(x + 22, y + 20, 3, 2);
        }
        if (r > 0 && MAZE_GRID[r - 1][c] === 1) {
          ctx.fillStyle = 'rgba(5, 10, 26, 0.45)';
          ctx.fillRect(x, y, TILE_SIZE, 6);
        }
      } else {
        ctx.fillStyle = '#1d4078';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#bfe9ff';
        ctx.fillRect(x, y, TILE_SIZE, 10);
        ctx.fillStyle = '#eaf8ff';
        ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, 5);
        ctx.fillStyle = '#3b82c4';
        ctx.fillRect(x + 2, y + 10, TILE_SIZE - 4, TILE_SIZE - 14);
        ctx.fillStyle = '#73c2fb';
        ctx.fillRect(x + 5, y + 12, 4, 6);
        ctx.fillRect(x + 9, y + 10, 4, 4);
        ctx.fillStyle = '#132852';
        ctx.fillRect(x, y + TILE_SIZE - 4, TILE_SIZE, 4);
        if (r < MAZE_ROWS - 1 && MAZE_GRID[r + 1][c] === 0) {
          ctx.fillStyle = '#9ee2ff';
          ctx.fillRect(x + 6, y + TILE_SIZE - 2, 3, 4);
          ctx.fillRect(x + 20, y + TILE_SIZE - 2, 3, 5);
        }
      }
    }
  }

  // Exit portal (locked red-gold until all 3 keys collected!)
  const exit = tileCenter(MAZE_EXIT_TILE.col, MAZE_EXIT_TILE.row);
  const unlocked = keysCollected >= 3;
  const pulse = Math.sin(time * 6);
  ctx.fillStyle = unlocked ? '#ffd93d' : '#ff4d6d';
  ctx.fillRect(exit.x - 14, exit.y - 14, 28, 28);
  ctx.fillStyle = unlocked ? (pulse > 0 ? '#6fffe9' : '#3ad4cc') : '#4a1226';
  ctx.fillRect(exit.x - 10, exit.y - 10, 20, 20);
  if (unlocked) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(exit.x - 5 + Math.round(pulse * 2), exit.y - 5, 10, 10);
  } else {
    ctx.fillStyle = '#ffd93d';
    ctx.fillRect(exit.x - 4, exit.y - 2, 8, 7);
    ctx.fillRect(exit.x - 2, exit.y - 6, 4, 4);
  }

  // Keys & extra hearts pickups
  pickups.forEach((p) => {
    if (p.collected) return;
    const bob = Math.round(Math.sin(time * 5 + p.phase) * 3);
    if (p.kind === 'key') {
      ctx.fillStyle = 'rgba(255, 217, 61, 0.25)';
      ctx.fillRect(Math.round(p.x - 12), Math.round(p.y - 12 + bob), 24, 24);
      ctx.drawImage(
        sprites.goldenKey,
        Math.round(p.x - sprites.goldenKey.width * 0.8),
        Math.round(p.y - sprites.goldenKey.height * 0.8 + bob),
        Math.round(sprites.goldenKey.width * 1.6),
        Math.round(sprites.goldenKey.height * 1.6)
      );
    } else {
      ctx.fillStyle = 'rgba(255, 93, 143, 0.25)';
      ctx.fillRect(Math.round(p.x - 11), Math.round(p.y - 11 + bob), 22, 22);
      ctx.drawImage(
        sprites.heartPickup,
        Math.round(p.x - sprites.heartPickup.width),
        Math.round(p.y - sprites.heartPickup.height + bob),
        sprites.heartPickup.width * 2,
        sprites.heartPickup.height * 2
      );
    }
  });

  // Stationary Snow Cannons
  cannons.forEach((cn) => {
    const img = sprites.cannon;
    ctx.fillStyle = 'rgba(5, 8, 24, 0.45)';
    ctx.fillRect(cn.x - 12, cn.y + 8, 24, 5);
    ctx.drawImage(img, Math.round(cn.x - img.width), Math.round(cn.y - img.height), img.width * 2, img.height * 2);
    // Direction nozzle dot
    ctx.fillStyle = cn.flash > 0 ? '#ffd93d' : '#72efdd';
    ctx.fillRect(Math.round(cn.x + cn.dirX * 12 - 3), Math.round(cn.y + cn.dirY * 12 - 3), 6, 6);
  });

  // Cannon snowballs
  cannonBalls.forEach((cb) => {
    ctx.fillStyle = '#0b1026';
    ctx.fillRect(Math.round(cb.x - 7), Math.round(cb.y - 7), 14, 14);
    ctx.fillStyle = '#e8faff';
    ctx.fillRect(Math.round(cb.x - 5), Math.round(cb.y - 5), 10, 10);
    ctx.fillStyle = '#72efdd';
    ctx.fillRect(Math.round(cb.x - 2), Math.round(cb.y - 2), 4, 4);
  });

  // Hopping / Teleporting Ice Slimes
  slimes.forEach((sl) => {
    const f = safeMod2(time * 5 + sl.id);
    const img = sprites.slime[f];
    const hopY = sl.hopAnim > 0 ? Math.sin(sl.hopAnim * Math.PI) * 18 : 0;
    if (sl.timer < 0.45) {
      // Teleport ring telegraph
      ctx.strokeStyle = '#4ef5a8';
      ctx.lineWidth = 2;
      ctx.strokeRect(Math.round(sl.x - 14), Math.round(sl.y - 12), 28, 24);
    }
    ctx.fillStyle = 'rgba(5, 8, 24, 0.38)';
    ctx.fillRect(Math.round(sl.x - 10), Math.round(sl.y + 8), 20, 4);
    ctx.drawImage(
      img,
      Math.round(sl.x - img.width),
      Math.round(sl.y - img.height - hopY),
      img.width * 2,
      img.height * 2
    );
  });

  // Smart Chasing Ice Ghosts
  ghosts.forEach((g) => {
    const eFrame = safeMod2(time * 6 + g.phaseOffset);
    const sprite = sprites.ghost[eFrame];
    const hover = Math.round(Math.sin(time * 5 + g.phaseOffset) * 3);
    ctx.fillStyle = 'rgba(5, 8, 24, 0.38)';
    ctx.fillRect(Math.round(g.x - 10), Math.round(g.y + 10), 20, 4);
    if (g.alerted) {
      ctx.filter = 'hue-rotate(120deg) saturate(1.8)';
    }
    ctx.drawImage(
      sprite,
      Math.round(g.x - sprite.width),
      Math.round(g.y - sprite.height + hover),
      sprite.width * 2,
      sprite.height * 2
    );
    ctx.filter = 'none';
    if (g.alerted) {
      ctx.fillStyle = '#ff3b5c';
      ctx.font = 'bold 10px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('!', Math.round(g.x), Math.round(g.y - 18 + hover));
    }
  });

  drawPenguin(ctx, player, 1.8);
  drawParticles(ctx, rc.particles);
  ctx.restore();

  // Subtle screen snow
  drawSnow(ctx, rc.snow.slice(0, 24));

  // Top-left Key Counter HUD
  ctx.fillStyle = 'rgba(9, 13, 31, 0.88)';
  ctx.fillRect(10, 10, 92, 26);
  ctx.strokeStyle = unlocked ? '#6fffe9' : '#ffd93d';
  ctx.lineWidth = 2;
  ctx.strokeRect(10, 10, 92, 26);
  ctx.drawImage(sprites.goldenKey, 16, 13, 16, 20);
  ctx.fillStyle = unlocked ? '#6fffe9' : '#ffd93d';
  ctx.font = 'bold 10px "Press Start 2P", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${keysCollected}/3`, 38, 28);

  // Top-right Crisp Pixel Minimap so navigating the large maze is joyful!
  const mw = 81;
  const mh = 51;
  const mx = GAME_WIDTH - mw - 10;
  const my = 10;
  ctx.fillStyle = 'rgba(7, 11, 26, 0.88)';
  ctx.fillRect(mx - 2, my - 2, mw + 4, mh + 4);
  ctx.strokeStyle = '#5a78ba';
  ctx.lineWidth = 2;
  ctx.strokeRect(mx - 2, my - 2, mw + 4, mh + 4);

  const cell = 3;
  for (let r = 0; r < MAZE_ROWS; r++) {
    for (let c = 0; c < MAZE_COLS; c++) {
      if (MAZE_GRID[r][c] === 1) {
        ctx.fillStyle = '#335294';
        ctx.fillRect(mx + c * cell, my + r * cell, cell, cell);
      }
    }
  }
  // Minimap pickups
  pickups.forEach((p) => {
    if (p.collected) return;
    ctx.fillStyle = p.kind === 'key' ? '#ffd93d' : '#ff5d8f';
    ctx.fillRect(
      mx + Math.floor(p.x / TILE_SIZE) * cell,
      my + Math.floor(p.y / TILE_SIZE) * cell,
      cell,
      cell
    );
  });
  // Exit
  ctx.fillStyle = unlocked ? '#6fffe9' : '#ff4d6d';
  ctx.fillRect(mx + MAZE_EXIT_TILE.col * cell, my + MAZE_EXIT_TILE.row * cell, cell, cell);
  // Player dot
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(
    mx + Math.floor(player.x / TILE_SIZE) * cell,
    my + Math.floor(player.y / TILE_SIZE) * cell,
    cell + 1,
    cell + 1
  );
}

function renderBossScene(rc: RenderContext) {
  const {
    ctx,
    time,
    boss,
    player,
    snowballs,
    icicles,
    miniSnowmen,
    shockwaves,
    rainShadows,
    iceBeam,
    superCharge,
    dashActive,
    dashCooldownRatio,
  } = rc;
  const sprites = getSprites();

  drawNightSky(ctx, time);

  // Arena floor tint turns reddish in Fury Phase 3!
  ctx.fillStyle = boss.phase === 3 && !boss.defeated ? '#2e1633' : '#1b356b';
  ctx.fillRect(0, 118, GAME_WIDTH, GAME_HEIGHT - 118);

  for (let y = 132; y < GAME_HEIGHT - 12; y += 24) {
    for (let x = 20; x < GAME_WIDTH - 20; x += 24) {
      const even = (Math.floor(x / 24) + Math.floor(y / 24)) % 2 === 0;
      if (boss.phase === 3 && !boss.defeated) {
        ctx.fillStyle = even ? '#361a3b' : '#42204a';
      } else {
        ctx.fillStyle = even ? '#1c3266' : '#223d7a';
      }
      ctx.fillRect(x, y, 24, 24);
    }
  }

  ctx.fillStyle = boss.phase === 3 && !boss.defeated ? '#ff758f' : '#a8dcff';
  ctx.fillRect(16, 126, GAME_WIDTH - 32, 6);
  ctx.fillRect(16, GAME_HEIGHT - 16, GAME_WIDTH - 32, 8);
  ctx.fillRect(16, 126, 6, GAME_HEIGHT - 134);
  ctx.fillRect(GAME_WIDTH - 22, 126, 6, GAME_HEIGHT - 134);

  // Side ice pillars
  [6, GAME_WIDTH - 22].forEach((px) => {
    ctx.fillStyle = boss.phase === 3 && !boss.defeated ? '#8a2846' : '#3b82c4';
    ctx.fillRect(px, 84, 16, 48);
    ctx.fillStyle = '#d9f4ff';
    ctx.fillRect(px, 80, 16, 8);
  });

  // Expanding floor shockwaves (Phase 2 jump slam)
  shockwaves.forEach((sw) => {
    const alpha = Math.max(0.2, 1 - sw.radius / sw.maxRadius);
    ctx.strokeStyle = `rgba(114, 239, 221, ${alpha})`;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(sw.x, sw.y, sw.radius, sw.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Ice rain target shadows (Phase 3 Fury!)
  rainShadows.forEach((rs) => {
    const pct = 1 - rs.timer / rs.maxTimer;
    ctx.fillStyle = `rgba(255, 59, 92, ${0.22 + pct * 0.45})`;
    const r = Math.round(10 + pct * 14);
    ctx.beginPath();
    ctx.ellipse(rs.x, rs.y, r, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff5d8f';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Boss HP Bar & Phase label
  if (!boss.defeated) {
    const barW = 290;
    const barH = 16;
    const barX = Math.round((GAME_WIDTH - barW) / 2);
    const barY = 10;

    ctx.fillStyle = '#070b1a';
    ctx.fillRect(barX - 4, barY - 4, barW + 8, barH + 8);
    ctx.fillStyle = '#33487d';
    ctx.fillRect(barX, barY, barW, barH);

    const ratio = Math.max(0, boss.hp / boss.maxHp);
    const fillW = Math.round(barW * ratio);
    ctx.fillStyle = boss.phase === 3 ? '#ff2a55' : boss.phase === 2 ? '#ff9f1c' : '#4cc9f0';
    ctx.fillRect(barX, barY, fillW, barH);
    ctx.fillStyle = boss.phase === 3 ? '#ff8fa3' : boss.phase === 2 ? '#ffd93d' : '#a8f0ff';
    ctx.fillRect(barX, barY + 2, fillW, 4);

    // Phase markers at 1/3 and 2/3
    ctx.fillStyle = '#070b1a';
    ctx.fillRect(barX + Math.round(barW / 3), barY, 3, barH);
    ctx.fillRect(barX + Math.round((barW * 2) / 3), barY, 3, barH);

    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = boss.phase === 3 ? '#ff9eb0' : '#fff5f7';
    const pName = boss.phase === 3 ? 'FURIA' : `FASE ${boss.phase}`;
    ctx.fillText(`YETI (${pName})  ${Math.max(0, boss.hp)}/${boss.maxHp}`, GAME_WIDTH / 2, barY + 28);
  }

  // Super Ice Beam!
  if (iceBeam.active) {
    const bw = 38 + Math.round(Math.sin(time * 45) * 6);
    ctx.fillStyle = 'rgba(72, 202, 228, 0.55)';
    ctx.fillRect(Math.round(iceBeam.x - bw / 2 - 8), 20, bw + 16, Math.round(player.y - 20));
    ctx.fillStyle = '#72efdd';
    ctx.fillRect(Math.round(iceBeam.x - bw / 2), 20, bw, Math.round(player.y - 20));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(Math.round(iceBeam.x - bw / 4), 20, Math.round(bw / 2), Math.round(player.y - 20));
  }

  // Giant Pixel Yeti Boss
  if (!boss.defeated) {
    const yetiImg = boss.throwAnim > 0 || boss.jumping ? sprites.yetiThrow : sprites.yetiIdle;
    const scale = 3.2;
    const w = yetiImg.width * scale;
    const h = yetiImg.height * scale;
    const bob = boss.jumping ? 0 : Math.round(Math.sin(time * 4) * 3);

    ctx.fillStyle = 'rgba(5, 8, 24, 0.48)';
    ctx.fillRect(Math.round(boss.x - 30), Math.round(boss.baseY + 34), 60, 8);

    if (boss.hitFlash > 0) {
      ctx.filter = 'brightness(2.5)';
    } else if (boss.phase === 3) {
      ctx.filter = 'sepia(1) saturate(5) hue-rotate(-38deg)';
    }
    ctx.drawImage(
      yetiImg,
      Math.round(boss.x - w / 2),
      Math.round(boss.y - h / 2 + bob - boss.jumpOffset),
      Math.round(w),
      Math.round(h)
    );
    ctx.filter = 'none';
  }

  // Mini Snowmen chasing player (Phase 2+)
  miniSnowmen.forEach((ms) => {
    const img = sprites.miniSnowman;
    ctx.fillStyle = 'rgba(5, 8, 24, 0.35)';
    ctx.fillRect(Math.round(ms.x - 10), Math.round(ms.y + 10), 20, 4);
    if (ms.hitFlash > 0) ctx.filter = 'brightness(2.5)';
    ctx.drawImage(
      img,
      Math.round(ms.x - img.width),
      Math.round(ms.y - img.height + Math.round(Math.sin(time * 7 + ms.phase) * 2)),
      img.width * 2,
      img.height * 2
    );
    ctx.filter = 'none';
  });

  // Falling Icicles
  icicles.forEach((ic) => {
    const img = sprites.icicle;
    ctx.fillStyle = 'rgba(72, 202, 228, 0.22)';
    ctx.fillRect(Math.round(ic.x - 10), Math.round(ic.y - 14), 20, 28);
    ctx.drawImage(img, Math.round(ic.x - img.width), Math.round(ic.y - img.height), img.width * 2, img.height * 2);
  });

  // Player magic snowballs
  snowballs.forEach((sb) => {
    const img = sprites.magicBall;
    ctx.fillStyle = 'rgba(114, 239, 221, 0.35)';
    ctx.fillRect(Math.round(sb.x - 9), Math.round(sb.y - 9), 18, 18);
    ctx.drawImage(img, Math.round(sb.x - img.width), Math.round(sb.y - img.height), img.width * 2, img.height * 2);
  });

  // Player (belly-slide sprite during Dash)
  if (dashActive) {
    const pulse = safeMod2(time * 28) === 0;
    ctx.fillStyle = pulse ? 'rgba(255, 217, 61, 0.45)' : 'rgba(114, 239, 221, 0.45)';
    ctx.fillRect(Math.round(player.x - 22), Math.round(player.y - 22), 44, 44);
    const slideImg = sprites.penguinSlide;
    ctx.drawImage(
      slideImg,
      Math.round(player.x - slideImg.width * 1.1),
      Math.round(player.y - slideImg.height * 1.1),
      Math.round(slideImg.width * 2.2),
      Math.round(slideImg.height * 2.2)
    );
  } else {
    drawPenguin(ctx, player, 2);
  }

  // Tiny dash cooldown bar under penguin
  if (dashCooldownRatio > 0) {
    const dw = 28;
    ctx.fillStyle = '#090d1f';
    ctx.fillRect(Math.round(player.x - dw / 2 - 1), Math.round(player.y + 21), dw + 2, 5);
    ctx.fillStyle = '#ffd93d';
    ctx.fillRect(Math.round(player.x - dw / 2), Math.round(player.y + 22), Math.round(dw * (1 - dashCooldownRatio)), 3);
  }

  // Compact Super Ray Charge meter bottom-left of Arena
  const cX = 24;
  const cY = GAME_HEIGHT - 36;
  ctx.fillStyle = '#070b1a';
  ctx.fillRect(cX - 2, cY - 2, 108, 18);
  ctx.strokeStyle = superCharge >= 5 ? '#72efdd' : '#4d67a8';
  ctx.lineWidth = 2;
  ctx.strokeRect(cX - 2, cY - 2, 108, 18);
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < superCharge ? (superCharge >= 5 ? '#72efdd' : '#ffd93d') : '#1c2a52';
    ctx.fillRect(cX + 2 + i * 20, cY + 2, 17, 10);
  }
  ctx.font = 'bold 7px "Press Start 2P", monospace';
  ctx.textAlign = 'left';
  ctx.fillStyle = superCharge >= 5 ? '#72efdd' : '#9eb6f0';
  ctx.fillText(superCharge >= 5 ? 'RAYO [E/C]!' : `RAYO ${superCharge}/5`, cX, cY - 6);

  drawParticles(ctx, rc.particles);
  drawSnow(ctx, rc.snow.slice(0, 34));
}

function renderHallScene(rc: RenderContext) {
  const { ctx, time, unlockedDoors, guardianCleared, giftOpened, nearGift } = rc;
  const sprites = getSprites();

  ctx.fillStyle = '#0d1430';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  for (let y = 0; y < 142; y += 16) {
    const offset = ((y / 16) % 2) * 16;
    for (let x = -16; x < GAME_WIDTH + 16; x += 32) {
      ctx.fillStyle = (x + y) % 64 === 0 ? '#1b2854' : '#162148';
      ctx.fillRect(x + offset, y, 30, 14);
      ctx.fillStyle = '#24366e';
      ctx.fillRect(x + offset, y, 30, 2);
    }
  }

  ctx.fillStyle = '#3d5a99';
  ctx.fillRect(0, 136, GAME_WIDTH, 6);
  ctx.fillStyle = '#ffd93d';
  ctx.fillRect(0, 140, GAME_WIDTH, 2);

  for (let y = 142; y < GAME_HEIGHT; y += 24) {
    for (let x = 0; x < GAME_WIDTH; x += 24) {
      const even = (x / 24 + y / 24) % 2 === 0;
      ctx.fillStyle = even ? '#1f2d59' : '#26376b';
      ctx.fillRect(x, y, 24, 24);
    }
  }

  ctx.fillStyle = '#781d38';
  ctx.fillRect(216, 142, 112, GAME_HEIGHT - 142);
  ctx.fillStyle = '#a3284d';
  ctx.fillRect(224, 142, 96, GAME_HEIGHT - 142);
  ctx.fillStyle = '#ffd93d';
  ctx.fillRect(220, 142, 4, GAME_HEIGHT - 142);
  ctx.fillRect(320, 142, 4, GAME_HEIGHT - 142);

  DOOR_POSITIONS.forEach((d) => {
    ctx.fillStyle = '#8d2444';
    ctx.fillRect(d.x - 22, 142, 44, 38);
    ctx.fillStyle = '#ffd93d';
    ctx.fillRect(d.x - 22, 178, 44, 4);
  });

  [32, 152, 272, 392, 512].forEach((tx, i) => {
    const ty = 78;
    ctx.fillStyle = 'rgba(255, 210, 90, 0.14)';
    ctx.fillRect(tx - 16, ty - 20, 32, 34);
    ctx.fillStyle = '#6c4928';
    ctx.fillRect(tx - 3, ty, 6, 18);
    ctx.fillStyle = '#ffd93d';
    const flicker = Math.sin(time * 12 + i * 2) > 0 ? 0 : 2;
    ctx.fillRect(tx - 5, ty - 10 + flicker, 10, 10 - flicker);
    ctx.fillStyle = '#ff6b35';
    ctx.fillRect(tx - 3, ty - 14 + flicker, 6, 8);
  });

  // 4 Interactive Arched Doors
  DOOR_POSITIONS.forEach((d) => {
    const isUnlocked = d.index < unlockedDoors;
    const isNext = d.index === unlockedDoors && unlockedDoors < 4;
    const dx = d.x - 28;
    const dy = 54;

    ctx.fillStyle = '#4e6aa8';
    ctx.fillRect(dx - 5, dy - 5, 66, 91);
    ctx.fillStyle = '#8cb1f5';
    ctx.fillRect(dx - 5, dy - 5, 66, 4);

    if (isUnlocked) {
      ctx.fillStyle = '#18244a';
      ctx.fillRect(dx, dy, 56, 86);
      ctx.fillStyle = '#2dc698';
      ctx.fillRect(dx + 6, dy + 8, 44, 74);
      ctx.fillStyle = '#8fffe0';
      const shimmer = Math.round(Math.sin(time * 5 + d.index) * 3);
      ctx.fillRect(dx + 16, dy + 16 + shimmer, 24, 54);
    } else {
      ctx.fillStyle = d.index === 3 ? '#5e235c' : '#6d3b27';
      ctx.fillRect(dx, dy, 56, 86);
      ctx.fillStyle = d.index === 3 ? '#8d3689' : '#8f5035';
      ctx.fillRect(dx + 4, dy + 4, 21, 32);
      ctx.fillRect(dx + 31, dy + 4, 21, 32);
      ctx.fillRect(dx + 4, dy + 44, 21, 36);
      ctx.fillRect(dx + 31, dy + 44, 21, 36);
      ctx.fillStyle = isNext ? '#ffd93d' : '#a9956b';
      ctx.fillRect(dx + 19, dy + 32, 18, 20);
      ctx.fillStyle = '#1b1409';
      ctx.fillRect(dx + 25, dy + 39, 6, 8);
    }

    ctx.fillStyle = isUnlocked ? '#2dc698' : isNext ? '#ffd93d' : '#3a4f7a';
    ctx.fillRect(d.x - 11, dy - 22, 22, 18);
    ctx.fillStyle = '#090d1f';
    ctx.font = 'bold 11px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(isUnlocked ? '✓' : d.label, d.x, dy - 9);

    if (isNext) {
      const ay = Math.round(dy - 36 + Math.sin(time * 7) * 4);
      ctx.fillStyle = '#ffd93d';
      ctx.fillRect(d.x - 7, ay, 14, 4);
      ctx.fillRect(d.x - 4, ay + 4, 8, 4);
      ctx.fillRect(d.x - 2, ay + 8, 4, 3);
    }
  });

  if (unlockedDoors >= 4) {
    drawFestiveGarland(ctx, 8, time);
    const pedX = GIFT_POS.x;
    const pedY = GIFT_POS.y;

    if (guardianCleared) {
      ctx.save();
      ctx.translate(pedX, pedY);
      for (let i = 0; i < 8; i++) {
        const ang = time * (giftOpened ? 1.8 : 0.7) + (i * Math.PI * 2) / 8;
        ctx.fillStyle =
          i % 2 === 0 ? 'rgba(255, 224, 102, 0.22)' : 'rgba(255, 117, 143, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(ang - 0.16) * 140, Math.sin(ang - 0.16) * 140);
        ctx.lineTo(Math.cos(ang + 0.16) * 140, Math.sin(ang + 0.16) * 140);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.fillStyle = '#1b264f';
    ctx.fillRect(pedX - 46, pedY + 18, 92, 22);
    ctx.fillStyle = '#ffd93d';
    ctx.fillRect(pedX - 42, pedY + 14, 84, 6);

    const giftSprite = giftOpened ? sprites.giftOpen : sprites.giftClosed;
    const pulse = !giftOpened && guardianCleared ? Math.sin(time * 6) * 3 : 0;
    const gw = giftSprite.width * 3;
    const gh = giftSprite.height * 3;
    ctx.drawImage(
      giftSprite,
      Math.round(pedX - gw / 2),
      Math.round(pedY - gh / 2 - 4 - Math.abs(pulse)),
      gw,
      gh
    );

    if (!guardianCleared) {
      ctx.strokeStyle = `rgba(199, 125, 255, ${0.55 + Math.sin(time * 5) * 0.25})`;
      ctx.lineWidth = 4;
      ctx.strokeRect(pedX - 42, pedY - 38, 84, 72);
      const gHover = Math.round(Math.sin(time * 4) * 5);
      const gs = sprites.guardian;
      ctx.fillStyle = 'rgba(10, 8, 28, 0.45)';
      ctx.fillRect(GUARDIAN_POS.x - 24, GUARDIAN_POS.y + 42, 48, 6);
      ctx.drawImage(
        gs,
        Math.round(GUARDIAN_POS.x - gs.width * 1.5),
        Math.round(GUARDIAN_POS.y - gs.height * 1.3 + gHover + 12),
        gs.width * 3,
        gs.height * 3
      );
    } else if (!giftOpened && nearGift) {
      const ay = Math.round(pedY - 52 + Math.sin(time * 7) * 4);
      ctx.fillStyle = '#ffd93d';
      ctx.fillRect(pedX - 7, ay, 14, 4);
      ctx.fillRect(pedX - 4, ay + 4, 8, 4);
      ctx.fillRect(pedX - 2, ay + 8, 4, 3);
    }
  }

  drawPenguin(ctx, rc.player, 2);

  rc.rockets.forEach((rkt) => {
    if (!rkt.exploded) {
      ctx.fillStyle = rkt.color;
      ctx.fillRect(Math.round(rkt.x - 2), Math.round(rkt.y - 4), 4, 8);
      ctx.fillStyle = '#fff8d6';
      ctx.fillRect(Math.round(rkt.x - 1), Math.round(rkt.y + 4), 2, 4);
    }
  });

  drawParticles(ctx, rc.particles);
  if (rc.phase === GamePhase.CELEBRATION) {
    drawSnow(ctx, rc.snow.slice(0, 20));
  }
}

function renderFishRainScene(rc: RenderContext) {
  const { ctx, time, player, fishRain } = rc;
  const sprites = getSprites();

  drawNightSky(ctx, time);

  // Snowy ground strip at bottom
  ctx.fillStyle = '#b9dcff';
  ctx.fillRect(0, GAME_HEIGHT - 44, GAME_WIDTH, 44);
  ctx.fillStyle = '#e8f5ff';
  ctx.fillRect(0, GAME_HEIGHT - 48, GAME_WIDTH, 10);

  // Falling drops (gold fish, silver bonus fish, ice bombs)
  fishRain.drops.forEach((d) => {
    if (d.kind === 'bomb') {
      const img = sprites.bomb;
      const wobble = Math.round(Math.sin(time * 14 + d.phase) * 2);
      ctx.fillStyle = 'rgba(255, 59, 92, 0.25)';
      ctx.fillRect(Math.round(d.x - 15), Math.round(d.y - 12), 30, 26);
      ctx.drawImage(
        img,
        Math.round(d.x - img.width + wobble),
        Math.round(d.y - img.height),
        img.width * 2,
        img.height * 2
      );
    } else {
      const f = safeMod2(time * 7 + d.phase);
      const img = d.kind === 'bonus' ? sprites.silverFish[f] : sprites.goldFish[f];
      ctx.fillStyle = d.kind === 'bonus' ? 'rgba(114, 239, 221, 0.35)' : 'rgba(255, 224, 102, 0.28)';
      ctx.fillRect(Math.round(d.x - 14), Math.round(d.y - 10), 28, 22);
      ctx.drawImage(
        img,
        Math.round(d.x - img.width),
        Math.round(d.y - img.height),
        img.width * 2,
        img.height * 2
      );
    }
  });

  drawPenguin(ctx, player, 2.2);
  drawParticles(ctx, rc.particles);
  drawSnow(ctx, rc.snow.slice(0, 24));

  // Crisp Fish & Timer HUD inside arena
  ctx.fillStyle = 'rgba(9, 13, 31, 0.9)';
  ctx.fillRect(12, 12, 152, 30);
  ctx.strokeStyle = '#ffd93d';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 12, 152, 30);
  ctx.drawImage(sprites.goldFish[0], 18, 19, 24, 16);
  ctx.fillStyle = '#ffd93d';
  ctx.font = 'bold 10px "Press Start 2P", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${fishRain.caught}/${fishRain.goal}`, 48, 32);

  const secs = Math.max(0, Math.ceil(fishRain.timeLeft));
  ctx.fillStyle = 'rgba(9, 13, 31, 0.9)';
  ctx.fillRect(GAME_WIDTH - 122, 12, 110, 30);
  ctx.strokeStyle = secs <= 12 ? '#ff4d6d' : '#72efdd';
  ctx.strokeRect(GAME_WIDTH - 122, 12, 110, 30);
  ctx.fillStyle = secs <= 12 ? '#ff758f' : '#72efdd';
  ctx.textAlign = 'center';
  ctx.fillText(`${secs}s`, GAME_WIDTH - 67, 32);
}

function renderRaceScene(rc: RenderContext) {
  const { ctx, time, player, race } = rc;
  const sprites = getSprites();

  ctx.fillStyle = '#cbe6ff';
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const treeSpacing = 88;
  const treeOffset = Math.floor(race.scrollY % treeSpacing);
  for (let y = -treeSpacing; y < GAME_HEIGHT + treeSpacing; y += treeSpacing) {
    const ty = y + treeOffset;
    [38, GAME_WIDTH - 38].forEach((tx, side) => {
      const shift = side === 1 ? 44 : 0;
      const drawY = ((ty + shift) % (GAME_HEIGHT + treeSpacing)) - 40;
      ctx.fillStyle = '#5c3c24';
      ctx.fillRect(tx - 4, drawY + 18, 8, 12);
      ctx.fillStyle = '#185952';
      ctx.fillRect(tx - 16, drawY + 6, 32, 14);
      ctx.fillRect(tx - 12, drawY - 4, 24, 12);
      ctx.fillRect(tx - 7, drawY - 12, 14, 10);
      ctx.fillStyle = '#f0f8ff';
      ctx.fillRect(tx - 12, drawY - 4, 24, 3);
      ctx.fillRect(tx - 7, drawY - 12, 14, 3);
    });
  }

  const trackW = RACE_TRACK_RIGHT - RACE_TRACK_LEFT;
  ctx.fillStyle = '#3b82c4';
  ctx.fillRect(RACE_TRACK_LEFT - 14, 0, 14, GAME_HEIGHT);
  ctx.fillRect(RACE_TRACK_RIGHT, 0, 14, GAME_HEIGHT);
  ctx.fillStyle = '#eaf8ff';
  ctx.fillRect(RACE_TRACK_LEFT - 10, 0, 6, GAME_HEIGHT);
  ctx.fillRect(RACE_TRACK_RIGHT + 4, 0, 6, GAME_HEIGHT);

  ctx.fillStyle = '#19356e';
  ctx.fillRect(RACE_TRACK_LEFT, 0, trackW, GAME_HEIGHT);

  const bandStep = 64;
  const bandOff = Math.floor(race.scrollY % bandStep);
  for (let y = -bandStep; y < GAME_HEIGHT + bandStep; y += bandStep) {
    const by = y + bandOff;
    ctx.fillStyle = '#1f4287';
    ctx.fillRect(RACE_TRACK_LEFT, by, trackW, 28);
    ctx.fillStyle = 'rgba(186, 232, 255, 0.32)';
    const l1 = Math.round(RACE_TRACK_LEFT + trackW / 4);
    const l2 = Math.round(RACE_TRACK_LEFT + trackW / 2);
    const l3 = Math.round(RACE_TRACK_LEFT + (trackW * 3) / 4);
    [l1, l2, l3].forEach((lx) => ctx.fillRect(lx - 2, by + 6, 4, 20));
  }

  if (race.turboTimer > 0) {
    ctx.fillStyle = 'rgba(255, 224, 102, 0.38)';
    for (let i = 0; i < 10; i++) {
      const lx = RACE_TRACK_LEFT + 18 + ((i * 47 + Math.floor(time * 90)) % (trackW - 36));
      const ly = Math.floor((time * 680 + i * 97) % GAME_HEIGHT);
      ctx.fillRect(lx, ly, 3, 28);
    }
  }

  // Finish line
  const distToFinish = race.targetDistance - race.distance;
  if (distToFinish < 420) {
    const finishY = Math.round(player.y - distToFinish * 0.85);
    if (finishY > -32 && finishY < GAME_HEIGHT + 32) {
      const sq = 16;
      for (let x = RACE_TRACK_LEFT; x < RACE_TRACK_RIGHT; x += sq) {
        const colIdx = Math.floor((x - RACE_TRACK_LEFT) / sq);
        for (let row = 0; row < 2; row++) {
          ctx.fillStyle = (colIdx + row) % 2 === 0 ? '#ffffff' : '#0b1026';
          ctx.fillRect(x, finishY + row * sq, Math.min(sq, RACE_TRACK_RIGHT - x), sq);
        }
      }
      ctx.fillStyle = '#ffd93d';
      ctx.fillRect(RACE_TRACK_LEFT, finishY - 4, trackW, 4);
      ctx.font = 'bold 10px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffd93d';
      ctx.fillText('META', GAME_WIDTH / 2, finishY - 12);
    }
  }

  // Track objects (ramps, oil, rocks, fish, shields)
  race.objects.forEach((obj) => {
    if (obj.used && obj.kind !== 'oil' && obj.kind !== 'ramp') return;
    if (obj.kind === 'ramp') {
      const img = sprites.ramp;
      ctx.drawImage(
        img,
        Math.round(obj.x - img.width * 1.4),
        Math.round(obj.y - img.height * 1.4),
        Math.round(img.width * 2.8),
        Math.round(img.height * 2.8)
      );
    } else if (obj.kind === 'oil') {
      ctx.fillStyle = '#120d26';
      ctx.beginPath();
      ctx.ellipse(obj.x, obj.y, 24, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4c2c7a';
      ctx.beginPath();
      ctx.ellipse(obj.x - 5, obj.y - 3, 10, 4, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#257d78';
      ctx.beginPath();
      ctx.ellipse(obj.x + 8, obj.y + 3, 7, 3, -0.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (obj.kind === 'rock') {
      const img = sprites.rock;
      ctx.fillStyle = 'rgba(5, 8, 24, 0.38)';
      ctx.fillRect(Math.round(obj.x - 16), Math.round(obj.y + 8), 32, 6);
      ctx.drawImage(
        img,
        Math.round(obj.x - img.width * 1.15),
        Math.round(obj.y - img.height * 1.15),
        Math.round(img.width * 2.3),
        Math.round(img.height * 2.3)
      );
    } else if (obj.kind === 'fish') {
      const f = safeMod2(time * 7 + obj.phase);
      const img = sprites.goldFish[f];
      const bob = Math.round(Math.sin(time * 6 + obj.phase) * 3);
      ctx.fillStyle = 'rgba(255, 224, 102, 0.32)';
      ctx.fillRect(Math.round(obj.x - 16), Math.round(obj.y - 12 + bob), 32, 24);
      ctx.drawImage(
        img,
        Math.round(obj.x - img.width),
        Math.round(obj.y - img.height + bob),
        img.width * 2,
        img.height * 2
      );
    } else if (obj.kind === 'shield') {
      const img = sprites.shield;
      const bob = Math.round(Math.sin(time * 6 + obj.phase) * 3);
      ctx.fillStyle = 'rgba(114, 239, 221, 0.32)';
      ctx.fillRect(Math.round(obj.x - 15), Math.round(obj.y - 15 + bob), 30, 30);
      ctx.drawImage(
        img,
        Math.round(obj.x - img.width),
        Math.round(obj.y - img.height + bob),
        img.width * 2,
        img.height * 2
      );
    }
  });

  // 3 Smart Rival Penguins
  race.rivals.forEach((rv) => {
    const delta = rv.progress - race.distance;
    const ry = Math.round(player.y - delta * 0.65);
    if (ry < -45 || ry > GAME_HEIGHT + 45) return;
    const img =
      rv.kind === 'purple'
        ? sprites.rivalPurple
        : rv.kind === 'mint'
          ? sprites.rivalMint
          : sprites.rivalOrange;
    if (rv.turboTimer > 0) {
      ctx.fillStyle = 'rgba(255, 217, 61, 0.45)';
      ctx.fillRect(Math.round(rv.x - 18), Math.round(ry - 14), 36, 36);
    }
    ctx.fillStyle = 'rgba(5, 8, 24, 0.35)';
    ctx.fillRect(Math.round(rv.x - 12), Math.round(ry + 12), 24, 5);
    ctx.drawImage(
      img,
      Math.round(rv.x - img.width * 1.05),
      Math.round(ry - img.height * 1.05),
      Math.round(img.width * 2.1),
      Math.round(img.height * 2.1)
    );
  });

  // Player sliding penguin with Jump, Turbo, Shield & Oil-Slip feedback
  const isAirborne = race.jumpTimer > 0;
  const jumpHeight = isAirborne ? Math.sin(Math.min(1, race.jumpTimer / 0.85) * Math.PI) * 28 : 0;
  const scale = isAirborne ? 2.5 : 2.2;
  const shakeX = race.bumpTimer > 0 ? Math.round(Math.sin(time * 45) * 4) : 0;

  if (race.turboTimer > 0) {
    ctx.fillStyle = safeMod2(time * 22) === 0 ? 'rgba(255, 217, 61, 0.5)' : 'rgba(114, 239, 221, 0.5)';
    ctx.fillRect(Math.round(player.x - 20), Math.round(player.y - 16 - jumpHeight), 40, 40);
  }
  if (race.hasShield) {
    ctx.strokeStyle = '#72efdd';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(Math.round(player.x), Math.round(player.y - jumpHeight), 24, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = isAirborne ? 'rgba(5, 8, 24, 0.25)' : 'rgba(5, 8, 24, 0.42)';
  ctx.fillRect(Math.round(player.x - 13 + shakeX), Math.round(player.y + 13), 26, 5);

  const pImg = sprites.penguinSlide;
  ctx.save();
  ctx.translate(Math.round(player.x + shakeX), Math.round(player.y - jumpHeight));
  if (race.slipTimer > 0) {
    ctx.rotate(Math.sin(time * 22) * 0.45);
  }
  ctx.drawImage(
    pImg,
    Math.round(-(pImg.width * scale) / 2),
    Math.round(-(pImg.height * scale) / 2),
    Math.round(pImg.width * scale),
    Math.round(pImg.height * scale)
  );
  ctx.restore();

  drawParticles(ctx, rc.particles);

  let rank = 1;
  race.rivals.forEach((rv) => {
    if (rv.progress > race.distance) rank++;
  });

  ctx.fillStyle = '#090d1f';
  ctx.fillRect(10, 12, 68, 30);
  ctx.strokeStyle = rank === 1 ? '#ffd93d' : '#7ea6ff';
  ctx.lineWidth = 3;
  ctx.strokeRect(10, 12, 68, 30);
  ctx.font = 'bold 11px "Press Start 2P", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = rank === 1 ? '#ffd93d' : '#f4f7ff';
  ctx.fillText(`${rank}°/4`, 44, 32);

  if (race.turboTimer > 0 || race.jumpTimer > 0) {
    ctx.fillStyle = '#ffd93d';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(race.jumpTimer > 0 ? '¡SALTO!' : 'TURBO ★', GAME_WIDTH / 2, 24);
  } else if (race.slipTimer > 0) {
    ctx.fillStyle = '#c77dff';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('¡RESBALÓN!', GAME_WIDTH / 2, 24);
  }

  // Right-side progress track
  const pgX = GAME_WIDTH - 24;
  const pgY = 36;
  const pgH = GAME_HEIGHT - 72;
  ctx.fillStyle = '#090d1f';
  ctx.fillRect(pgX - 4, pgY - 4, 16, pgH + 8);
  ctx.fillStyle = '#2a3f75';
  ctx.fillRect(pgX, pgY, 8, pgH);
  ctx.fillStyle = '#ffd93d';
  ctx.fillRect(pgX - 2, pgY, 12, 4);
  race.rivals.forEach((rv) => {
    const t = Math.min(1, Math.max(0, rv.progress / race.targetDistance));
    ctx.fillStyle = rv.kind === 'purple' ? '#c77dff' : rv.kind === 'mint' ? '#6fffe9' : '#ff9f1c';
    ctx.fillRect(pgX - 1, Math.round(pgY + pgH - t * pgH - 3), 10, 5);
  });
  const pt = Math.min(1, Math.max(0, race.distance / race.targetDistance));
  ctx.fillStyle = '#ff5d8f';
  ctx.fillRect(pgX - 3, Math.round(pgY + pgH - pt * pgH - 4), 14, 8);
}
