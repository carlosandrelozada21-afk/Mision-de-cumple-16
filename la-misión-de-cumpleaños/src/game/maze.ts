import { MazeCannon, MazeGhost, MazePickup, MazeSlime } from './types';

// Viewport logical resolution
export const GAME_WIDTH = 544;
export const GAME_HEIGHT = 352;
export const TILE_SIZE = 32;

// Expanded Grand Ice Maze (27 x 17 tiles = 864 x 544 px) with scrolling camera!
export const MAZE_COLS = 27;
export const MAZE_ROWS = 17;
export const MAZE_WORLD_W = MAZE_COLS * TILE_SIZE;
export const MAZE_WORLD_H = MAZE_ROWS * TILE_SIZE;

// 1 = ice wall, 0 = open snow corridor, S = start, K = key, H = extra heart, E = exit
const MAZE_STRINGS = [
  '111111111111111111111111111',
  '1S00000100000100000100000H1',
  '101110110111010111011011101',
  '100000000010000010000000001',
  '111011101010111010101110111',
  '1K00100010000000001000100K1',
  '101110101110111011101011101',
  '100000100000000000001000001',
  '101110111010111010111011101',
  '100010000010000010000010001',
  '111010111010111010111010111',
  '1H0000001000000000100000001',
  '101111101011101110101111101',
  '100000100000000000001000001',
  '101110101110111011101011101',
  '1K00000000000000000000000E1',
  '111111111111111111111111111',
];

export const MAZE_GRID: number[][] = MAZE_STRINGS.map((row) =>
  row.split('').map((ch) => (ch === '1' ? 1 : 0))
);

export const MAZE_START_TILE = { col: 1, row: 1 };
export const MAZE_EXIT_TILE = { col: 25, row: 15 };

export function tileCenter(col: number, row: number): { x: number; y: number } {
  return {
    x: col * TILE_SIZE + TILE_SIZE / 2,
    y: row * TILE_SIZE + TILE_SIZE / 2,
  };
}

export function createMazePickups(): MazePickup[] {
  const keys: Array<[number, number, string]> = [
    [1, 5, 'key1'],
    [25, 5, 'key2'],
    [1, 15, 'key3'],
  ];
  const hearts: Array<[number, number, string]> = [
    [25, 1, 'heart1'],
    [1, 11, 'heart2'],
  ];
  return [
    ...keys.map(([c, r, id], i) => {
      const p = tileCenter(c, r);
      return { id, kind: 'key' as const, x: p.x, y: p.y, collected: false, phase: i * 1.4 };
    }),
    ...hearts.map(([c, r, id], i) => {
      const p = tileCenter(c, r);
      return { id, kind: 'heart' as const, x: p.x, y: p.y, collected: false, phase: i * 2.1 };
    }),
  ];
}

// Chasing Ice Ghosts
export function createMazeGhosts(): MazeGhost[] {
  const mk = (
    id: number,
    c1: number,
    r1: number,
    c2: number,
    r2: number,
    speed: number,
    startProgress: number
  ): MazeGhost => {
    const p1 = tileCenter(c1, r1);
    const p2 = tileCenter(c2, r2);
    return {
      id,
      x: p1.x + (p2.x - p1.x) * startProgress,
      y: p1.y + (p2.y - p1.y) * startProgress,
      startX: p1.x,
      startY: p1.y,
      endX: p2.x,
      endY: p2.y,
      speed,
      progress: startProgress,
      forward: true,
      chaseTimer: 0,
      alerted: false,
      phaseOffset: id * 1.5,
    };
  };

  return [
    mk(1, 2, 3, 9, 3, 0.34, 0.8),
    mk(2, 17, 3, 24, 3, 0.36, 0.25),
    mk(3, 9, 7, 19, 7, 0.28, 0.5),
    mk(4, 11, 13, 19, 13, 0.32, 0.7),
  ];
}

// Stationary Snow Cannons firing straight snowballs every 2 seconds
export function createMazeCannons(): MazeCannon[] {
  const mk = (
    id: number,
    col: number,
    row: number,
    dirX: number,
    dirY: number,
    initialDelay: number
  ): MazeCannon => {
    const p = tileCenter(col, row);
    return { id, x: p.x, y: p.y, dirX, dirY, timer: initialDelay, flash: 0 };
  };

  return [
    mk(1, 10, 5, 1, 0, 1.2), // shoots right across row 5 central lane
    mk(2, 16, 11, -1, 0, 0.6), // shoots left across row 11 central lane
    mk(3, 12, 15, 1, 0, 1.8), // shoots right along row 15 bottom lane
    mk(4, 5, 11, 0, -1, 1.5), // shoots up along col 5 corridor
  ];
}

// Hopping / Teleporting Ice Slimes blocking corridors
export function createMazeSlimes(): MazeSlime[] {
  const mk = (id: number, tiles: Array<[number, number]>, initialDelay: number): MazeSlime => {
    const spots = tiles.map(([c, r]) => tileCenter(c, r));
    return {
      id,
      x: spots[0].x,
      y: spots[0].y,
      spots,
      spotIdx: 0,
      timer: initialDelay,
      hopAnim: 0,
    };
  };

  return [
    mk(1, [[3, 5], [1, 7], [5, 7]], 2.2),
    mk(2, [[23, 7], [25, 9], [21, 9]], 2.6),
    mk(3, [[9, 11], [7, 13], [5, 15]], 2.4),
  ];
}

export function isWallAt(px: number, py: number): boolean {
  const col = Math.floor(px / TILE_SIZE);
  const row = Math.floor(py / TILE_SIZE);
  if (col < 0 || col >= MAZE_COLS || row < 0 || row >= MAZE_ROWS) return true;
  return MAZE_GRID[row][col] === 1;
}

export function collidesWithMaze(x: number, y: number, halfW = 9, halfH = 8): boolean {
  return (
    isWallAt(x - halfW, y - halfH) ||
    isWallAt(x + halfW, y - halfH) ||
    isWallAt(x - halfW, y + halfH) ||
    isWallAt(x + halfW, y + halfH)
  );
}
