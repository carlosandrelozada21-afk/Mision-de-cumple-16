export enum GamePhase {
  TITLE = 'TITLE',
  MAZE = 'MAZE',
  BOSS = 'BOSS',
  DOORS = 'DOORS',
  FISH_RAIN = 'FISH_RAIN',
  RACE = 'RACE',
  GIFT = 'GIFT',
  CELEBRATION = 'CELEBRATION',
  GAME_OVER = 'GAME_OVER',
}

export type Direction = 'down' | 'up' | 'left' | 'right';

export interface TriviaOption {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  label: string;
}

export interface TriviaQuestion {
  key: string;
  doorIndex: number; // 0..3 for doors, 4 for Guardian
  title: string;
  badge: string;
  prompt: string;
  options: TriviaOption[];
  correctId: 'A' | 'B' | 'C' | 'D' | 'E';
  successText: string;
  wrongText: string;
  isGuardian?: boolean;
  isDoublePartA?: boolean;
}

export const TRIVIA_QUESTIONS: Record<string, TriviaQuestion> = {
  door1: {
    key: 'door1',
    doorIndex: 0,
    title: 'Puerta 1 de 4',
    badge: 'PUERTA 1/4',
    prompt: '¿Cuál de estos es un artista que escucho?',
    options: [
      { id: 'A', label: 'Bad Bunny' },
      { id: 'B', label: 'André Rieu' },
      { id: 'C', label: 'Taylor Swift' },
      { id: 'D', label: 'Luis Miguel' },
    ],
    correctId: 'B',
    successText: '¡Correcto! Nada supera un buen vals de André Rieu. Primera puerta abierta.',
    wrongText: '¡Error! Esa no es la música que escucho. Pierdes una vida, intenta de nuevo.',
  },
  door2: {
    key: 'door2',
    doorIndex: 1,
    title: 'Puerta 2 de 4',
    badge: 'PUERTA 2/4',
    prompt: '¿En qué salón estuve en el año 2025?',
    options: [
      { id: 'A', label: '3ro A' },
      { id: 'B', label: '4to B' },
      { id: 'C', label: '3ro J' },
      { id: 'D', label: '2do C' },
    ],
    correctId: 'C',
    successText: '¡Exacto! El legendario 3ro J. Ya vas a la mitad de las puertas.',
    wrongText: '¡Nop! Ese no era mi salón en 2025. Pierdes una vida, intenta de nuevo.',
  },
  door3: {
    key: 'door3',
    doorIndex: 2,
    title: 'Puerta 3 de 4',
    badge: 'PUERTA 3/4',
    prompt: '¿Cuál de estos animales te regalé en versión peluche?',
    options: [
      { id: 'A', label: 'Oso panda' },
      { id: 'B', label: 'Perrito' },
      { id: 'C', label: 'Gato' },
      { id: 'D', label: 'Un pingüino' },
    ],
    correctId: 'D',
    successText: '¡Sííí! Un adorable pingüino igual que el protagonista de este juego.',
    wrongText: '¡Ups! ¿Ya olvidaste al peluche? Pierdes una vida, intenta de nuevo.',
  },
  door4a: {
    key: 'door4a',
    doorIndex: 3,
    title: 'Puerta 4 — Trampa A',
    badge: 'PUERTA 4/4',
    prompt: '¿Qué día nací yo?',
    options: [
      { id: 'A', label: '15 de julio' },
      { id: 'B', label: '2 de agosto' },
      { id: 'C', label: '20 de agosto' },
      { id: 'D', label: '12 de septiembre' },
    ],
    correctId: 'B',
    successText: '¡Ajá! Qué fácil... ahora dime la verdad: ¿A qué hora exacta nací?',
    wrongText: '¡Te equivocaste de fecha! Pierdes una vida, intenta de nuevo.',
    isDoublePartA: true,
  },
  door4b: {
    key: 'door4b',
    doorIndex: 3,
    title: 'Puerta 4 — Trampa B',
    badge: 'PREGUNTA TRAMPA',
    prompt: '¡Ajá! Qué fácil... ahora dime la verdad: ¿A qué hora exacta nací?',
    options: [
      { id: 'A', label: '3:00 PM' },
      { id: 'B', label: '11:30 PM' },
      { id: 'C', label: '5:00 AM' },
      { id: 'D', label: '8:15 AM' },
    ],
    correctId: 'C',
    successText: '¡IMPRESIONANTE! Sí, a las 5:00 AM. ¡Todas las puertas están abiertas!',
    wrongText: '¡Te atrapé! Esa no era, intenta de nuevo',
  },
  guardian: {
    key: 'guardian',
    doorIndex: 4,
    title: 'El Guardián Final',
    badge: 'PRUEBA FINAL',
    prompt: 'Última prueba antes de tu regalo... sé sincera: ¿Me odias?',
    options: [
      { id: 'A', label: 'No, me caes súper bien' },
      { id: 'B', label: 'Jamás te odiaría' },
      { id: 'C', label: 'Ni un poquito' },
      { id: 'D', label: 'Me caes bien' },
      { id: 'E', label: 'Sí, te odio' },
    ],
    correctId: 'E',
    successText: 'Lo sabía, toma tu regalo',
    wrongText: 'Error 404: Mentira detectada. Todos sabemos la verdad, elige bien',
    isGuardian: true,
  },
};

