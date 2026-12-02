import { useState } from "react";
import { useApp } from "@/lib/AppStore";

export function starsFor(score, rounds) {
  if (score >= rounds - 1) return 3;
  if (score >= Math.ceil(rounds / 2)) return 2;
  return 1;
}

export function useGameReward(gameId, onFinish) {
  const { currentChild, recordGame, addStars } = useApp();

  return (score, rounds) => {
    const stars = starsFor(score, rounds);
    if (currentChild) {
      recordGame(currentChild.id, gameId);
      addStars(currentChild.id, stars, 1);
    }
    onFinish?.({ score, rounds, stars });
  };
}

export function useGame({ gameId, rounds = 6, onFinish }) {
  const finish = useGameReward(gameId, onFinish);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [locked, setLocked] = useState(false);

  const answer = (isCorrect) => {
    if (locked) return;
    setLocked(true);
    setFeedback(isCorrect ? "right" : "wrong");
    const nextScore = score + (isCorrect ? 1 : 0);
    if (isCorrect) setScore(nextScore);

    setTimeout(() => {
      setFeedback(null);
      setLocked(false);
      if (round + 1 >= rounds) finish(nextScore, rounds);
      else setRound((r) => r + 1);
    }, 800);
  };

  return { round, score, feedback, answer, locked, rounds };
}