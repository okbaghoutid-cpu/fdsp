import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  buildBackup,
  dateKey,
  defaultState,
  emptyProgress,
  loadState,
  saveState,
  uid,
  validateBackup,
} from "@/lib/storage";
import { primeSpeech, setSpeechPrefs } from "@/lib/speech";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, setState] = useState(defaultState);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setState(loadState());
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) saveState(state);
  }, [state, ready]);

  useEffect(() => {
    setSpeechPrefs({
      sound: state.settings.sound !== false,
      volume: Math.max(0, Math.min(100, Number(state.settings.soundVolume ?? 100))) / 100,
      speed: state.settings.speechSpeed || "normal",
    });
  }, [state.settings.sound, state.settings.soundVolume, state.settings.speechSpeed]);

  useEffect(() => {
    const unlock = () => primeSpeech();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  const progressOf = useCallback(
    (childId) => state.progress[childId] || emptyProgress(),
    [state.progress],
  );

  const updateProgress = useCallback((childId, updater) => {
    setState((prev) => {
      const base = prev.progress[childId] || emptyProgress();
      return { ...prev, progress: { ...prev.progress, [childId]: updater(base) } };
    });
  }, []);

  const addChild = useCallback(({ name, age, avatar }) => {
    let result = { ok: true };
    setState((prev) => {
      if (prev.children.length >= 3) {
        result = { ok: false, error: "يمكن إنشاء 3 ملفات أطفال كحد أقصى." };
        return prev;
      }
      const id = uid();
      const child = {
        id,
        name: name.trim(),
        age: Number(age) || 5,
        avatar: avatar || "star",
        createdAt: new Date().toISOString(),
      };
      result = { ok: true, id };
      return {
        ...prev,
        children: [...prev.children, child],
        currentChildId: prev.currentChildId || id,
        progress: { ...prev.progress, [id]: emptyProgress() },
      };
    });
    return result;
  }, []);

  const selectChild = useCallback((id) => {
    setState((prev) => ({ ...prev, currentChildId: id }));
  }, []);

  const deleteChild = useCallback((id) => {
    setState((prev) => {
      const children = prev.children.filter((c) => c.id !== id);
      const progress = { ...prev.progress };
      delete progress[id];
      return {
        ...prev,
        children,
        progress,
        currentChildId: prev.currentChildId === id ? children[0]?.id || null : prev.currentChildId,
      };
    });
  }, []);

  const updateSettings = useCallback((patch) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const logActivity = useCallback(
    (childId, { minutes = 0, stars = 0, correct = 0, wrong = 0 }) => {
      updateProgress(childId, (p) => {
        const key = dateKey();
        const day = p.activity[key] || { minutes: 0, stars: 0, correct: 0, wrong: 0 };
        return {
          ...p,
          stars: p.stars + stars,
          minutes: p.minutes + minutes,
          activity: {
            ...p.activity,
            [key]: {
              minutes: day.minutes + minutes,
              stars: day.stars + stars,
              correct: day.correct + correct,
              wrong: day.wrong + wrong,
            },
          },
        };
      });
    },
    [updateProgress],
  );

  const recordLetter = useCallback(
    (childId, letterId, correct, stars = 0) => {
      updateProgress(childId, (p) => {
        const prev = p.letters[letterId] || { correct: 0, wrong: 0, stars: 0, mastered: false };
        const next = {
          ...prev,
          correct: prev.correct + (correct ? 1 : 0),
          wrong: prev.wrong + (correct ? 0 : 1),
          stars: prev.stars + stars,
          lastSeen: new Date().toISOString(),
        };
        const total = next.correct + next.wrong;
        next.mastered = next.correct >= 3 && next.correct / Math.max(total, 1) >= 0.7;
        return { ...p, letters: { ...p.letters, [letterId]: next } };
      });
      logActivity(childId, { stars, correct: correct ? 1 : 0, wrong: correct ? 0 : 1 });
    },
    [updateProgress, logActivity],
  );

  const completeLesson = useCallback(
    (childId, key, stars = 1) => {
      updateProgress(childId, (p) => ({
        ...p,
        lessons: {
          ...p.lessons,
          [key]: { stars, date: new Date().toISOString(), done: true },
        },
      }));
      logActivity(childId, { stars });
    },
    [updateProgress, logActivity],
  );

  const addStars = useCallback(
    (childId, stars, minutes = 0) => logActivity(childId, { stars, minutes }),
    [logActivity],
  );

  const recordTest = useCallback(
    (childId, correct, total, stars) => {
      updateProgress(childId, (p) => ({
        ...p,
        tests: [...p.tests, { date: new Date().toISOString(), correct, total }].slice(-50),
      }));
      logActivity(childId, { stars, correct });
    },
    [updateProgress, logActivity],
  );

  const recordWord = useCallback(
    (childId, word) => {
      updateProgress(childId, (p) => ({
        ...p,
        wordsRead: p.wordsRead.includes(word) ? p.wordsRead : [...p.wordsRead, word],
      }));
    },
    [updateProgress],
  );

  const recordSpeech = useCallback(
    (childId, good) => {
      updateProgress(childId, (p) => {
        const prev = p.speech || { attempts: 0, good: 0 };
        return {
          ...p,
          speech: { attempts: prev.attempts + 1, good: prev.good + (good ? 1 : 0) },
        };
      });
    },
    [updateProgress],
  );

  const recordGame = useCallback(
    (childId, gameId) => {
      updateProgress(childId, (p) => ({
        ...p,
        games: { ...p.games, [gameId]: (p.games[gameId] || 0) + 1 },
      }));
    },
    [updateProgress],
  );

  const recordStory = useCallback(
    (childId, storyId, correct, total) => {
      updateProgress(childId, (p) => ({
        ...p,
        stories: { ...p.stories, [storyId]: { correct, total, date: new Date().toISOString() } },
      }));
    },
    [updateProgress],
  );

  const resetChild = useCallback(
    (childId) => {
      updateProgress(childId, () => emptyProgress());
    },
    [updateProgress],
  );

  const addCustomWord = useCallback((word) => {
    setState((prev) => ({
      ...prev,
      customWords: [...prev.customWords, { ...word, id: uid() }],
    }));
  }, []);

  const removeCustomWord = useCallback((id) => {
    setState((prev) => ({ ...prev, customWords: prev.customWords.filter((w) => w.id !== id) }));
  }, []);

  const exportBackup = useCallback(() => buildBackup(state), [state]);

  const importBackup = useCallback((data) => {
    const error = validateBackup(data);
    if (error) return { ok: false, error };
    setState((prev) => ({
      ...prev,
      children: data.children,
      progress: data.progress,
      customWords: Array.isArray(data.customWords) ? data.customWords : prev.customWords,
      currentChildId: data.children[0]?.id || null,
    }));
    return { ok: true };
  }, []);

  const value = {
    ready,
    state,
    children: state.children,
    currentChild: state.children.find((c) => c.id === state.currentChildId) || null,
    progress: progressOf(state.currentChildId),
    progressOf,
    settings: state.settings,
    customWords: state.customWords,
    addChild,
    selectChild,
    deleteChild,
    updateSettings,
    recordLetter,
    completeLesson,
    addStars,
    recordTest,
    recordWord,
    recordSpeech,
    recordGame,
    recordStory,
    resetChild,
    addCustomWord,
    removeCustomWord,
    exportBackup,
    importBackup,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}