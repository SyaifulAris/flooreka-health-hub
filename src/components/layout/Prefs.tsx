'use client';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

export type Prefs = { theme: 'system' | 'light' | 'dark'; font: number; contrast: boolean; motion: boolean };
const DEFAULT: Prefs = { theme: 'system', font: 1, contrast: false, motion: false };
const KEY = 'fhh-prefs';

/** Skrip sebelum paparan untuk mengelak "kelipan" tema. */
export const PREFS_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('${KEY}')||'{}');var d=document.documentElement;var dark=p.theme==='dark'||(p.theme!=='light'&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(dark)d.classList.add('dark');if(p.contrast)d.classList.add('hc');if(p.motion)d.classList.add('reduce-motion');if(p.font&&p.font!==1)d.style.fontSize=(p.font*100)+'%';if(localStorage.getItem('fhh-lang')==='en')d.lang='en';}catch(e){}})();`;

function apply(p: Prefs) {
  const d = document.documentElement;
  const dark = p.theme === 'dark' || (p.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  d.classList.toggle('dark', dark);
  d.classList.toggle('hc', p.contrast);
  d.classList.toggle('reduce-motion', p.motion);
  d.style.fontSize = p.font === 1 ? '' : `${p.font * 100}%`;
}

const Ctx = createContext<{ prefs: Prefs; update: (p: Partial<Prefs>) => void; reset: () => void }>({ prefs: DEFAULT, update: () => {}, reset: () => {} });

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT);
  useEffect(() => {
    try {
      const saved = { ...DEFAULT, ...JSON.parse(localStorage.getItem(KEY) || '{}') } as Prefs;
      setPrefs(saved);
    } catch {}
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = () => setPrefs((p) => { apply(p); return p; });
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const update = useCallback((patch: Partial<Prefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      apply(next);
      return next;
    });
  }, []);
  const reset = useCallback(() => update(DEFAULT), [update]);
  return <Ctx.Provider value={{ prefs, update, reset }}>{children}</Ctx.Provider>;
}

export const usePrefs = () => useContext(Ctx);
