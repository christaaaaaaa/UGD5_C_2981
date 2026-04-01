'use client';

import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';

export default function Game1() {
  const holes = Array.from({ length: 9 });

  const [moleIndex, setMoleIndex] = useState<number | null>(null);
  const [score, setScore] = useState<number>(0);
  const [time, setTime] = useState<number>(30);
  const [gameActive, setGameActive] = useState<boolean>(false);
  const [highScore, setHighScore] = useState<number>(0);

  useEffect(() => {
    const savedHighScore = window.localStorage.getItem('whack_highscore');
    if (savedHighScore) {
      setHighScore(Number(savedHighScore));
    }
  }, []);

  useEffect(() => {
    if (!gameActive) {
      return;
    }

    const moleTimer = window.setInterval(() => {
      const randomIndex = Math.floor(Math.random() * holes.length);
      setMoleIndex(randomIndex);
    }, 700);

    return () => window.clearInterval(moleTimer);
  }, [gameActive, holes.length]);

  useEffect(() => {
    if (!gameActive) {
      return;
    }

    const countdown = window.setInterval(() => {
      setTime((previousTime) => {
        if (previousTime <= 1) {
          return 0;
        }
        return previousTime - 1;
      });
    }, 1000);

    return () => window.clearInterval(countdown);
  }, [gameActive]);

  useEffect(() => {
    if (!gameActive || time !== 0) {
      return;
    }

    setGameActive(false);
    setMoleIndex(null);
    toast.info('Waktu habis!', { autoClose: 1500 });

    if (score > highScore) {
      window.localStorage.setItem('whack_highscore', score.toString());
      setHighScore(score);
      toast.success('New High Score!', { autoClose: 1500 });
    }
  }, [gameActive, time, score, highScore]);

  const hitMole = (index: number) => {
    if (index === moleIndex && gameActive) {
      setScore((previousScore) => previousScore + 1);
      setMoleIndex(null);
    }
  };

  const startGame = () => {
    setScore(0);
    setTime(30);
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
        {holes.map((_, index) => (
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