import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { STATION_STOPS } from '../data/planetWorldData';

interface SplitFlapBoardProps {
  activeStationIndex: number;
  inTransit: boolean;
  shiftedLeft: boolean;
  onPrev: () => void;
  onNext: () => void;
}

const BOARD_COLS = 13;
const CHARSET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·-';

function padBoardText(str: string): string {
  return str.toUpperCase().slice(0, BOARD_COLS).padEnd(BOARD_COLS, ' ');
}

export const SplitFlapBoard: React.FC<SplitFlapBoardProps> = ({
  activeStationIndex,
  inTransit,
  shiftedLeft,
  onPrev,
  onNext,
}) => {
  const currentStop = STATION_STOPS[activeStationIndex] ?? STATION_STOPS[0];
  const nextStop = STATION_STOPS[(activeStationIndex + 1) % STATION_STOPS.length];

  const targetNow = padBoardText(inTransit ? 'DEPARTING...' : currentStop.boardName);
  const targetNext = padBoardText(nextStop.boardName);

  const [displayNow, setDisplayNow] = useState(targetNow);
  const [displayNext, setDisplayNext] = useState(targetNext);

  // Crisp mechanical split-flap character scramble transition
  useEffect(() => {
    let step = 0;
    const maxSteps = 6;
    const interval = window.setInterval(() => {
      step++;
      if (step >= maxSteps) {
        setDisplayNow(targetNow);
        setDisplayNext(targetNext);
        window.clearInterval(interval);
        return;
      }
      setDisplayNow((prev) =>
        prev
          .split('')
          .map((ch, idx) => {
            if (idx < (step / maxSteps) * BOARD_COLS) return targetNow[idx];
            if (targetNow[idx] === ' ' && ch === ' ') return ' ';
            return CHARSET[(idx * 7 + step * 5) % CHARSET.length];
          })
          .join('')
      );
      setDisplayNext((prev) =>
        prev
          .split('')
          .map((ch, idx) => {
            if (idx < (step / maxSteps) * BOARD_COLS) return targetNext[idx];
            if (targetNext[idx] === ' ' && ch === ' ') return ' ';
            return CHARSET[(idx * 11 + step * 3) % CHARSET.length];
          })
          .join('')
      );
    }, 38);

    return () => window.clearInterval(interval);
  }, [targetNow, targetNext]);

  return (
    <section
      className={`departure-board glass-panel ${shiftedLeft ? 'is-shifted-left' : ''}`}
      aria-label="Departure board"
    >
      <button
        type="button"
        className="board-nav-btn"
        onClick={onPrev}
        aria-label="Previous stop"
        title="Previous stop (Left Arrow)"
      >
        <ChevronLeft size={16} aria-hidden="true" />
      </button>

      <div className="board-rows">
        <div className="board-row">
          <span className="board-row-label">NOW</span>
          <div className="flap-cells" aria-label={`Now: ${targetNow.trim()}`}>
            {displayNow.split('').map((char, i) => (
              <span key={`now-${i}`} className={`flap-cell ${inTransit ? 'is-departing' : ''}`}>
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </div>
        </div>

        <div className="board-row">
          <span className="board-row-label">NEXT</span>
          <div className="flap-cells" aria-label={`Next: ${targetNext.trim()}`}>
            {displayNext.split('').map((char, i) => (
              <span key={`next-${i}`} className="flap-cell is-next-row">
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </div>
        </div>
      </div>

      <button
        type="button"
        className="board-nav-btn"
        onClick={onNext}
        aria-label="Next stop"
        title="Next stop (Right Arrow)"
      >
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </section>
  );
};
