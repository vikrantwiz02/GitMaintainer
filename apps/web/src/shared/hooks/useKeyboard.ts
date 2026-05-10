import { useEffect, useRef } from 'react';

type KeyMap = Record<string, (e: KeyboardEvent) => void>;

export function useKeyboard(keyMap: KeyMap) {
  const ref = useRef(keyMap);
  ref.current = keyMap;

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (target.isContentEditable) return;
      // Try exact key first (handles '?', 'Escape', special chars), then uppercase (handles 'r' → 'R')
      const fn = ref.current[e.key] ?? ref.current[e.key.toUpperCase()];
      fn?.(e);
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []); // stable — reads latest keyMap via ref on each event
}
