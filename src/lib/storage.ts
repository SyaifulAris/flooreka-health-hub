'use client';
/** Simpanan tempatan yang selamat (tiada maklumat peribadi). */
export function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    if (key === 'fhh-achievements') window.dispatchEvent(new Event('fhh-ach'));
  } catch {
    /* storan penuh atau disekat */
  }
}

export type Achievements = {
  badges: string[];
  quizzesDone: number;
  bestScores: Record<string, number>;
  gamesPlayed: Record<string, number>;
  dailyDone?: string; // YYYY-MM-DD
  dailyStreak?: number;
};

export const ACH_KEY = 'fhh-achievements';

export function getAchievements(): Achievements {
  return load<Achievements>(ACH_KEY, { badges: [], quizzesDone: 0, bestScores: {}, gamesPlayed: {} });
}

export function awardBadge(id: string) {
  const a = getAchievements();
  if (!a.badges.includes(id)) {
    a.badges.push(id);
    save(ACH_KEY, a);
    return true;
  }
  return false;
}

export function recordGame(game: string, score?: number) {
  const a = getAchievements();
  a.gamesPlayed[game] = (a.gamesPlayed[game] || 0) + 1;
  if (typeof score === 'number') a.bestScores[game] = Math.max(a.bestScores[game] || 0, score);
  save(ACH_KEY, a);
  return a;
}
