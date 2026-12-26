interface BirthdayScrollProps {
  onMoreFireworks: () => void;
  onReplay: () => void;
}

export function BirthdayScroll({ onMoreFireworks, onReplay }: BirthdayScrollProps) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#070b1a]/45 pointer-events-none"
      role="dialog"
      aria-modal="true"
      aria-label="Tarjeta de cumpleaños para Koryna"
    >
      <div className="pointer-events-auto relative w-full max-w-xl pixel-scroll p-5 sm:p-8 animate-pop-in">
        {/* Scroll wooden rollers top & bottom */}
        <div className="absolute -top-3 left-4 right-4 h-4 bg-[#7f4f24] border-2 border-[#3b210e]" />
        <div className="absolute -bottom-3 left-4 right-4 h-4 bg-[#7f4f24] border-2 border-[#3b210e]" />

        {/* Corner pixel stars */}
        <span className="absolute top-3 left-3 text-[#b88016] text-xs" aria-hidden="true">★</span>
        <span className="absolute top-3 right-3 text-[#b88016] text-xs" aria-hidden="true">★</span>
        <span className="absolute bottom-3 left-3 text-[#b88016] text-xs" aria-hidden="true">★</span>
        <span className="absolute bottom-3 right-3 text-[#b88016] text-xs" aria-hidden="true">★</span>

        <h2 className="text-center text-sm sm:text-lg leading-relaxed text-[#a81d40] mb-4 sm:mb-5 text-balance">
          ¡FELIZ CUMPLEAÑOS, KORYNA!
        </h2>

        <div className="h-1 w-24 mx-auto bg-[#c79a4b] mb-4 sm:mb-5" />

        <p className="font-rpg text-2xl sm:text-[28px] leading-snug text-[#2b1d12] text-center mb-6">
          Espero que la pases excelente hoy. Quiero recordarte que eres una
          persona increíble y muy capaz de lograr todo lo que te propongas.
          Aunque digas que me odias, puedes contar conmigo para lo que
          necesites. ¡A celebrar! De parte de Carlos.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onMoreFireworks}
            className="px-4 py-2.5 bg-[#e63963] text-white text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap"
          >
            MÁS FUEGOS
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="px-4 py-2.5 bg-[#203263] text-[#f4f7ff] text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap"
          >
            JUGAR DE NUEVO
          </button>
        </div>
      </div>
    </div>
  );
}
