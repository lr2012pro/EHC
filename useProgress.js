import { useCallback, useEffect, useState } from 'react';
import { ALL_LESSONS, UNITS } from './course.js';

const KEY = 'ethacker-academy-v1';

const defaultState = () => ({
  completed: [],
  xp: 0,
  hearts: 5,
  maxHearts: 5,
  lastHeartLoss: 0,
  streak: 0,
  lastActive: null,
  unitStars: {},
  name: 'Hacker',
});

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

export function useProgress() {
  const [state, setState] = useState(load);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  // Regenerate one heart every 20 minutes
  useEffect(() => {
    const tick = () => {
      setState((s) => {
        if (s.hearts >= s.maxHearts) return s;
        if (Date.now() - (s.lastHeartLoss || 0) < 20 * 60 * 1000) return s;
        return { ...s, hearts: Math.min(s.maxHearts, s.hearts + 1), lastHeartLoss: Date.now() };
      });
    };
    const id = setInterval(tick, 30000);
    tick();
    return () => clearInterval(id);
  }, []);

  const level = Math.floor(state.xp / 150) + 1;
  const xpInLevel = state.xp % 150;

  const isLessonUnlocked = useCallback((lessonId) => {
    if (state.completed.length === 0) return lessonId === ALL_LESSONS[0].id;
    const idx = ALL_LESSONS.findIndex((l) => l.id === lessonId);
    if (idx <= 0) return true;
    return state.completed.includes(ALL_LESSONS[idx - 1].id);
  }, [state.completed]);

  const isUnitUnlocked = useCallback((unitId) => {
    const idx = UNITS.findIndex((u) => u.id === unitId);
    if (idx === 0) return true;
    const prev = UNITS[idx - 1];
    return prev.lessons.every((l) => state.completed.includes(l.id));
  }, [state.completed]);

  const completeLesson = useCallback((lessonId, xp) => {
    setState((s) => {
      if (s.completed.includes(lessonId)) return s;
      const today = new Date().toDateString();
      let streak = s.streak;
      if (s.lastActive !== today) {
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        streak = s.lastActive === yesterday ? s.streak + 1 : 1;
      }
      return { ...s, completed: [...s.completed, lessonId], xp: s.xp + xp, streak, lastActive: today };
    });
  }, []);

  const loseHeart = useCallback(() => {
    setState((s) => ({ ...s, hearts: Math.max(0, s.hearts - 1), lastHeartLoss: Date.now() }));
  }, []);

  const refillHearts = useCallback(() => {
    setState((s) => ({ ...s, hearts: s.maxHearts, lastHeartLoss: Date.now() }));
  }, []);

  const reset = useCallback(() => setState(defaultState()), []);

  const unitProgress = useCallback((unitId) => {
    const unit = UNITS.find((u) => u.id === unitId);
    if (!unit) return 0;
    const done = unit.lessons.filter((l) => state.completed.includes(l.id)).length;
    return Math.round((done / unit.lessons.length) * 100);
  }, [state.completed]);

  return {
    ...state, level, xpInLevel, isLessonUnlocked, isUnitUnlocked,
    completeLesson, loseHeart, refillHearts, reset, unitProgress,
  };
}
