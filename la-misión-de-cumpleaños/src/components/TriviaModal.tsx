import { useCallback, useState } from 'react';
import { TriviaQuestion } from '../game/types';

interface FeedbackState {
  isCorrect: boolean;
  message: string;
}

interface TriviaModalProps {
  question: TriviaQuestion;
  onAttemptWrong: (isGuardian: boolean) => void;
  onContinueAfterCorrect: () => void;
  onContinueAfterWrong: () => void;
  onBoing?: () => void;
}

export function TriviaModal({
  question,
  onAttemptWrong,
  onContinueAfterCorrect,
  onContinueAfterWrong,
  onBoing,
}: TriviaModalProps) {
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [guardianMsg, setGuardianMsg] = useState<string | null>(null);
  const [trolledIds, setTrolledIds] = useState<Record<string, boolean>>({});
  const [offsets, setOffsets] = useState<Record<string, { x: number; y: number }>>({});

  const trollOption = useCallback(
    (id: string) => {
      const nextX = Math.round((Math.random() - 0.5) * 86);
      const nextY = Math.round((Math.random() - 0.5) * 32);
      setOffsets((prev) => ({ ...prev, [id]: { x: nextX, y: nextY } }));
      setTrolledIds((prev) => ({ ...prev, [id]: true }));
      setGuardianMsg(question.wrongText);
      onBoing?.();
      onAttemptWrong(true);
    },
    [onAttemptWrong, onBoing, question.wrongText]
  );

  const handleChoose = (optId: 'A' | 'B' | 'C' | 'D' | 'E') => {
    if (feedback) return;

    if (question.isGuardian) {
      if (optId !== question.correctId) {
        trollOption(optId);
        return;
      }
      setGuardianMsg(null);
      setFeedback({ isCorrect: true, message: question.successText });
      return;
    }

    if (optId === question.correctId) {
      setFeedback({ isCorrect: true, message: question.successText });
    } else {
      onAttemptWrong(false);
      setFeedback({ isCorrect: false, message: question.wrongText });
    }
  };

  const handleContinue = () => {
    if (!feedback) return;
    if (feedback.isCorrect) {
      setFeedback(null);
      onContinueAfterCorrect();
    } else {
      setFeedback(null);
      onContinueAfterWrong();
    }
  };

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center p-3 sm:p-5 bg-[#050816]/84"
      role="dialog"
      aria-modal="true"
      aria-label={question.title}
    >
      <div
        className={`w-full max-w-xl bg-[#101938] text-[#f4f7ff] p-4 sm:p-6 pixel-box animate-pop-in max-h-[92dvh] overflow-y-auto ${
          feedback && !feedback.isCorrect ? 'animate-pixel-shake' : ''
        }`}
      >
        <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b-2 border-[#2d4177]">
          <span className="text-[10px] sm:text-xs text-[#ffd93d] tracking-wider whitespace-nowrap">
            {question.title}
          </span>
          <span className="text-[9px] sm:text-[10px] text-[#88a8f0] whitespace-nowrap">
            {question.badge}
          </span>
        </div>

        {/* Question text */}
        {!feedback && (
          <p className="font-rpg text-2xl sm:text-[28px] leading-snug text-[#f7fbff] mb-4">
            {question.prompt}
          </p>
        )}

        {/* Troll banner on Guardian question */}
        {!feedback && question.isGuardian && guardianMsg && (
          <div className="mb-3 px-3 py-2 bg-[#4a1226] border-2 border-[#ff5d8f] text-[#ffe0ea] font-rpg text-xl sm:text-2xl leading-tight animate-pixel-shake">
            {guardianMsg}
          </div>
        )}

        {/* Paused Reaction / Joke Screen requiring explicit "CONTINUAR ▶" */}
        {feedback ? (
          <div className="flex flex-col items-center text-center py-2 gap-4">
            <div
              className={`w-full px-4 py-4 border-2 font-rpg text-2xl sm:text-[30px] leading-snug ${
                feedback.isCorrect
                  ? 'bg-[#123836] border-[#6fffe9] text-[#e0fff9]'
                  : 'bg-[#4a1226] border-[#ff5d8f] text-[#ffe0ea]'
              }`}
            >
              {feedback.message}
            </div>
            <button
              type="button"
              onClick={handleContinue}
              className="px-6 py-3 bg-[#ffd93d] text-[#1a1302] text-[10px] sm:text-xs pixel-btn cursor-pointer whitespace-nowrap"
            >
              CONTINUAR ▶
            </button>
          </div>
        ) : question.isGuardian ? (
          <div className="flex flex-col gap-2.5 py-1">
            {question.options.map((opt) => {
              const isCorrectChoice = opt.id === question.correctId;
              const isTrolled = !!trolledIds[opt.id];
              const off = offsets[opt.id] ?? { x: 0, y: 0 };

              if (isCorrectChoice) {
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChoose(opt.id)}
                    className="w-full text-center px-5 py-3.5 bg-[#e63963] hover:bg-[#f24c75] text-white text-[10px] sm:text-xs pixel-btn cursor-pointer relative z-20 mt-1"
                  >
                    <span className="text-[#ffd93d] mr-2">{opt.id})</span>
                    <span>{opt.label}</span>
                  </button>
                );
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onPointerEnter={(e) => {
                    if (e.pointerType === 'mouse' && !isTrolled) {
                      trollOption(opt.id);
                    }
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    trollOption(opt.id);
                  }}
                  style={{
                    transform: `translate(${off.x}px, ${off.y}px)`,
                    transition: 'transform 160ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className={`relative z-10 w-full text-left px-4 py-2.5 text-[9px] sm:text-[11px] pixel-btn cursor-pointer ${
                    isTrolled
                      ? 'bg-[#2a1f36] text-[#9f8ca8] line-through opacity-80'
                      : 'bg-[#1c2b59] hover:bg-[#2a4182] text-[#f4f7ff]'
                  }`}
                >
                  <span className="text-[#ffd93d] mr-2">{opt.id})</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {question.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleChoose(opt.id)}
                className="w-full text-left px-4 py-3 bg-[#1c2b59] hover:bg-[#2a4182] text-[#f4f7ff] text-[10px] sm:text-[11px] leading-relaxed pixel-btn cursor-pointer"
              >
                <span className="text-[#ffd93d] mr-2">{opt.id})</span>
                <span>{opt.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
