'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { toast } from 'react-toastify';

const HOLE_COUNT = 9;
const GAME_DURATION = 30;
const MOLE_INTERVAL_MS = 700;
const COUNTDOWN_INTERVAL_MS = 1000;
const HIGH_SCORE_STORAGE_KEY = 'whack_highscore';
const HIGH_SCORE_CHANGE_EVENT = 'whack-highscore-change';

const subscribeToHighScore = (callback: () => void) => {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const handleChange = (event: Event) => {
    if (event instanceof StorageEvent && event.key !== HIGH_SCORE_STORAGE_KEY) {
      return;
    }

    callback();
  };

  window.addEventListener('storage', handleChange);
  window.addEventListener(HIGH_SCORE_CHANGE_EVENT, handleChange);

  return () => {
    window.removeEventListener('storage', handleChange);
    window.removeEventListener(HIGH_SCORE_CHANGE_EVENT, handleChange);
  };
};

const getHighScoreSnapshot = () => {
  if (typeof window === 'undefined') {
    return 0;
  }

  return Number(window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY) ?? '0');
};

const emitHighScoreChange = () => {
  if (typeof window === 'undefined') {
    return;
  }

  window.dispatchEvent(new Event(HIGH_SCORE_CHANGE_EVENT));
};

export default function Game1() {
  const [moleIndex, setMoleIndex] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [time, setTime] = useState<number>(GAME_DURATION);
  const [gameActive, setGameActive] = useState<boolean>(false);
  const scoreRef = useRef(0);
  const timeRef = useRef(GAME_DURATION);
  const highScore = useSyncExternalStore(subscribeToHighScore, getHighScoreSnapshot, () => 0);

  useEffect(() => {
    if (!gameActive) {
      return;
    }

    const moleTimer = window.setInterval(() => {
      const randomIndex = Math.floor(Math.random() * HOLE_COUNT);
      setMoleIndex(randomIndex);
    }, MOLE_INTERVAL_MS);

    return () => window.clearInterval(moleTimer);
  }, [gameActive]);

  useEffect(() => {
    if (!gameActive) {
      return;
    }

    const countdown = window.setInterval(() => {
      const nextTime = Math.max(0, timeRef.current - 1);
      timeRef.current = nextTime;
      setTime(nextTime);

      if (nextTime > 0) {
        return;
      }

      window.clearInterval(countdown);
      setGameActive(false);
      setMoleIndex(null);
      toast.info('Waktu habis!', { autoClose: 1500 });

      if (scoreRef.current > highScore) {
        window.localStorage.setItem(HIGH_SCORE_STORAGE_KEY, scoreRef.current.toString());
        emitHighScoreChange();
        toast.success('New High Score!', { autoClose: 1500 });
      }
    }, COUNTDOWN_INTERVAL_MS);

    return () => window.clearInterval(countdown);
  }, [gameActive, highScore]);

  const hitMole = (index: number) => {
    if (index === moleIndex && gameActive) {
      setScore((previousScore) => {
        const nextScore = previousScore + 1;
        scoreRef.current = nextScore;
        return nextScore;
      });
      setMoleIndex(null);
    }
  };

  const startGame = () => {
    scoreRef.current = 0;
    timeRef.current = GAME_DURATION;
    setScore(0);
    setTime(GAME_DURATION);
    setGameActive(true);
    setMoleIndex(null);
    toast.info('Waktu dimulai! Kamu punya 30 detik!', { autoClose: 1500 });
  };

  return (
    <div className="game-container">
      <div className="game-panel">
        <h2 className="game-title">🎮 Tap the Mouse</h2>

        <div className="game-stats">
          <div className="score">🏆 Score: {score}</div>
          <div className="timer">⏱ Time: {time}</div>
        </div>

        <div className="highscore">⭐ High Score: {highScore}</div>

        {!gameActive ? (
          <button type="button" className="start-btn" onClick={startGame}>
            🚀 Start Game
          </button>
        ) : null}
      </div>

      <div className="game-grid">
        {Array.from({ length: HOLE_COUNT }, (_, index) => index).map((index) => (
          <button
            type="button"
            key={index}
            onClick={() => hitMole(index)}
            className="hole"
            aria-label={`hole-${index + 1}`}
          >
            {moleIndex === index ? <span className="mole">🐹</span> : null}
          </button>
        ))}
      </div>
    </div>
  );
}
