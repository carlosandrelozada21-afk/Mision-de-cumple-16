import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { BirthdayScroll } from './components/BirthdayScroll';
import {
  FireworksOverlay,
  FireworksOverlayHandle,
} from './components/FireworksOverlay';
import { GameBoyControls } from './components/GameBoyControls';
import { PixelHeart } from './components/PixelHeart';
import { TriviaModal } from './components/TriviaModal';
import { audio } from './game/audio';
import {
  collidesWithMaze,
  createMazeCannons,
  createMazeGhosts,
  createMazePickups,
  createMazeSlimes,
  GAME_HEIGHT,
  GAME_WIDTH,
  MAZE_EXIT_TILE,
  MAZE_START_TILE,
  MAZE_WORLD_H,
  MAZE_WORLD_W,
  isWallAt,
  tileCenter,
} from './game/maze';
import {
  DOOR_POSITIONS,
  GIFT_POS,
  GUARDIAN_POS,
  RACE_TRACK_LEFT,
  RACE_TRACK_RIGHT,
  renderGame,
} from './game/renderer';
import {
  BossState,
  CannonBall,
  Checkpoint,
  Direction,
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
  TRIVIA_QUESTIONS,
} from './game/types';

const CONFETTI_COLORS = [
  '#ff5d8f',
  '#ffd93d',
  '#6fffe9',
  '#ff9f1c',
  '#c77dff',
  '#8aff80',
  '#ffffff',
];

const DASH_DURATION = 1.0;
const DASH_COOLDOWN = 1.75;
const SHOOT_COOLDOWN = 0.25;
const RACE_TARGET_DISTANCE = 4200;

function createSnow(): SnowFlake[] {
  return Array.from({ length: 54 }, () => ({
    x: Math.random() * GAME_WIDTH,
    y: Math.random() * GAME_HEIGHT,
    speedY: 18 + Math.random() * 28,
    drift: (Math.random() - 0.5) * 16,
    size: Math.random() > 0.65 ? 3 : 2,
    alpha: 0.4 + Math.random() * 0.5,
  }));
}

function makePlayer(x: number, y: number, dir: Direction = 'down'): PlayerState {
  return {
    x,
    y,
    dir,
    moving: false,
    animTimer: 0,
    invulnTimer: 0,
    stepTimer: 0,
    jumpOffset: 0,
  };
}

function createBoss(): BossState {
  return {
    x: GAME_WIDTH / 2,
    y: 96,
    baseY: 96,
    hp: 240,
    maxHp: 240,
    phase: 1,
    dir: 1,
    speed: 74,
    attackTimer: 1.5,
    jumpTimer: 3.6,
    jumpOffset: 0,
    jumping: false,
    jumpPhase: 0,
    rainTimer: 1.4,
    throwAnim: 0,
    hitFlash: 0,
    defeated: false,
  };
}

function createFishRain(): FishRainState {
  return {
    caught: 0,
    goal: 25,
    timeLeft: 75,
    spawnTimer: 0.55,
    drops: [],
    finished: false,
    won: false,
  };
}

function createRaceState(): RaceState {
  const trackW = RACE_TRACK_RIGHT - RACE_TRACK_LEFT;
  return {
    distance: 0,
    targetDistance: RACE_TARGET_DISTANCE,
    speed: 156,
    turboTimer: 0,
    bumpTimer: 0,
    slipTimer: 0,
    slipDir: 1,
    jumpTimer: 0,
    hasShield: false,
    spawnTimer: 0.75,
    spawnPowerTimer: 1.5,
    rivals: [
      {
        id: 'purple',
        name: 'Lila',
        kind: 'purple',
        x: RACE_TRACK_LEFT + trackW * 0.2,
        targetX: RACE_TRACK_LEFT + trackW * 0.2,
        progress: 65,
        baseSpeed: 156,
        turboTimer: 0,
        wobblePhase: 0.4,
        aiTimer: 1.4,
      },
      {
        id: 'mint',
        name: 'Menta',
        kind: 'mint',
        x: RACE_TRACK_LEFT + trackW * 0.52,
        targetX: RACE_TRACK_LEFT + trackW * 0.52,
        progress: 30,
        baseSpeed: 150,
        turboTimer: 0,
        wobblePhase: 2.1,
        aiTimer: 2.0,
      },
      {
        id: 'orange',
        name: 'Naranja',
        kind: 'orange',
        x: RACE_TRACK_LEFT + trackW * 0.82,
        targetX: RACE_TRACK_LEFT + trackW * 0.82,
        progress: 10,
        baseSpeed: 146,
        turboTimer: 0,
        wobblePhase: 3.8,
        aiTimer: 1.7,
      },
    ],
    objects: [],
    finished: false,
    finishPlace: 1,
    scrollY: 0,
  };
}

function PixelGoldMedal() {
  return (
    <svg
      viewBox="0 0 16 18"
      className="w-14 h-16 pixelated animate-pixel-float"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      <rect x="4" y="0" width="3" height="6" fill="#e63946" />
      <rect x="9" y="0" width="3" height="6" fill="#e63946" />
      <rect x="5" y="1" width="1" height="5" fill="#ff758f" />
      <rect x="10" y="1" width="1" height="5" fill="#ff758f" />
      <rect x="3" y="6" width="10" height="10" fill="#5c3a00" />
      <rect x="2" y="7" width="12" height="8" fill="#5c3a00" />
      <rect x="4" y="7" width="8" height="8" fill="#ffd93d" />
      <rect x="3" y="8" width="10" height="6" fill="#ffd93d" />
      <rect x="4" y="8" width="8" height="6" fill="#ffb703" />
      <rect x="5" y="8" width="2" height="1" fill="#fff8d6" />
      <rect x="7" y="9" width="2" height="4" fill="#fff8d6" />
      <rect x="6" y="10" width="1" height="1" fill="#fff8d6" />
      <rect x="6" y="13" width="4" height="1" fill="#fff8d6" />
    </svg>
  );
}

