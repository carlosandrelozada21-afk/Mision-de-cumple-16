import { useState } from 'react';
import { Direction, GamePhase } from '../game/types';

interface GameBoyControlsProps {
  phase: GamePhase;
  onDirChange: (dir: Direction, active: boolean) => void;
  onAction: () => void;
  onDash?: () => void;
  onSuper?: () => void;
  dashReady?: boolean;
  superReady?: boolean;
  superCharge?: number;
}

export function GameBoyControls({
  phase,
  onDirChange,
  onAction,
  onDash,
  onSuper,
  dashReady = true,
  superReady = false,
  superCharge = 0,
}: GameBoyControlsProps) {
  const [pressed, setPressed] = useState<Record<string, boolean>>({});

  const pressDir = (dir: Direction) => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    setPressed((prev) => ({ ...prev, [dir]: true }));
    onDirChange(dir, true);
  };

  const releaseDir = (dir: Direction) => (e: React.PointerEvent) => {
    e.preventDefault();
    setPressed((prev) => ({ ...prev, [dir]: false }));
    onDirChange(dir, false);
  };

  const pressBtn = (key: string, fn?: () => void) => (e: React.PointerEvent) => {
    e.preventDefault();
    setPressed((prev) => ({ ...prev, [key]: true }));
    fn?.();
  };

  const releaseBtn = (key: string) => (e: React.PointerEvent) => {
    e.preventDefault();
    setPressed((prev) => ({ ...prev, [key]: false }));
  };

  // Race & Fish Rain phases: clean wide Left / Right steering buttons
  if (phase === GamePhase.RACE || phase === GamePhase.FISH_RAIN) {
    return (
      <div
        className="w-full max-w-[680px] mx-auto px-4 py-3 flex items-center justify-between gap-4 touch-none select-none"
        aria-label="Controles laterales"
      >
        <button
          type="button"
          aria-label="Mover izquierda"
          onPointerDown={pressDir('left')}
          onPointerUp={releaseDir('left')}
          onPointerCancel={releaseDir('left')}
          onPointerLeave={releaseDir('left')}
          className={`flex-1 h-16 sm:h-18 rounded-lg flex items-center justify-center gap-2 border-4 border-[#050814] font-pixel text-sm sm:text-base touch-none select-none cursor-pointer transition-transform ${
            pressed.left
              ? 'bg-[#4cc9f0] text-[#050814] translate-y-1'
              : 'bg-[#253566] text-[#e8f4ff] hover:bg-[#324888]'
          }`}
          style={{
            boxShadow: pressed.left
              ? 'inset 2px 2px 0 rgba(0,0,0,0.35)'
              : 'inset -3px -3px 0 rgba(0,0,0,0.4), inset 3px 3px 0 rgba(255,255,255,0.18), 0 4px 0 #03050d',
          }}
        >
          <span>◄</span>
          <span className="text-[10px] sm:text-xs">IZQ</span>
        </button>

        <div className="hidden sm:flex flex-col items-center gap-1 opacity-70 shrink-0 px-2">
          <span className="text-[8px] text-[#8aa4e0] whitespace-nowrap">
            {phase === GamePhase.FISH_RAIN ? 'Atrapa peces · Esquiva bombas' : 'Rampas · Peces · Escudos'}
          </span>
        </div>

        <button
          type="button"
          aria-label="Mover derecha"
          onPointerDown={pressDir('right')}
          onPointerUp={releaseDir('right')}
          onPointerCancel={releaseDir('right')}
          onPointerLeave={releaseDir('right')}
          className={`flex-1 h-16 sm:h-18 rounded-lg flex items-center justify-center gap-2 border-4 border-[#050814] font-pixel text-sm sm:text-base touch-none select-none cursor-pointer transition-transform ${
            pressed.right
              ? 'bg-[#4cc9f0] text-[#050814] translate-y-1'
              : 'bg-[#253566] text-[#e8f4ff] hover:bg-[#324888]'
          }`}
          style={{
            boxShadow: pressed.right
              ? 'inset 2px 2px 0 rgba(0,0,0,0.35)'
              : 'inset -3px -3px 0 rgba(0,0,0,0.4), inset 3px 3px 0 rgba(255,255,255,0.18), 0 4px 0 #03050d',
          }}
        >
          <span className="text-[10px] sm:text-xs">DER</span>
          <span>►</span>
        </button>
      </div>
    );
  }

  // Quiet compact hint on Title, Celebration & Game Over
  if (
    phase === GamePhase.TITLE ||
    phase === GamePhase.CELEBRATION ||
    phase === GamePhase.GAME_OVER
  ) {
    return (
      <div className="w-full max-w-[680px] mx-auto px-4 py-2.5 flex items-center justify-center">
        <span className="text-[8px] sm:text-[9px] text-[#7c96cf] tracking-wide text-center">
          PC: Flechas / WASD · Espacio · Shift · E &nbsp;|&nbsp; Celular: Botones táctiles en juego
        </span>
      </div>
    );
  }

  const dpadBtn = (dir: Direction, symbol: string, posClass: string) => {
    const isDown = !!pressed[dir];
    return (
      <button
        type="button"
        aria-label={`Mover ${dir}`}
        onPointerDown={pressDir(dir)}
        onPointerUp={releaseDir(dir)}
        onPointerCancel={releaseDir(dir)}
        onPointerLeave={releaseDir(dir)}
        className={`absolute ${posClass} w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center touch-none select-none cursor-pointer font-pixel text-sm transition-transform ${
          isDown
            ? 'bg-[#4f69ab] text-[#ffd93d] scale-95'
            : 'bg-[#25325c] text-[#d5e3ff] hover:bg-[#314277]'
        } border-2 border-[#050814]`}
        style={{
          boxShadow: isDown
            ? 'inset 2px 2px 0 rgba(0,0,0,0.45)'
            : 'inset -2px -2px 0 rgba(0,0,0,0.4), inset 2px 2px 0 rgba(255,255,255,0.18)',
        }}
      >
        {symbol}
      </button>
    );
  };

  const isBoss = phase === GamePhase.BOSS;

  return (
    <div
      className="w-full max-w-[680px] mx-auto px-2.5 sm:px-5 pt-2.5 pb-3 flex items-center justify-between gap-2 touch-none select-none"
      aria-label="Controles táctiles"
    >
      {/* Classic Game Boy Cross D-Pad */}
      <div className="relative w-[132px] h-[132px] sm:w-[144px] sm:h-[144px] shrink-0">
        <div className="absolute left-11 top-11 sm:left-12 sm:top-12 w-11 h-11 sm:w-12 sm:h-12 bg-[#1c2648] border-2 border-[#050814] flex items-center justify-center">
          <div className="w-3.5 h-3.5 rounded-full bg-[#10172f] border border-[#34467c]" />
        </div>
        {dpadBtn('up', '▲', 'left-11 sm:left-12 top-0 rounded-t-md')}
        {dpadBtn('down', '▼', 'left-11 sm:left-12 bottom-0 rounded-b-md')}
        {dpadBtn('left', '◄', 'left-0 top-11 sm:top-12 rounded-l-md')}
        {dpadBtn('right', '►', 'right-0 top-11 sm:top-12 rounded-r-md')}
      </div>

      {/* Action buttons cluster */}
      <div className="flex flex-col items-end gap-2 shrink-0">
        {isBoss && (
          <button
            type="button"
            aria-label="Súper Rayo Helado"
            onPointerDown={pressBtn('super', onSuper)}
            onPointerUp={releaseBtn('super')}
            onPointerCancel={releaseBtn('super')}
            onPointerLeave={releaseBtn('super')}
            className={`px-3.5 py-2 rounded-lg flex items-center gap-2 touch-none select-none cursor-pointer border-[3px] border-[#050814] transition-transform ${
              superReady
                ? 'bg-[#72efdd] text-[#051822] animate-retro-blink'
                : 'bg-[#1c2a52] text-[#8ba5de] opacity-80'
            }`}
            style={{
              boxShadow: superReady
                ? 'inset -2px -2px 0 rgba(0,0,0,0.25), 0 3px 0 #03050d'
                : 'inset 2px 2px 0 rgba(0,0,0,0.35)',
            }}
          >
            <span className="text-xs font-pixel">C</span>
            <span className="text-[7px] sm:text-[8px] font-pixel whitespace-nowrap">
              {superReady ? 'RAYO!' : `RAYO ${superCharge}/5`}
            </span>
          </button>
        )}

        <div className="flex items-center gap-2.5">
          {isBoss && (
            <button
              type="button"
              aria-label="Dash / Deslizarse"
              onPointerDown={pressBtn('dash', onDash)}
              onPointerUp={releaseBtn('dash')}
              onPointerCancel={releaseBtn('dash')}
              onPointerLeave={releaseBtn('dash')}
              className={`w-[62px] h-[62px] sm:w-[70px] sm:h-[70px] rounded-full flex flex-col items-center justify-center gap-0.5 touch-none select-none cursor-pointer border-4 border-[#050814] transition-transform ${
                !dashReady
                  ? 'bg-[#5c5338] opacity-65'
                  : pressed.dash
                    ? 'bg-[#d9a200] translate-y-1'
                    : 'bg-[#ffd93d] hover:bg-[#ffe36b]'
              }`}
              style={{
                boxShadow: pressed.dash
                  ? 'inset 3px 3px 0 rgba(0,0,0,0.4)'
                  : 'inset -3px -3px 0 rgba(0,0,0,0.3), inset 3px 3px 0 rgba(255,255,255,0.35), 0 4px 0 #03050d',
              }}
            >
              <span className="text-sm font-pixel text-[#1a1302] leading-none">B</span>
              <span className="text-[6px] font-pixel text-[#3a2a00] leading-none">DASH</span>
            </button>
          )}

          <button
            type="button"
            aria-label={isBoss ? 'Disparar bola mágica' : 'Acción'}
            onPointerDown={pressBtn('action', onAction)}
            onPointerUp={releaseBtn('action')}
            onPointerCancel={releaseBtn('action')}
            onPointerLeave={releaseBtn('action')}
            className={`w-[66px] h-[66px] sm:w-[74px] sm:h-[74px] rounded-full flex flex-col items-center justify-center gap-0.5 touch-none select-none cursor-pointer border-4 border-[#050814] transition-transform ${
              isBoss
                ? pressed.action
                  ? 'bg-[#1982b8] translate-y-1'
                  : 'bg-[#2fb3f0] hover:bg-[#53c4f7]'
                : pressed.action
                  ? 'bg-[#c92a54] translate-y-1'
                  : 'bg-[#e63963] hover:bg-[#f24c75]'
            }`}
            style={{
              boxShadow: pressed.action
                ? 'inset 3px 3px 0 rgba(0,0,0,0.4)'
                : 'inset -4px -4px 0 rgba(0,0,0,0.35), inset 4px 4px 0 rgba(255,255,255,0.28), 0 4px 0 #03050d',
            }}
          >
            <span className="text-sm sm:text-base font-pixel text-white leading-none">A</span>
            <span className="text-[6px] sm:text-[7px] font-pixel text-[#f5faff] leading-none">
              {isBoss ? 'TIRO' : 'OK'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