export interface PlayerState {
  x: number;
  y: number;
  dir: Direction;
  moving: boolean;
  animTimer: number;
  invulnTimer: number;
  stepTimer: number;
  jumpOffset: number;
}

export interface MazeGhost {
  id: number;
  x: number;
  y: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  speed: number;
  progress: number;
  forward: boolean;
  chaseTimer: number;
  alerted: boolean;
  phaseOffset: number;
}

export interface MazeCannon {
  id: number;
  x: number;
  y: number;
  dirX: number;
  dirY: number;
  timer: number;
  flash: number;
}

export interface CannonBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export interface MazeSlime {
  id: number;
  x: number;
  y: number;
  spots: Array<{ x: number; y: number }>;
  spotIdx: number;
  timer: number;
  hopAnim: number;
}

export interface MazePickup {
  id: string;
  kind: 'key' | 'heart';
  x: number;
  y: number;
  collected: boolean;
  phase: number;
}

export interface SnowFlake {
  x: number;
  y: number;
  speedY: number;
  drift: number;
  size: number;
  alpha: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'spark' | 'confetti' | 'snow' | 'star';
  spin: number;
}

export interface FireworkRocket {
  x: number;
  y: number;
  vy: number;
  targetY: number;
  color: string;
  exploded: boolean;
}

export interface BossState {
  x: number;
  y: number;
  baseY: number;
  hp: number;
  maxHp: number;
  phase: 1 | 2 | 3;
  dir: number;
  speed: number;
  attackTimer: number;
  jumpTimer: number;
  jumpOffset: number;
  jumping: boolean;
  jumpPhase: number;
  rainTimer: number;
  throwAnim: number;
  hitFlash: number;
  defeated: boolean;
}

export interface MagicSnowball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
}

export interface FallingIcicle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface MiniSnowman {
  x: number;
  y: number;
  hp: number;
  hitFlash: number;
  phase: number;
}

export interface ShockwaveRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  hitPlayer: boolean;
}

export interface RainShadow {
  x: number;
  y: number;
  timer: number;
  maxTimer: number;
  dropped: boolean;
}

export interface IceBeamState {
  active: boolean;
  x: number;
  timer: number;
  maxTimer: number;
}

export interface FishDrop {
  x: number;
  y: number;
  vy: number;
  kind: 'fish' | 'bonus' | 'bomb';
  phase: number;
}

export interface FishRainState {
  caught: number;
  goal: number;
  timeLeft: number;
  spawnTimer: number;
  drops: FishDrop[];
  finished: boolean;
  won: boolean;
}

export interface RaceRival {
  id: string;
  name: string;
  kind: 'purple' | 'mint' | 'orange';
  x: number;
  targetX: number;
  progress: number;
  baseSpeed: number;
  turboTimer: number;
  wobblePhase: number;
  aiTimer: number;
}

export interface RaceObject {
  x: number;
  y: number;
  kind: 'rock' | 'fish' | 'ramp' | 'oil' | 'shield';
  used: boolean;
  phase: number;
}

export interface RaceState {
  distance: number;
  targetDistance: number;
  speed: number;
  turboTimer: number;
  bumpTimer: number;
  slipTimer: number;
  slipDir: number;
  jumpTimer: number;
  hasShield: boolean;
  spawnTimer: number;
  spawnPowerTimer: number;
  rivals: RaceRival[];
  objects: RaceObject[];
  finished: boolean;
  finishPlace: 1 | 2 | 3 | 4;
  scrollY: number;
}

export type Checkpoint = 'MAZE' | 'BOSS' | 'DOORS' | 'FISH_RAIN' | 'RACE';