export default function App() {
  const [phase, setPhase] = useState<GamePhase>(GamePhase.TITLE);
  const [lives, setLives] = useState(3);
  const [muted, setMuted] = useState(false);
  const [unlockedDoors, setUnlockedDoors] = useState(0);
  const [guardianCleared, setGuardianCleared] = useState(false);
  const [giftOpened, setGiftOpened] = useState(false);
  const [activeQuestionKey, setActiveQuestionKey] = useState<string | null>(null);
  const [showGiftButton, setShowGiftButton] = useState(false);
  const [showScroll, setShowScroll] = useState(false);
  const [heartShake, setHeartShake] = useState(false);
  const [checkpoint, setCheckpoint] = useState<Checkpoint>('MAZE');
  const [dashReady, setDashReady] = useState(true);
  const [superCharge, setSuperCharge] = useState(0);
  const [bannerText, setBannerText] = useState<string | null>(null);
  const [bossVictoryPause, setBossVictoryPause] = useState(false);
  const [fishRainResult, setFishRainResult] = useState<{ caught: number; won: boolean } | null>(null);
  const [raceResult, setRaceResult] = useState<1 | 2 | 3 | 4 | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fireworksRef = useRef<FireworksOverlayHandle | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const bannerTimerRef = useRef<number | null>(null);

  const stateRef = useRef({
    phase: GamePhase.TITLE,
    lives: 3,
    unlockedDoors: 0,
    guardianCleared: false,
    giftOpened: false,
    modalOpen: false,
    nearGift: false,
    giftTouched: false,
    checkpoint: 'MAZE' as Checkpoint,
    time: 0,
    shakeTimer: 0,
    damageFlash: 0,
    fireworkTimer: 0,
    player: makePlayer(GAME_WIDTH / 2, 260, 'down'),
    snow: createSnow(),
    particles: [] as Particle[],
    rockets: [] as FireworkRocket[],
    // Maze entities
    ghosts: createMazeGhosts() as MazeGhost[],
    cannons: createMazeCannons() as MazeCannon[],
    cannonBalls: [] as CannonBall[],
    slimes: createMazeSlimes() as MazeSlime[],
    pickups: createMazePickups() as MazePickup[],
    keysCollected: 0,
    // Boss entities
    boss: createBoss(),
    snowballs: [] as MagicSnowball[],
    icicles: [] as FallingIcicle[],
    miniSnowmen: [] as MiniSnowman[],
    shockwaves: [] as ShockwaveRing[],
    rainShadows: [] as RainShadow[],
    iceBeam: { active: false, x: 0, timer: 0, maxTimer: 0.55 } as IceBeamState,
    superCharge: 0,
    shootCooldown: 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashVx: 0,
    dashVy: 0,
    // Fish Rain
    fishRain: createFishRain(),
    // Race
    race: createRaceState(),
    keys: {
      up: false,
      down: false,
      left: false,
      right: false,
    },
  });

  const showBanner = useCallback((text: string, ms = 1800) => {
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
    }
    setBannerText(text);
    bannerTimerRef.current = window.setTimeout(() => {
      setBannerText(null);
      bannerTimerRef.current = null;
    }, ms);
  }, []);

  const spawnBurst = useCallback(
    (
      x: number,
      y: number,
      count: number,
      colors: string[],
      kind: Particle['kind'] = 'spark',
      speed = 110,
      gravity = 90
    ) => {
      const s = stateRef.current;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const mag = speed * (0.45 + Math.random() * 0.75);
        s.particles.push({
          x,
          y,
          vx: Math.cos(ang) * mag,
          vy: Math.sin(ang) * mag - (kind === 'confetti' ? 60 : 10),
          size: kind === 'confetti' ? 5 : kind === 'star' ? 3 : 3 + Math.random() * 2,
          color: colors[i % colors.length],
          life: 0.7 + Math.random() * 0.85,
          maxLife: 1.55,
          gravity,
          kind,
          spin: Math.random() * Math.PI * 2,
        });
      }
    },
    []
  );

  const launchFirework = useCallback((x?: number) => {
    const s = stateRef.current;
    s.rockets.push({
      x: x ?? 64 + Math.random() * (GAME_WIDTH - 128),
      y: GAME_HEIGHT - 12,
      vy: -(210 + Math.random() * 85),
      targetY: 46 + Math.random() * 98,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      exploded: false,
    });
  }, []);

  const clearTimers = () => {
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = null;
    }
    if (bannerTimerRef.current !== null) {
      window.clearTimeout(bannerTimerRef.current);
      bannerTimerRef.current = null;
    }
  };

  const resetToMaze = useCallback(() => {
    clearTimers();
    audio.playMusic('adventure');
    const s = stateRef.current;
    const start = tileCenter(MAZE_START_TILE.col, MAZE_START_TILE.row);
    s.phase = GamePhase.MAZE;
    s.checkpoint = 'MAZE';
    s.player = makePlayer(start.x, start.y, 'right');
    s.ghosts = createMazeGhosts();
    s.cannons = createMazeCannons();
    s.cannonBalls = [];
    s.slimes = createMazeSlimes();
    s.pickups = createMazePickups();
    s.keysCollected = 0;
    s.particles = [];
    s.rockets = [];
    s.modalOpen = false;
    s.damageFlash = 0;
    s.shakeTimer = 0;
    setCheckpoint('MAZE');
    setActiveQuestionKey(null);
    setShowGiftButton(false);
    setShowScroll(false);
    setBossVictoryPause(false);
    setFishRainResult(null);
    setRaceResult(null);
    setPhase(GamePhase.MAZE);
    showBanner('Busca las 3 llaves doradas para abrir la salida', 2400);
  }, [showBanner]);

  const enterBossArena = useCallback(() => {
    clearTimers();
    audio.playMusic('boss');
    const s = stateRef.current;
    s.phase = GamePhase.BOSS;
    s.checkpoint = 'BOSS';
    s.player = makePlayer(GAME_WIDTH / 2, 272, 'up');
    s.particles = [];
    s.rockets = [];
    s.boss = createBoss();
    s.snowballs = [];
    s.icicles = [];
    s.miniSnowmen = [];
    s.shockwaves = [];
    s.rainShadows = [];
    s.iceBeam = { active: false, x: 0, timer: 0, maxTimer: 0.55 };
    s.superCharge = 0;
    s.shootCooldown = 0;
    s.dashTimer = 0;
    s.dashCooldown = 0;
    s.modalOpen = false;
    s.damageFlash = 0;
    s.shakeTimer = 0;
    setCheckpoint('BOSS');
    setActiveQuestionKey(null);
    setBossVictoryPause(false);
    setDashReady(true);
    setSuperCharge(0);
    setPhase(GamePhase.BOSS);
    spawnBurst(GAME_WIDTH / 2, 96, 24, ['#72efdd', '#ffffff', '#4cc9f0'], 'star', 135, 30);
    showBanner('¡JEFE YETI! 3 fases — Golpea 5 veces para el Súper Rayo', 2300);
  }, [showBanner, spawnBurst]);

  const enterDoorsHall = useCallback(
    (preserveDoors: boolean) => {
      clearTimers();
      audio.playMusic('adventure');
      const s = stateRef.current;
      s.phase = GamePhase.DOORS;
      s.checkpoint = 'DOORS';
      s.player = makePlayer(272, 268, 'up');
      s.particles = [];
      s.rockets = [];
      s.snowballs = [];
      s.icicles = [];
      s.miniSnowmen = [];
      s.shockwaves = [];
      s.rainShadows = [];
      s.iceBeam.active = false;
      s.dashTimer = 0;
      s.dashCooldown = 0;
      s.modalOpen = false;
      s.nearGift = false;
      s.giftTouched = false;
      s.damageFlash = 0;
      s.shakeTimer = 0;
      if (!preserveDoors) {
        s.unlockedDoors = 0;
        s.guardianCleared = false;
        s.giftOpened = false;
        setUnlockedDoors(0);
        setGuardianCleared(false);
        setGiftOpened(false);
      }
      setCheckpoint('DOORS');
      setActiveQuestionKey(null);
      setBossVictoryPause(false);
      setFishRainResult(null);
      setRaceResult(null);
      setShowGiftButton(false);
      setShowScroll(false);
      setPhase(GamePhase.DOORS);
      spawnBurst(272, 268, 16, ['#6fffe9', '#ffd93d', '#ffffff'], 'star', 85, 20);
    },
    [spawnBurst]
  );

  const enterFishRain = useCallback(() => {
    clearTimers();
    audio.playMusic('minigame');
    const s = stateRef.current;
    s.phase = GamePhase.FISH_RAIN;
    s.checkpoint = 'FISH_RAIN';
    s.player = makePlayer(GAME_WIDTH / 2, GAME_HEIGHT - 68, 'down');
    s.fishRain = createFishRain();
    s.particles = [];
    s.rockets = [];
    s.modalOpen = false;
    s.keys = { up: false, down: false, left: false, right: false };
    setCheckpoint('FISH_RAIN');
    setActiveQuestionKey(null);
    setFishRainResult(null);
    setRaceResult(null);
    setPhase(GamePhase.FISH_RAIN);
    showBanner('¡LLUVIA DE PECES! Atrapa 25 y esquiva las bombas', 2200);
  }, [showBanner]);

  const enterRace = useCallback(() => {
    clearTimers();
    audio.playMusic('minigame');
    const s = stateRef.current;
    s.phase = GamePhase.RACE;
    s.checkpoint = 'RACE';
    s.player = makePlayer(GAME_WIDTH / 2, 272, 'up');
    s.race = createRaceState();
    s.particles = [];
    s.rockets = [];
    s.modalOpen = false;
    s.keys = { up: false, down: false, left: false, right: false };
    setCheckpoint('RACE');
    setActiveQuestionKey(null);
    setFishRainResult(null);
    setRaceResult(null);
    setPhase(GamePhase.RACE);
    showBanner('¡GRAN CARRERA EXTREMA! Usa rampas, peces y escudos', 2300);
  }, [showBanner]);

  const enterGuardianHallAfterRace = useCallback(() => {
    const s = stateRef.current;
    s.unlockedDoors = 4;
    s.guardianCleared = false;
    setUnlockedDoors(4);
    setGuardianCleared(false);
    setRaceResult(null);
    enterDoorsHall(true);
    spawnBurst(GUARDIAN_POS.x, GUARDIAN_POS.y, 28, ['#c77dff', '#ffd93d', '#ffffff'], 'star', 135, 30);
    showBanner('¡Habla con el Guardián Final!', 2000);
  }, [enterDoorsHall, showBanner, spawnBurst]);

  const handleStart = useCallback(() => {
    audio.unlock();
    audio.sfxStart();
    const s = stateRef.current;
    s.lives = 3;
    s.unlockedDoors = 0;
    s.guardianCleared = false;
    s.giftOpened = false;
    setLives(3);
    setUnlockedDoors(0);
    setGuardianCleared(false);
    setGiftOpened(false);
    resetToMaze();
  }, [resetToMaze]);

  const handleRetryCheckpoint = useCallback(() => {
    audio.unlock();
    audio.sfxStart();
    const s = stateRef.current;
    s.lives = 3;
    setLives(3);
    if (s.checkpoint === 'DOORS') {
      enterDoorsHall(true);
    } else if (s.checkpoint === 'BOSS') {
      enterBossArena();
    } else if (s.checkpoint === 'FISH_RAIN') {
      enterFishRain();
    } else if (s.checkpoint === 'RACE') {
      enterRace();
    } else {
      resetToMaze();
    }
  }, [enterBossArena, enterDoorsHall, enterFishRain, enterRace, resetToMaze]);

  const handleBackToTitle = useCallback(() => {
    clearTimers();
    audio.stopMusic();
    const s = stateRef.current;
    s.phase = GamePhase.TITLE;
    s.lives = 3;
    s.unlockedDoors = 0;
    s.guardianCleared = false;
    s.giftOpened = false;
    s.modalOpen = false;
    s.particles = [];
    s.rockets = [];
    setPhase(GamePhase.TITLE);
    setLives(3);
    setUnlockedDoors(0);
    setGuardianCleared(false);
    setGiftOpened(false);
    setActiveQuestionKey(null);
    setBossVictoryPause(false);
    setFishRainResult(null);
    setRaceResult(null);
    setShowGiftButton(false);
    setShowScroll(false);
  }, []);

  const triggerGameOver = useCallback(() => {
    const s = stateRef.current;
    s.modalOpen = false;
    s.phase = GamePhase.GAME_OVER;
    audio.stopMusic();
    audio.sfxGameOver();
    setActiveQuestionKey(null);
    setBossVictoryPause(false);
    setPhase(GamePhase.GAME_OVER);
  }, []);

  const takeDamage = useCallback(
    (source: 'enemy' | 'trivia') => {
      const s = stateRef.current;
      if (source === 'enemy' && (s.player.invulnTimer > 0 || s.dashTimer > 0)) return;

      s.lives = Math.max(0, s.lives - 1);
      s.shakeTimer = 0.3;
      s.damageFlash = 0.55;
      if (source === 'enemy') {
        s.player.invulnTimer = 1.6;
        audio.sfxHurt();
      } else {
        audio.sfxWrong();
      }
      setLives(s.lives);
      setHeartShake(true);
      window.setTimeout(() => setHeartShake(false), 360);

      // For trivia, keep the reaction modal visible until player clicks CONTINUAR ▶!
      if (source === 'enemy' && s.lives <= 0) {
        triggerGameOver();
      }
    },
    [triggerGameOver]
  );

  const shootMagicSnowball = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== GamePhase.BOSS || s.boss.defeated || s.shootCooldown > 0) return;
    s.shootCooldown = SHOOT_COOLDOWN;
    s.snowballs.push({
      x: s.player.x,
      y: s.player.y - 16,
      vx: 0,
      vy: -345,
      life: 1.4,
    });
    audio.sfxShoot();
    spawnBurst(s.player.x, s.player.y - 16, 6, ['#72efdd', '#ffffff'], 'spark', 65, 0);
  }, [spawnBurst]);

  const triggerDash = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== GamePhase.BOSS || s.boss.defeated || s.dashCooldown > 0) return;
    let dx = 0;
    let dy = 0;
    if (s.keys.left) dx -= 1;
    if (s.keys.right) dx += 1;
    if (s.keys.up) dy -= 1;
    if (s.keys.down) dy += 1;

    if (dx === 0 && dy === 0) {
      dx = s.player.x > GAME_WIDTH / 2 ? -1 : 1;
    } else {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
    }

    s.dashTimer = DASH_DURATION;
    s.dashCooldown = DASH_COOLDOWN;
    s.dashVx = dx * 290;
    s.dashVy = dy * 290;
    s.player.invulnTimer = Math.max(s.player.invulnTimer, DASH_DURATION);
    setDashReady(false);
    audio.sfxDash();
    spawnBurst(s.player.x, s.player.y, 12, ['#ffd93d', '#72efdd', '#ffffff'], 'star', 110, 0);
  }, [spawnBurst]);

  const damageBoss = useCallback(
    (amount: number, hitX: number, hitY: number) => {
      const s = stateRef.current;
      const b = s.boss;
      if (b.defeated) return;
      b.hp = Math.max(0, b.hp - amount);
      b.hitFlash = 0.14;
      s.shakeTimer = Math.max(s.shakeTimer, 0.18);
      audio.sfxBossHit();
      spawnBurst(hitX, hitY, 14, ['#72efdd', '#ffffff', '#ffd93d'], 'star', 125, 40);

      // Boss phase transitions!
      if (b.hp > 0 && b.hp <= 80 && b.phase < 3) {
        b.phase = 3;
        s.shakeTimer = 0.4;
        showBanner('¡YETI EN MODO FURIA! Esquiva las sombras de hielo', 2100);
      } else if (b.hp > 80 && b.hp <= 160 && b.phase < 2) {
        b.phase = 2;
        s.shakeTimer = 0.3;
        showBanner('¡Fase 2! Cuidado con los muñecos y saltos', 2000);
      }

      if (b.hp <= 0) {
        b.defeated = true;
        s.icicles = [];
        s.miniSnowmen = [];
        s.shockwaves = [];
        s.rainShadows = [];
        s.iceBeam.active = false;
        s.shakeTimer = 0.46;
        audio.sfxBossDefeat();
        spawnBurst(b.x, b.y, 46, CONFETTI_COLORS, 'star', 200, 65);
        spawnBurst(b.x, b.y, 34, ['#eaf8ff', '#72efdd', '#ffffff'], 'confetti', 165, 85);
        setBossVictoryPause(true);
      }
    },
    [showBanner, spawnBurst]
  );

  const triggerSuperBeam = useCallback(() => {
    const s = stateRef.current;
    if (s.phase !== GamePhase.BOSS || s.boss.defeated || s.superCharge < 5) return;
    s.superCharge = 0;
    setSuperCharge(0);
    s.iceBeam = { active: true, x: s.player.x, timer: 0.55, maxTimer: 0.55 };
    s.shakeTimer = 0.35;
    audio.sfxSuperBeam();

    // Clear falling icicles & mini-snowmen caught in the giant beam column!
    s.icicles = s.icicles.filter((ic) => Math.abs(ic.x - s.player.x) > 34);
    s.miniSnowmen = s.miniSnowmen.filter((ms) => {
      if (Math.abs(ms.x - s.player.x) <= 38) {
        spawnBurst(ms.x, ms.y, 10, ['#72efdd', '#ffffff'], 'spark', 100, 40);
        return false;
      }
      return true;
    });

    if (Math.abs(s.boss.x - s.player.x) <= 68) {
      damageBoss(45, s.boss.x, s.boss.y);
    } else {
      spawnBurst(s.player.x, 96, 18, ['#72efdd', '#ffffff'], 'star', 130, 0);
    }
  }, [damageBoss, spawnBurst]);

  const openCurrentTrivia = useCallback(() => {
    const s = stateRef.current;
    if (s.modalOpen || s.phase !== GamePhase.DOORS) return;
    const keys = ['door1', 'door2', 'door3', 'door4a'];
    if (s.unlockedDoors < 4) {
      setActiveQuestionKey(keys[s.unlockedDoors]);
      s.modalOpen = true;
    } else if (!s.guardianCleared) {
      setActiveQuestionKey('guardian');
      s.modalOpen = true;
    }
  }, []);

  const handleOpenGift = useCallback(() => {
    const s = stateRef.current;
    if (s.giftOpened) return;
    s.giftOpened = true;
    s.phase = GamePhase.CELEBRATION;
    s.modalOpen = false;
    s.shakeTimer = 0.35;
    s.fireworkTimer = 0.35;
    setGiftOpened(true);
    setShowGiftButton(false);
    setPhase(GamePhase.CELEBRATION);

    audio.unlock();
    audio.sfxOpenGift();
    audio.playMusic('victory');

    spawnBurst(GIFT_POS.x, GIFT_POS.y - 16, 48, CONFETTI_COLORS, 'confetti', 190, 120);
    spawnBurst(GIFT_POS.x, GIFT_POS.y - 18, 20, ['#ffd93d', '#ffffff', '#ff9f1c'], 'star', 145, 25);
    launchFirework(140);
    launchFirework(272);
    launchFirework(404);

    scrollTimerRef.current = window.setTimeout(() => {
      setShowScroll(true);
      window.setTimeout(() => {
        fireworksRef.current?.launchMassiveSalvo();
      }, 180);
    }, 900);
  }, [launchFirework, spawnBurst]);

  const handleActionPress = useCallback(() => {
    audio.unlock();
    const s = stateRef.current;
    if (s.phase === GamePhase.TITLE) {
      handleStart();
      return;
    }
    if (s.phase === GamePhase.GAME_OVER) {
      handleRetryCheckpoint();
      return;
    }
    if (s.phase === GamePhase.BOSS && !bossVictoryPause) {
      shootMagicSnowball();
      return;
    }
    if (s.phase === GamePhase.DOORS && !s.modalOpen) {
      openCurrentTrivia();
      return;
    }
    if (s.phase === GamePhase.GIFT && !s.giftOpened) {
      handleOpenGift();
    }
  }, [bossVictoryPause, handleOpenGift, handleRetryCheckpoint, handleStart, openCurrentTrivia, shootMagicSnowball]);

  // Explicit reading-control continuation handlers!
  const handleTriviaAttemptWrong = useCallback(
    (isGuardian: boolean) => {
      if (isGuardian) return; // Troll options never cost lives!
      takeDamage('trivia');
    },
    [takeDamage]
  );

  const handleTriviaContinueWrong = useCallback(() => {
    if (stateRef.current.lives <= 0) {
      triggerGameOver();
    }
  }, [triggerGameOver]);

  const handleTriviaContinueCorrect = useCallback(() => {
    const key = activeQuestionKey;
    if (!key) return;
    const s = stateRef.current;
    audio.sfxDoorOpen();

    if (key === 'door4a') {
      // Advance immediately to Trap Part B after player reads Part A reaction!
      setActiveQuestionKey('door4b');
      return;
    }

    setActiveQuestionKey(null);
    s.modalOpen = false;

    if (key === 'guardian') {
      s.guardianCleared = true;
      s.phase = GamePhase.GIFT;
      s.nearGift = true;
      s.giftTouched = false;
      setGuardianCleared(true);
      setPhase(GamePhase.GIFT);
      setShowGiftButton(true);
      spawnBurst(GUARDIAN_POS.x, GUARDIAN_POS.y, 32, ['#ffd93d', '#c77dff', '#ffffff', '#6fffe9'], 'star', 150, 40);
      return;
    }

    const q = TRIVIA_QUESTIONS[key];
    if (!q) return;
    const door = DOOR_POSITIONS[q.doorIndex];
    s.unlockedDoors = q.doorIndex + 1;
    setUnlockedDoors(s.unlockedDoors);
    if (door) {
      spawnBurst(door.x, door.y - 24, 24, ['#6fffe9', '#ffd93d', '#ffffff'], 'star', 110, 45);
    }

    if (key === 'door4b') {
      // All 4 trivia doors unlocked -> launch Fish Rain minigame!
      enterFishRain();
    }
  }, [activeQuestionKey, enterFishRain, spawnBurst]);

  const handleCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      audio.unlock();
      const s = stateRef.current;
      const rect = e.currentTarget.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * GAME_WIDTH;
      const cy = ((e.clientY - rect.top) / rect.height) * GAME_HEIGHT;

      if (s.phase === GamePhase.DOORS && !s.modalOpen) {
        if (s.unlockedDoors < 4) {
          const targetDoor = DOOR_POSITIONS[s.unlockedDoors];
          if (Math.hypot(cx - targetDoor.x, cy - (targetDoor.y - 24)) < 68) {
            openCurrentTrivia();
          }
        } else if (!s.guardianCleared) {
          if (Math.hypot(cx - GUARDIAN_POS.x, cy - GUARDIAN_POS.y) < 76) {
            openCurrentTrivia();
          }
        }
      } else if (s.phase === GamePhase.GIFT && !s.giftOpened) {
        if (Math.hypot(cx - GIFT_POS.x, cy - GIFT_POS.y) < 76) {
          s.giftTouched = true;
          setShowGiftButton(true);
          spawnBurst(GIFT_POS.x, GIFT_POS.y - 10, 14, ['#ffd93d', '#ffffff'], 'star', 95, 25);
        }
      } else if (s.phase === GamePhase.BOSS && !s.boss.defeated) {
        shootMagicSnowball();
      }
    },
    [openCurrentTrivia, shootMagicSnowball, spawnBurst]
  );

  const handleDirChange = useCallback((dir: Direction, active: boolean) => {
    if (active) audio.unlock();
    stateRef.current.keys[dir] = active;
  }, []);

  const handleToggleMute = useCallback(() => {
    setMuted(audio.toggleMute());
  }, []);

  const handleMoreFireworks = useCallback(() => {
    audio.unlock();
    fireworksRef.current?.launchMassiveSalvo();
    launchFirework(120);
    launchFirework(272);
    launchFirework(424);
    spawnBurst(GIFT_POS.x, 120, 32, CONFETTI_COLORS, 'confetti', 170, 95);
  }, [launchFirework, spawnBurst]);

  // Keyboard listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
        e.preventDefault();
      }
      if (k === 'arrowup' || k === 'w') stateRef.current.keys.up = true;
      if (k === 'arrowdown' || k === 's') stateRef.current.keys.down = true;
      if (k === 'arrowleft' || k === 'a') stateRef.current.keys.left = true;
      if (k === 'arrowright' || k === 'd') stateRef.current.keys.right = true;
      if (k === 'shift' && stateRef.current.phase === GamePhase.BOSS) {
        e.preventDefault();
        triggerDash();
      }
      if (k === 'e' && stateRef.current.phase === GamePhase.BOSS) {
        triggerSuperBeam();
      }
      if ((k === 'enter' || k === ' ') && !stateRef.current.modalOpen) {
        if (stateRef.current.phase !== GamePhase.CELEBRATION) {
          handleActionPress();
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'arrowup' || k === 'w') stateRef.current.keys.up = false;
      if (k === 'arrowdown' || k === 's') stateRef.current.keys.down = false;
      if (k === 'arrowleft' || k === 'a') stateRef.current.keys.left = false;
      if (k === 'arrowright' || k === 'd') stateRef.current.keys.right = false;
    };
    const onBlur = () => {
      stateRef.current.keys = { up: false, down: false, left: false, right: false };
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [handleActionPress, triggerDash, triggerSuperBeam]);

  // Main 60fps simulation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (ts: number) => {
      const dt = Math.max(0, Math.min(0.05, (ts - lastTs) / 1000));
      lastTs = ts;
      const s = stateRef.current;
      s.time += dt;

      if (s.shakeTimer > 0) s.shakeTimer = Math.max(0, s.shakeTimer - dt);
      if (s.damageFlash > 0) s.damageFlash = Math.max(0, s.damageFlash - dt);
      if (s.player.invulnTimer > 0) s.player.invulnTimer = Math.max(0, s.player.invulnTimer - dt);
      if (s.shootCooldown > 0) s.shootCooldown = Math.max(0, s.shootCooldown - dt);
      if (s.dashCooldown > 0) {
        s.dashCooldown = Math.max(0, s.dashCooldown - dt);
        if (s.dashCooldown <= 0) setDashReady(true);
      }

      // Falling ambient snow
      s.snow.forEach((f) => {
        f.y += f.speedY * dt;
        f.x += f.drift * dt;
        if (f.y > GAME_HEIGHT) {
          f.y = -4;
          f.x = Math.random() * GAME_WIDTH;
        }
        if (f.x < 0) f.x = GAME_WIDTH;
        if (f.x > GAME_WIDTH) f.x = 0;
      });

      // Particle updates
      for (let i = s.particles.length - 1; i >= 0; i--) {
        const p = s.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          s.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.spin += dt * 7;
        if (p.kind === 'confetti') p.vx *= 0.985;
      }

      if (s.phase === GamePhase.MAZE) {
        updateMovement(s, dt, true, false);

        // Pickups: 3 Golden Keys + 2 Extra Hearts
        s.pickups.forEach((p) => {
          if (p.collected) return;
          if (Math.hypot(p.x - s.player.x, p.y - s.player.y) < 22) {
            p.collected = true;
            if (p.kind === 'key') {
              s.keysCollected += 1;
              audio.sfxKey();
              spawnBurst(p.x, p.y, 16, ['#ffd93d', '#fff8d6', '#ffffff'], 'star', 105, 30);
              if (s.keysCollected >= 3) {
                showBanner('¡3/3 llaves! Salida desbloqueada', 2200);
              } else {
                showBanner(`¡Llave dorada ${s.keysCollected}/3!`, 1400);
              }
            } else {
              audio.sfxHeart();
              if (s.lives < 3) {
                s.lives += 1;
                setLives(s.lives);
                showBanner('¡Corazón recuperado! +1 vida', 1500);
              } else {
                showBanner('¡Vidas completas!', 1200);
              }
              spawnBurst(p.x, p.y, 14, ['#ff5d8f', '#ffd6de', '#ffffff'], 'star', 95, 20);
            }
          }
        });

        // Smart Chasing Ice Ghosts
        s.ghosts.forEach((g) => {
          const distToPlayer = Math.hypot(s.player.x - g.x, s.player.y - g.y);
          if (distToPlayer < 104) {
            g.chaseTimer = 2.6;
            g.alerted = true;
          }
          if (g.chaseTimer > 0) {
            g.chaseTimer -= dt;
            if (g.chaseTimer <= 0) g.alerted = false;
            const d = Math.max(1, distToPlayer);
            const vx = ((s.player.x - g.x) / d) * 62 * dt;
            const vy = ((s.player.y - g.y) / d) * 62 * dt;
            if (!collidesWithMaze(g.x + vx, g.y, 8, 8)) g.x += vx;
            if (!collidesWithMaze(g.x, g.y + vy, 8, 8)) g.y += vy;
          } else {
            const dir = g.forward ? 1 : -1;
            g.progress += dir * g.speed * dt;
            if (g.progress >= 1) {
              g.progress = 1;
              g.forward = false;
            } else if (g.progress <= 0) {
              g.progress = 0;
              g.forward = true;
            }
            const tx = g.startX + (g.endX - g.startX) * g.progress;
            const ty = g.startY + (g.endY - g.startY) * g.progress;
            g.x += (tx - g.x) * Math.min(1, dt * 4);
            g.y += (ty - g.y) * Math.min(1, dt * 4);
          }
          if (Math.hypot(g.x - s.player.x, g.y - s.player.y) < 17) takeDamage('enemy');
        });

        // Snow Cannons firing every 2 seconds
        s.cannons.forEach((cn) => {
          if (cn.flash > 0) cn.flash = Math.max(0, cn.flash - dt);
          cn.timer -= dt;
          if (cn.timer <= 0) {
            cn.timer = 2.0;
            cn.flash = 0.25;
            s.cannonBalls.push({
              x: cn.x + cn.dirX * 14,
              y: cn.y + cn.dirY * 14,
              vx: cn.dirX * 150,
              vy: cn.dirY * 150,
              life: 3.5,
            });
          }
        });
        for (let i = s.cannonBalls.length - 1; i >= 0; i--) {
          const cb = s.cannonBalls[i];
          cb.x += cb.vx * dt;
          cb.y += cb.vy * dt;
          cb.life -= dt;
          if (Math.hypot(cb.x - s.player.x, cb.y - s.player.y) < 14) {
            s.cannonBalls.splice(i, 1);
            takeDamage('enemy');
            continue;
          }
          if (cb.life <= 0 || isWallAt(cb.x, cb.y)) {
            spawnBurst(cb.x, cb.y, 5, ['#cfe9ff', '#72efdd'], 'spark', 45, 20);
            s.cannonBalls.splice(i, 1);
          }
        }

        // Hopping / Teleporting Ice Slimes
        s.slimes.forEach((sl) => {
          if (sl.hopAnim > 0) sl.hopAnim = Math.max(0, sl.hopAnim - dt * 2.2);
          sl.timer -= dt;
          if (sl.timer <= 0) {
            sl.timer = 2.6;
            spawnBurst(sl.x, sl.y, 8, ['#4ef5a8', '#b9ffdd'], 'spark', 60, 0);
            sl.spotIdx = (sl.spotIdx + 1) % sl.spots.length;
            const next = sl.spots[sl.spotIdx];
            sl.x = next.x;
            sl.y = next.y;
            sl.hopAnim = 1;
            spawnBurst(sl.x, sl.y, 8, ['#4ef5a8', '#ffffff'], 'spark', 60, 0);
          }
          if (Math.hypot(sl.x - s.player.x, sl.y - s.player.y) < 16) takeDamage('enemy');
        });

        // Exit portal (requires 3 keys)
        const exit = tileCenter(MAZE_EXIT_TILE.col, MAZE_EXIT_TILE.row);
        if (Math.hypot(s.player.x - exit.x, s.player.y - exit.y) < 20) {
          if (s.keysCollected >= 3) {
            audio.sfxDoorOpen();
            enterBossArena();
          } else {
            showBanner(`Faltan ${3 - s.keysCollected} llave(s) dorada(s)`, 1300);
          }
        }
      } else if (s.phase === GamePhase.BOSS) {
        const b = s.boss;

        // Beam timer
        if (s.iceBeam.active) {
          s.iceBeam.timer -= dt;
          if (s.iceBeam.timer <= 0) s.iceBeam.active = false;
        }

        if (!b.defeated) {
          // Player movement / dash
          if (s.dashTimer > 0) {
            s.dashTimer = Math.max(0, s.dashTimer - dt);
            const damp = 0.45 + 0.55 * (s.dashTimer / DASH_DURATION);
            s.player.x = Math.max(38, Math.min(GAME_WIDTH - 38, s.player.x + s.dashVx * damp * dt));
            s.player.y = Math.max(178, Math.min(GAME_HEIGHT - 32, s.player.y + s.dashVy * damp * dt));
            if (Math.random() < 0.65) {
              s.particles.push({
                x: s.player.x + (Math.random() - 0.5) * 14,
                y: s.player.y + (Math.random() - 0.5) * 10,
                vx: -s.dashVx * 0.2,
                vy: -s.dashVy * 0.2,
                size: 4,
                color: Math.random() > 0.5 ? '#ffd93d' : '#72efdd',
                life: 0.26,
                maxLife: 0.26,
                gravity: 0,
                kind: 'star',
                spin: 0,
              });
            }
          } else {
            updateMovement(s, dt, false, true);
          }

          if (b.hitFlash > 0) b.hitFlash = Math.max(0, b.hitFlash - dt);
          if (b.throwAnim > 0) b.throwAnim = Math.max(0, b.throwAnim - dt);

          const spd = b.phase === 3 ? 124 : b.phase === 2 ? 92 : b.speed;
          b.x += b.dir * spd * dt;
          if (b.x < 78) {
            b.x = 78;
            b.dir = 1;
          } else if (b.x > GAME_WIDTH - 78) {
            b.x = GAME_WIDTH - 78;
            b.dir = -1;
          }

          // Phase 1 & 2 & 3 Icicle Fans
          b.attackTimer -= dt;
          if (b.attackTimer <= 0) {
            b.throwAnim = 0.45;
            b.attackTimer = b.phase === 3 ? 1.55 : b.phase === 2 ? 2.1 : 1.75;
            const dx = s.player.x - b.x;
            const dy = Math.max(120, s.player.y - b.y);
            const baseAngle = Math.atan2(dy, dx);
            const spreads = [-0.34, 0, 0.34];
            spreads.forEach((sp) => {
              const spdIc = b.phase === 3 ? 162 : 138;
              s.icicles.push({
                x: b.x,
                y: b.y + 34,
                vx: Math.cos(baseAngle + sp) * spdIc,
                vy: Math.sin(baseAngle + sp) * spdIc,
              });
            });
          }

          // Phase 2: Jump Slam Shockwaves + Mini-Snowmen
          if (b.phase >= 2) {
            b.jumpTimer -= dt;
            if (b.jumping) {
              b.jumpPhase += dt * 1.9;
              b.jumpOffset = Math.sin(Math.min(1, b.jumpPhase) * Math.PI) * 44;
              if (b.jumpPhase >= 1) {
                b.jumping = false;
                b.jumpOffset = 0;
                b.jumpTimer = b.phase === 3 ? 3.8 : 4.4;
                s.shakeTimer = 0.32;
                audio.sfxBossSlam();
                s.shockwaves.push({
                  x: b.x,
                  y: b.baseY + 46,
                  radius: 18,
                  maxRadius: 310,
                  hitPlayer: false,
                });
                // Spawn a chasing mini-snowman if fewer than 2 active
                if (s.miniSnowmen.length < 2) {
                  s.miniSnowmen.push({
                    x: b.x + (Math.random() > 0.5 ? 54 : -54),
                    y: b.baseY + 52,
                    hp: 2,
                    hitFlash: 0,
                    phase: Math.random() * 5,
                  });
                }
              }
            } else if (b.jumpTimer <= 0) {
              b.jumping = true;
              b.jumpPhase = 0;
            }
          }

          // Phase 3 Fury: Ice Rain with floor target shadows!
          if (b.phase === 3) {
            b.rainTimer -= dt;
            if (b.rainTimer <= 0) {
              b.rainTimer = 1.65;
              for (let k = 0; k < 3; k++) {
                s.rainShadows.push({
                  x: 62 + Math.random() * (GAME_WIDTH - 124),
                  y: 192 + Math.random() * (GAME_HEIGHT - 230),
                  timer: 0.95,
                  maxTimer: 0.95,
                  dropped: false,
                });
              }
            }
          }
        }

        // Update Ice Rain Shadows
        for (let i = s.rainShadows.length - 1; i >= 0; i--) {
          const rs = s.rainShadows[i];
          rs.timer -= dt;
          if (rs.timer <= 0) {
            spawnBurst(rs.x, rs.y, 12, ['#ff758f', '#e8faff', '#ffffff'], 'spark', 110, 75);
            if (Math.hypot(rs.x - s.player.x, rs.y - s.player.y) < 28) {
              takeDamage('enemy');
            }
            s.rainShadows.splice(i, 1);
          }
        }

        // Update Shockwaves
        for (let i = s.shockwaves.length - 1; i >= 0; i--) {
          const sw = s.shockwaves[i];
          sw.radius += 165 * dt;
          const ellDist = Math.hypot(
            (s.player.x - sw.x) / sw.radius,
            (s.player.y - sw.y) / (sw.radius * 0.45)
          );
          if (!sw.hitPlayer && s.dashTimer <= 0 && Math.abs(ellDist - 1) < 0.14) {
            sw.hitPlayer = true;
            takeDamage('enemy');
          }
          if (sw.radius >= sw.maxRadius) s.shockwaves.splice(i, 1);
        }

        // Update Mini Snowmen
        for (let i = s.miniSnowmen.length - 1; i >= 0; i--) {
          const ms = s.miniSnowmen[i];
          if (ms.hitFlash > 0) ms.hitFlash = Math.max(0, ms.hitFlash - dt);
          const dx = s.player.x - ms.x;
          const dy = s.player.y - ms.y;
          const d = Math.max(1, Math.hypot(dx, dy));
          ms.x += (dx / d) * 56 * dt;
          ms.y += (dy / d) * 56 * dt;
          if (d < 20) {
            if (s.dashTimer > 0) {
              spawnBurst(ms.x, ms.y, 10, ['#ffd93d', '#ffffff'], 'star', 100, 40);
              s.miniSnowmen.splice(i, 1);
              continue;
            }
            takeDamage('enemy');
          }
        }

        // Player magic snowballs
        for (let i = s.snowballs.length - 1; i >= 0; i--) {
          const sb = s.snowballs[i];
          sb.y += sb.vy * dt;
          sb.life -= dt;
          if (Math.random() < 0.4) {
            s.particles.push({
              x: sb.x + (Math.random() - 0.5) * 6,
              y: sb.y + 6,
              vx: (Math.random() - 0.5) * 20,
              vy: 25,
              size: 3,
              color: '#72efdd',
              life: 0.22,
              maxLife: 0.22,
              gravity: 0,
              kind: 'spark',
              spin: 0,
            });
          }

          let hit = false;
          for (let j = s.miniSnowmen.length - 1; j >= 0; j--) {
            const ms = s.miniSnowmen[j];
            if (Math.hypot(sb.x - ms.x, sb.y - ms.y) < 20) {
              ms.hp -= 1;
              ms.hitFlash = 0.14;
              hit = true;
              audio.sfxBossHit();
              spawnBurst(sb.x, sb.y, 8, ['#eaf8ff', '#72efdd'], 'spark', 80, 40);
              if (ms.hp <= 0) s.miniSnowmen.splice(j, 1);
              break;
            }
          }
          if (hit) {
            s.snowballs.splice(i, 1);
            continue;
          }

          if (!b.defeated && Math.hypot(sb.x - b.x, sb.y - b.y) < 42) {
            s.snowballs.splice(i, 1);
            // Increment Super Ray charge (max 5)!
            if (s.superCharge < 5) {
              s.superCharge = Math.min(5, s.superCharge + 1);
              setSuperCharge(s.superCharge);
              if (s.superCharge === 5) {
                showBanner('¡SÚPER RAYO LISTO! Presiona E o botón C', 1600);
              }
            }
            damageBoss(12, sb.x, sb.y);
            continue;
          }

          if (sb.y < -12 || sb.life <= 0) s.snowballs.splice(i, 1);
        }

        // Falling icicles
        for (let i = s.icicles.length - 1; i >= 0; i--) {
          const ic = s.icicles[i];
          ic.x += ic.vx * dt;
          ic.y += ic.vy * dt;
          if (Math.hypot(ic.x - s.player.x, ic.y - s.player.y) < 18) {
            if (s.dashTimer > 0) {
              spawnBurst(ic.x, ic.y, 10, ['#ffd93d', '#72efdd', '#ffffff'], 'spark', 100, 30);
              s.icicles.splice(i, 1);
              continue;
            }
            s.icicles.splice(i, 1);
            takeDamage('enemy');
            continue;
          }
          if (ic.y > GAME_HEIGHT + 20 || ic.x < -20 || ic.x > GAME_WIDTH + 20) {
            s.icicles.splice(i, 1);
          }
        }
      } else if (s.phase === GamePhase.FISH_RAIN) {
        const fr = s.fishRain;
        if (!fr.finished) {
          fr.timeLeft -= dt;
          let mx = 0;
          if (s.keys.left) mx -= 1;
          if (s.keys.right) mx += 1;
          if (mx !== 0) {
            s.player.x = Math.max(30, Math.min(GAME_WIDTH - 30, s.player.x + mx * 245 * dt));
            s.player.dir = mx > 0 ? 'right' : 'left';
            s.player.moving = true;
            s.player.animTimer += dt;
          } else {
            s.player.moving = false;
            s.player.dir = 'down';
          }

          fr.spawnTimer -= dt;
          if (fr.spawnTimer <= 0) {
            fr.spawnTimer = 0.56 + Math.random() * 0.25;
            const roll = Math.random();
            const kind = roll < 0.24 ? 'bomb' : roll < 0.36 ? 'bonus' : 'fish';
            fr.drops.push({
              x: 34 + Math.random() * (GAME_WIDTH - 68),
              y: -22,
              vy: kind === 'bomb' ? 128 + Math.random() * 55 : 108 + Math.random() * 62,
              kind,
              phase: Math.random() * 6,
            });
          }

          for (let i = fr.drops.length - 1; i >= 0; i--) {
            const d = fr.drops[i];
            d.y += d.vy * dt;
            if (Math.hypot(d.x - s.player.x, d.y - s.player.y) < 28) {
              if (d.kind === 'bomb') {
                fr.caught = Math.max(0, fr.caught - 2);
                s.shakeTimer = 0.25;
                s.damageFlash = 0.35;
                audio.sfxBomb();
                spawnBurst(d.x, d.y, 16, ['#ff4d6d', '#ff9f1c', '#ffffff'], 'spark', 125, 80);
              } else {
                fr.caught += d.kind === 'bonus' ? 2 : 1;
                audio.sfxFish();
                spawnBurst(
                  d.x,
                  d.y,
                  12,
                  d.kind === 'bonus' ? ['#72efdd', '#ffffff'] : ['#ffd93d', '#ffffff'],
                  'star',
                  105,
                  30
                );
              }
              fr.drops.splice(i, 1);
              if (fr.caught >= fr.goal) {
                fr.finished = true;
                fr.won = true;
                audio.sfxDoorOpen();
                spawnBurst(s.player.x, s.player.y, 32, CONFETTI_COLORS, 'confetti', 165, 90);
                setFishRainResult({ caught: fr.caught, won: true });
              }
              continue;
            }
            if (d.y > GAME_HEIGHT - 40) fr.drops.splice(i, 1);
          }

          if (!fr.finished && fr.timeLeft <= 0) {
            fr.finished = true;
            fr.won = fr.caught >= fr.goal;
            audio.sfxCorrect();
            setFishRainResult({ caught: fr.caught, won: fr.won });
          }
        }
      } else if (s.phase === GamePhase.RACE) {
        const r = s.race;
        if (!r.finished) {
          if (r.turboTimer > 0) r.turboTimer = Math.max(0, r.turboTimer - dt);
          if (r.bumpTimer > 0) r.bumpTimer = Math.max(0, r.bumpTimer - dt);
          if (r.slipTimer > 0) r.slipTimer = Math.max(0, r.slipTimer - dt);
          if (r.jumpTimer > 0) r.jumpTimer = Math.max(0, r.jumpTimer - dt);

          const targetSpd =
            r.turboTimer > 0 ? 275 : r.jumpTimer > 0 ? 235 : r.bumpTimer > 0 ? 96 : 164;
          r.speed += (targetSpd - r.speed) * Math.min(1, dt * 6);
          r.distance += r.speed * dt;
          r.scrollY += r.speed * dt * 1.18;

          let moveX = 0;
          if (s.keys.left) moveX -= 1;
          if (s.keys.right) moveX += 1;
          if (r.slipTimer > 0) {
            moveX += r.slipDir * 0.72;
          }
          if (moveX !== 0) {
            s.player.x += moveX * (r.turboTimer > 0 ? 245 : 215) * dt;
            s.player.x = Math.max(
              RACE_TRACK_LEFT + 22,
              Math.min(RACE_TRACK_RIGHT - 22, s.player.x)
            );
          }

          if (r.turboTimer > 0 && Math.random() < 0.78) {
            s.particles.push({
              x: s.player.x + (Math.random() - 0.5) * 20,
              y: s.player.y + 18,
              vx: (Math.random() - 0.5) * 45,
              vy: 90 + Math.random() * 60,
              size: 3 + Math.random() * 2,
              color: Math.random() > 0.4 ? '#ffd93d' : '#72efdd',
              life: 0.42,
              maxLife: 0.42,
              gravity: 0,
              kind: 'star',
              spin: 0,
            });
          }

          // Smart rival penguins with steering & random turbos!
          const trackW = RACE_TRACK_RIGHT - RACE_TRACK_LEFT;
          const laneXs = [
            RACE_TRACK_LEFT + trackW * 0.14,
            RACE_TRACK_LEFT + trackW * 0.38,
            RACE_TRACK_LEFT + trackW * 0.62,
            RACE_TRACK_LEFT + trackW * 0.86,
          ];
          r.rivals.forEach((rv, idx) => {
            if (rv.turboTimer > 0) rv.turboTimer = Math.max(0, rv.turboTimer - dt);
            rv.aiTimer -= dt;
            if (rv.aiTimer <= 0) {
              rv.aiTimer = 1.6 + Math.random() * 2.1;
              rv.targetX = laneXs[Math.floor(Math.random() * laneXs.length)];
              if (Math.random() < 0.3 && rv.turboTimer <= 0) {
                rv.turboTimer = 1.5;
              }
            }
            rv.x += (rv.targetX - rv.x) * Math.min(1, dt * 2.5);
            const boost = rv.turboTimer > 0 ? 58 : 0;
            const wave = Math.sin(s.time * 1.4 + idx * 1.9) * 14;
            const catchup =
              rv.progress < r.distance - 230 ? 28 : rv.progress > r.distance + 240 ? -24 : 0;
            rv.progress += Math.max(105, rv.baseSpeed + boost + wave + catchup) * dt;
          });

          // Spawn rocks, fish, jump ramps, oil slicks & ice shields
          const remaining = r.targetDistance - r.distance;
          if (remaining > 300) {
            r.spawnTimer -= dt;
            if (r.spawnTimer <= 0) {
              r.spawnTimer = 0.72 + Math.random() * 0.38;
              const lane = Math.floor(Math.random() * 4);
              const roll = Math.random();
              const kind = roll < 0.62 ? 'rock' : 'oil';
              r.objects.push({
                x: laneXs[lane],
                y: -26,
                kind,
                used: false,
                phase: Math.random() * 6,
              });
            }
            r.spawnPowerTimer -= dt;
            if (r.spawnPowerTimer <= 0) {
              r.spawnPowerTimer = 1.65 + Math.random() * 0.9;
              const lane = Math.floor(Math.random() * 4);
              const roll = Math.random();
              const kind = roll < 0.5 ? 'fish' : roll < 0.78 ? 'ramp' : 'shield';
              r.objects.push({
                x: laneXs[lane],
                y: -26,
                kind,
                used: false,
                phase: Math.random() * 6,
              });
            }
          }

          for (let i = r.objects.length - 1; i >= 0; i--) {
            const obj = r.objects[i];
            obj.y += r.speed * dt * 1.18;
            const hit = Math.hypot(obj.x - s.player.x, obj.y - s.player.y) < (obj.kind === 'oil' || obj.kind === 'ramp' ? 28 : 25);

            if (!obj.used && hit) {
              if (obj.kind === 'fish') {
                obj.used = true;
                r.turboTimer = 2.2;
                audio.sfxFish();
                spawnBurst(obj.x, obj.y, 16, ['#ffd93d', '#ffffff', '#72efdd'], 'star', 130, 30);
              } else if (obj.kind === 'shield') {
                obj.used = true;
                r.hasShield = true;
                audio.sfxShield();
                spawnBurst(obj.x, obj.y, 14, ['#72efdd', '#ffffff'], 'star', 110, 20);
              } else if (obj.kind === 'ramp' && r.jumpTimer <= 0) {
                obj.used = true;
                r.jumpTimer = 0.85;
                audio.sfxJump();
                spawnBurst(obj.x, obj.y, 12, ['#ffd93d', '#72efdd'], 'star', 100, 40);
              } else if (obj.kind === 'oil' && r.jumpTimer <= 0) {
                obj.used = true;
                if (r.hasShield) {
                  r.hasShield = false;
                  audio.sfxShield();
                  spawnBurst(s.player.x, s.player.y, 12, ['#72efdd', '#ffffff'], 'spark', 100, 20);
                } else {
                  r.slipTimer = 0.9;
                  r.slipDir = Math.random() > 0.5 ? 1 : -1;
                  audio.sfxBoing();
                }
              } else if (obj.kind === 'rock' && r.jumpTimer <= 0) {
                obj.used = true;
                if (r.turboTimer > 0) {
                  spawnBurst(obj.x, obj.y, 12, ['#ffd93d', '#ffffff', '#8ea4c9'], 'star', 120, 60);
                } else if (r.hasShield) {
                  r.hasShield = false;
                  audio.sfxShield();
                  spawnBurst(obj.x, obj.y, 12, ['#72efdd', '#ffffff'], 'spark', 105, 50);
                } else {
                  r.bumpTimer = 0.65;
                  s.shakeTimer = 0.18;
                  audio.sfxRockBump();
                  spawnBurst(obj.x, obj.y, 10, ['#8ea4c9', '#eaf8ff', '#5c6f94'], 'spark', 95, 80);
                }
              }
            }
            if (obj.y > GAME_HEIGHT + 40) r.objects.splice(i, 1);
          }

          if (r.distance >= r.targetDistance) {
            r.finished = true;
            let rank = 1;
            r.rivals.forEach((rv) => {
              if (rv.progress > r.distance) rank++;
            });
            const place = Math.min(4, Math.max(1, rank)) as 1 | 2 | 3 | 4;
            r.finishPlace = place;
            audio.sfxDoorOpen();
            spawnBurst(s.player.x, s.player.y, 34, CONFETTI_COLORS, 'confetti', 170, 90);
            setRaceResult(place);
          }
        }
      } else if (s.phase === GamePhase.DOORS) {
        if (!s.modalOpen) {
          updateMovement(s, dt, false, false);
          if (s.unlockedDoors < 4) {
            const target = DOOR_POSITIONS[s.unlockedDoors];
            if (Math.hypot(s.player.x - target.x, s.player.y - (target.y + 30)) < 26) {
              s.keys = { up: false, down: false, left: false, right: false };
              openCurrentTrivia();
            }
          } else if (!s.guardianCleared) {
            if (Math.hypot(s.player.x - GUARDIAN_POS.x, s.player.y - (GUARDIAN_POS.y + 36)) < 34) {
              s.keys = { up: false, down: false, left: false, right: false };
              openCurrentTrivia();
            }
          }
        }
      } else if (s.phase === GamePhase.GIFT) {
        updateMovement(s, dt, false, false);
        const isNear =
          Math.hypot(s.player.x - GIFT_POS.x, s.player.y - (GIFT_POS.y + 20)) < 76 || s.giftTouched;
        if (isNear !== s.nearGift) {
          s.nearGift = isNear;
          setShowGiftButton(isNear);
        }
      } else if (s.phase === GamePhase.CELEBRATION) {
        s.player.dir = 'down';
        s.player.moving = true;
        s.player.animTimer += dt * 1.4;
        s.player.jumpOffset = Math.abs(Math.sin(s.time * 7)) * 14;
        s.fireworkTimer -= dt;
        if (s.fireworkTimer <= 0) {
          s.fireworkTimer = 0.65 + Math.random() * 0.45;
          launchFirework();
        }
        if (Math.random() < 0.3) {
          s.particles.push({
            x: Math.random() * GAME_WIDTH,
            y: -6,
            vx: (Math.random() - 0.5) * 32,
            vy: 35 + Math.random() * 45,
            size: 4 + Math.random() * 2,
            color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
            life: 3.4,
            maxLife: 3.4,
            gravity: 16,
            kind: 'confetti',
            spin: Math.random() * Math.PI * 2,
          });
        }
      }

      for (let i = s.rockets.length - 1; i >= 0; i--) {
        const r = s.rockets[i];
        r.y += r.vy * dt;
        if (r.y <= r.targetY) {
          r.exploded = true;
          audio.sfxFirework();
          spawnBurst(
            r.x,
            r.y,
            24,
            [r.color, '#ffffff', '#ffd93d'],
            Math.random() > 0.4 ? 'star' : 'spark',
            135,
            75
          );
          s.rockets.splice(i, 1);
        }
      }

      renderGame({
        ctx,
        phase: s.phase,
        time: s.time,
        player: s.player,
        snow: s.snow,
        particles: s.particles,
        rockets: s.rockets,
        unlockedDoors: s.unlockedDoors,
        guardianCleared: s.guardianCleared,
        giftOpened: s.giftOpened,
        nearGift: s.nearGift,
        shakeTimer: s.shakeTimer,
        damageFlash: s.damageFlash,
        ghosts: s.ghosts,
        cannons: s.cannons,
        cannonBalls: s.cannonBalls,
        slimes: s.slimes,
        pickups: s.pickups,
        keysCollected: s.keysCollected,
        boss: s.boss,
        snowballs: s.snowballs,
        icicles: s.icicles,
        miniSnowmen: s.miniSnowmen,
        shockwaves: s.shockwaves,
        rainShadows: s.rainShadows,
        iceBeam: s.iceBeam,
        superCharge: s.superCharge,
        dashActive: s.dashTimer > 0,
        dashCooldownRatio: s.dashCooldown > 0 ? s.dashCooldown / DASH_COOLDOWN : 0,
        fishRain: s.fishRain,
        race: s.race,
      });

      rafId = window.requestAnimationFrame(tick);
    };

    const updateMovement = (
      s: typeof stateRef.current,
      dt: number,
      inMaze: boolean,
      inBoss: boolean
    ) => {
      let dx = 0;
      let dy = 0;
      if (s.keys.left) dx -= 1;
      if (s.keys.right) dx += 1;
      if (s.keys.up) dy -= 1;
      if (s.keys.down) dy += 1;

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        if (inBoss) {
          s.player.dir = 'up';
        } else if (Math.abs(dx) > Math.abs(dy)) {
          s.player.dir = dx > 0 ? 'right' : 'left';
        } else {
          s.player.dir = dy > 0 ? 'down' : 'up';
        }
        const speed = inMaze ? 142 : inBoss ? 172 : 150;
        const nx = s.player.x + dx * speed * dt;
        const ny = s.player.y + dy * speed * dt;

        if (inMaze) {
          if (!collidesWithMaze(nx, s.player.y)) s.player.x = Math.max(20, Math.min(MAZE_WORLD_W - 20, nx));
          if (!collidesWithMaze(s.player.x, ny)) s.player.y = Math.max(20, Math.min(MAZE_WORLD_H - 20, ny));
        } else if (inBoss) {
          s.player.x = Math.max(38, Math.min(GAME_WIDTH - 38, nx));
          s.player.y = Math.max(178, Math.min(GAME_HEIGHT - 32, ny));
        } else {
          s.player.x = Math.max(36, Math.min(GAME_WIDTH - 36, nx));
          s.player.y = Math.max(156, Math.min(GAME_HEIGHT - 28, ny));
        }

        s.player.moving = true;
        s.player.animTimer += dt;
        s.player.stepTimer -= dt;
        if (s.player.stepTimer <= 0) {
          s.player.stepTimer = 0.22;
          audio.sfxStep();
          s.particles.push({
            x: s.player.x + (Math.random() - 0.5) * 8,
            y: s.player.y + 12,
            vx: -dx * 16 + (Math.random() - 0.5) * 14,
            vy: -dy * 10 - 8,
            size: 3,
            color: '#d9f0ff',
            life: 0.28,
            maxLife: 0.28,
            gravity: 0,
            kind: 'snow',
            spin: 0,
          });
        }
      } else {
        s.player.moving = false;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      clearTimers();
    };
  }, [damageBoss, enterBossArena, openCurrentTrivia, showBanner, spawnBurst, takeDamage]);

  useEffect(() => {
    return () => {
      audio.destroy();
    };
  }, []);

  const phaseLabel =
    phase === GamePhase.TITLE
      ? 'Misión'
      : phase === GamePhase.MAZE
        ? 'Gran Laberinto'
        : phase === GamePhase.BOSS
          ? 'Jefe Yeti'
          : phase === GamePhase.DOORS
            ? unlockedDoors < 4
              ? `Puertas (${unlockedDoors}/4)`
              : 'Guardián Final'
            : phase === GamePhase.FISH_RAIN
              ? 'Lluvia de Peces'
              : phase === GamePhase.RACE
                ? 'Carrera Extrema'
                : phase === GamePhase.GIFT
                  ? 'El Regalo Final'
                  : phase === GamePhase.CELEBRATION
                    ? '¡Feliz Cumpleaños!'
                    : 'Game Over';

  const contextActionLabel =
    phase === GamePhase.DOORS && activeQuestionKey === null
      ? unlockedDoors < 4
        ? `Abrir Puerta ${unlockedDoors + 1}`
        : 'Hablar al Guardián'
      : null;

  return (
    <div className="min-h-dvh w-full bg-[#090d1f] text-[#f4f7ff] flex flex-col items-center justify-between px-2 py-2 sm:px-4 sm:py-3">
      {/* Top Retro Arcade HUD Bar */}
      <header className="w-full max-w-[740px] flex items-center justify-between gap-2 px-3 py-2 mb-2 bg-[#111938] pixel-box">
        <div
          className={`flex items-center gap-1.5 sm:gap-2 shrink-0 ${
            heartShake ? 'animate-pixel-shake' : ''
          }`}
          aria-label={`Vidas: ${lives} de 3`}
        >
          {[0, 1, 2].map((i) => (
            <PixelHeart key={i} filled={i < lives} className="w-5 h-5 sm:w-6 sm:h-6" />
          ))}
        </div>

        <div className="text-[9px] sm:text-xs text-[#ffd93d] tracking-wide text-center truncate">
          {phaseLabel}
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? 'Activar sonido' : 'Silenciar sonido'}
          className="p-1.5 sm:p-2 bg-[#1d2b5c] hover:bg-[#2a3f85] text-[#f4f7ff] pixel-btn cursor-pointer shrink-0 flex items-center justify-center"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </header>

      {/* Main Game Console Screen */}
      <main className="w-full max-w-[740px] flex-1 flex flex-col items-center justify-center">
        <div className="relative w-full aspect-[17/11] bg-[#070b1a] pixel-box overflow-hidden">
          <canvas
            ref={canvasRef}
            width={GAME_WIDTH}
            height={GAME_HEIGHT}
            onClick={handleCanvasClick}
            className={`w-full h-full block pixelated ${
              phase === GamePhase.DOORS || phase === GamePhase.GIFT || phase === GamePhase.BOSS
                ? 'cursor-pointer'
                : ''
            }`}
          />
          <div className="absolute inset-0 scanlines" />

          {bannerText && (
            <div className="absolute top-12 inset-x-0 flex justify-center pointer-events-none px-3 z-10">
              <div className="px-3 py-2 bg-[#090d1f]/90 border-2 border-[#ffd93d] text-[#ffd93d] text-[8px] sm:text-[10px] text-center animate-pop-in">
                {bannerText}
              </div>
            </div>
          )}

          {/* Title Screen */}
          {phase === GamePhase.TITLE && (
            <div className="absolute inset-x-0 top-0 bottom-[38%] flex flex-col items-center justify-center px-4 text-center">
              <h1
                className="text-base sm:text-2xl md:text-[26px] leading-snug text-[#ffd93d] mb-5 text-balance"
                style={{
                  textShadow:
                    '3px 3px 0 #7a233d, -2px -2px 0 #090d1f, 0 5px 0 #090d1f',
                }}
              >
                La Misión de Cumpleaños
              </h1>

              <button
                type="button"
                onClick={handleStart}
                className="px-5 py-3 sm:px-7 sm:py-3.5 bg-[#e63963] text-white text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap animate-retro-blink"
              >
                START / JUGAR
              </button>
            </div>
          )}

          {/* Explicit CONTINUAR ▶ screen after defeating Boss Yeti */}
          {phase === GamePhase.BOSS && bossVictoryPause && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 bg-[#070b1a]/82 text-center animate-pop-in">
              <h2 className="text-lg sm:text-2xl text-[#ffd93d] mb-3">
                ¡YETI DERROTADO!
              </h2>
              <p className="font-rpg text-2xl text-[#e0fff9] mb-5 max-w-sm">
                ¡Qué batalla tan épica! Has abierto el camino hacia la Sala de las 4 Puertas.
              </p>
              <button
                type="button"
                onClick={() => enterDoorsHall(false)}
                className="px-6 py-3 bg-[#ffd93d] text-[#1a1302] text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap"
              >
                CONTINUAR ▶
              </button>
            </div>
          )}

          {/* Doors Hall action button */}
          {contextActionLabel && (
            <div className="absolute bottom-3 inset-x-0 flex justify-center pointer-events-none px-2">
              <button
                type="button"
                onClick={openCurrentTrivia}
                className="pointer-events-auto px-4 py-2 bg-[#ffd93d] text-[#1a1302] text-[9px] sm:text-[10px] pixel-btn cursor-pointer whitespace-nowrap animate-pixel-float"
              >
                {contextActionLabel}
              </button>
            </div>
          )}

          {/* Fish Rain Complete Overlay with explicit CONTINUAR ▶ */}
          {phase === GamePhase.FISH_RAIN && fishRainResult !== null && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 bg-[#070b1a]/82 text-center animate-pop-in">
              <h2 className="text-base sm:text-xl text-[#ffd93d] mb-2">
                {fishRainResult.won ? '¡META DE PECES!' : '¡TIEMPO AGOTADO!'}
              </h2>
              <p className="font-rpg text-2xl text-[#eaf4ff] mb-5">
                {fishRainResult.won
                  ? `¡Atrapaste ${fishRainResult.caught} peces dorados! Prepárate para la Gran Carrera.`
                  : `Atrapaste ${fishRainResult.caught} peces. ¡Igual pasas a la Gran Carrera!`}
              </p>
              <button
                type="button"
                onClick={enterRace}
                className="px-6 py-3 bg-[#ffd93d] text-[#1a1302] text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap"
              >
                CONTINUAR ▶
              </button>
            </div>
          )}

          {/* Extreme Race Finish Overlay with explicit CONTINUAR ▶ */}
          {phase === GamePhase.RACE && raceResult !== null && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-4 bg-[#070b1a]/82 text-center animate-pop-in">
              {raceResult === 1 ? (
                <div className="mb-3">
                  <PixelGoldMedal />
                </div>
              ) : (
                <div className="text-2xl sm:text-3xl text-[#6fffe9] mb-3 font-pixel">
                  {raceResult}°
                </div>
              )}
              <h2 className="text-base sm:text-xl text-[#ffd93d] mb-2">
                {raceResult === 1 ? '¡1.º LUGAR — ORO!' : `¡${raceResult}.º LUGAR!`}
              </h2>
              <p className="font-rpg text-2xl text-[#eaf4ff] mb-5">
                {raceResult === 1
                  ? '¡Ganaste la Medalla de Oro en el tobogán extremo!'
                  : '¡Cruzaste la meta! El Guardián Final te espera.'}
              </p>
              <button
                type="button"
                onClick={enterGuardianHallAfterRace}
                className="px-6 py-3 bg-[#e63963] text-white text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap"
              >
                CONTINUAR ▶
              </button>
            </div>
          )}

          {/* Gift Unlock Prompt */}
          {phase === GamePhase.GIFT && !giftOpened && (
            <div className="absolute bottom-4 inset-x-0 flex flex-col items-center gap-2 pointer-events-none px-2">
              {showGiftButton ? (
                <button
                  type="button"
                  onClick={handleOpenGift}
                  className="pointer-events-auto px-5 py-3 bg-[#ffd93d] text-[#1b1200] text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap animate-pixel-float"
                >
                  ABRIR REGALO
                </button>
              ) : (
                <span className="px-3 py-1.5 bg-[#090d1f]/85 text-[#ffe680] text-[8px] sm:text-[10px]">
                  Acércate o toca la caja de regalo
                </span>
              )}
            </div>
          )}

          {/* Game Over Screen */}
          {phase === GamePhase.GAME_OVER && (
            <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-[#070b1a]/88 text-center">
              <div className="flex items-center gap-2 mb-4">
                <PixelHeart filled={false} className="w-7 h-7" />
                <PixelHeart filled={false} className="w-7 h-7" />
                <PixelHeart filled={false} className="w-7 h-7" />
              </div>
              <h2
                className="text-xl sm:text-3xl text-[#ff4d6d] mb-3"
                style={{ textShadow: '3px 3px 0 #1f050c' }}
              >
                GAME OVER
              </h2>
              <p className="font-rpg text-xl sm:text-2xl text-[#d6e2ff] mb-6 max-w-sm">
                {checkpoint === 'DOORS'
                  ? 'Reintenta desde la sala de las puertas.'
                  : checkpoint === 'BOSS'
                    ? 'Reintenta la batalla contra el Jefe Yeti.'
                    : checkpoint === 'FISH_RAIN'
                      ? 'Reintenta la Lluvia de Peces.'
                      : checkpoint === 'RACE'
                        ? 'Reintenta la Gran Carrera Extrema.'
                        : 'Reintenta desde el inicio del Gran Laberinto.'}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRetryCheckpoint}
                  className="px-5 py-3 bg-[#ffd93d] text-[#1b1200] text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap"
                >
                  REINTENTAR
                </button>
                <button
                  type="button"
                  onClick={handleBackToTitle}
                  className="px-4 py-3 bg-[#1e2d5c] text-[#f4f7ff] text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap"
                >
                  INICIO
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Concise phase helper line */}
        {phase === GamePhase.MAZE && (
          <p className="mt-1.5 text-[8px] sm:text-[9px] text-[#9eb6f0] text-center">
            3 llaves doradas · Fantasmas, cañones y slimes · Mira el minimapa
          </p>
        )}
        {phase === GamePhase.BOSS && (
          <p className="mt-1.5 text-[8px] sm:text-[9px] text-[#9eb6f0] text-center">
            A/Espacio: Tiro · B/Shift: Dash · C/E: Súper Rayo Helado
          </p>
        )}
        {phase === GamePhase.DOORS && (
          <p className="mt-1.5 text-[8px] sm:text-[9px] text-[#9eb6f0] text-center">
            {unlockedDoors < 4
              ? 'Avanza a la puerta iluminada para responder'
              : 'Habla con el Guardián Final para liberar tu regalo'}
          </p>
        )}
        {phase === GamePhase.FISH_RAIN && fishRainResult === null && (
          <p className="mt-1.5 text-[8px] sm:text-[9px] text-[#9eb6f0] text-center">
            Atrapa 25 peces dorados · Los plateados valen x2 · Esquiva bombas
          </p>
        )}
        {phase === GamePhase.RACE && raceResult === null && (
          <p className="mt-1.5 text-[8px] sm:text-[9px] text-[#9eb6f0] text-center">
            Esquiva rocas y aceite · Usa rampas, peces turbo y escudos
          </p>
        )}
      </main>

      {/* Dynamic Bottom Game Boy Virtual Controls */}
      <footer className="w-full max-w-[740px] mt-1 bg-[#111938] pixel-box">
        <GameBoyControls
          phase={phase}
          onDirChange={handleDirChange}
          onAction={handleActionPress}
          onDash={triggerDash}
          onSuper={triggerSuperBeam}
          dashReady={dashReady}
          superReady={superCharge >= 5}
          superCharge={superCharge}
        />
      </footer>

      {/* RPG Trivia Modal with explicit CONTINUAR ▶ pause */}
      {activeQuestionKey !== null && TRIVIA_QUESTIONS[activeQuestionKey] && (
        <TriviaModal
          key={activeQuestionKey}
          question={TRIVIA_QUESTIONS[activeQuestionKey]}
          onAttemptWrong={handleTriviaAttemptWrong}
          onContinueAfterCorrect={handleTriviaContinueCorrect}
          onContinueAfterWrong={handleTriviaContinueWrong}
          onBoing={() => audio.sfxBoing()}
        />
      )}

      {/* Celebratory Birthday Scroll */}
      {phase === GamePhase.CELEBRATION && showScroll && (
        <BirthdayScroll
          onMoreFireworks={handleMoreFireworks}
          onReplay={handleStart}
        />
      )}

      {/* Top-most Fireworks Overlay (z-[100]) directly above BirthdayScroll! */}
      <FireworksOverlay
        ref={fireworksRef}
        active={phase === GamePhase.CELEBRATION}
      />
    </div>
  );
}
