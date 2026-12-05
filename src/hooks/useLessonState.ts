import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TopicItem } from '../types';

export interface LessonProgressState {
  current: string;
  done: string[];
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function sanitizeState(raw: unknown, validIds: string[], fallbackId: string): LessonProgressState {
  if (!raw || typeof raw !== 'object') {
    return { current: fallbackId, done: [] };
  }
  const candidate = raw as Partial<LessonProgressState>;
  const done = Array.isArray(candidate.done)
    ? Array.from(new Set(candidate.done.filter((id): id is string => typeof id === 'string' && validIds.includes(id))))
    : [];
  const current =
    typeof candidate.current === 'string' && validIds.includes(candidate.current)
      ? candidate.current
      : fallbackId;
  return { current, done };
}

export function useLessonState(
  storageKey: string,
  sidebarStorageKey: string,
  topics: TopicItem[],
  blockShortcuts = false,
) {
  const topicIds = useMemo(() => topics.map((t) => t.id), [topics]);
  const firstId = topicIds[0] ?? '';

  const [state, setState] = useState<LessonProgressState>(() =>
    sanitizeState(readJson(storageKey, null), topicIds, firstId),
  );
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(sidebarStorageKey) === 'true';
    } catch {
      return false;
    }
  });
  const [announcement, setAnnouncement] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Ignore private-mode storage errors
    }
  }, [storageKey, state]);

  const setCollapsed = useCallback(
    (next: boolean) => {
      setSidebarCollapsed(next);
      try {
        localStorage.setItem(sidebarStorageKey, String(next));
      } catch {
        // Ignore storage errors
      }
    },
    [sidebarStorageKey],
  );

  const activeIndex = Math.max(0, topicIds.indexOf(state.current));
  const activeTopic = topics[activeIndex] ?? topics[0];

  const selectTopic = useCallback(
    (id: string) => {
      const target = topics.find((t) => t.id === id);
      if (!target) return;
      setState((prev) => ({ ...prev, current: id }));
      setAnnouncement(`Topic: ${target.heading}`);
      window.scrollTo({ top: 0, behavior: 'instant' });
    },
    [topics],
  );

  const goPrevious = useCallback(() => {
    const prev = topics[activeIndex - 1];
    if (prev) selectTopic(prev.id);
  }, [activeIndex, topics, selectTopic]);

  const goNext = useCallback(() => {
    const next = topics[activeIndex + 1];
    if (next) selectTopic(next.id);
  }, [activeIndex, topics, selectTopic]);

  const toggleComplete = useCallback(() => {
    setState((prev) => {
      const done = prev.done.includes(prev.current)
        ? prev.done.filter((id) => id !== prev.current)
        : [...prev.done, prev.current];
      return { ...prev, done };
    });
  }, []);

  useEffect(() => {
    if (blockShortcuts) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'SELECT', 'TEXTAREA'].includes(target.tagName)) return;
      if (event.key === ']') goNext();
      else if (event.key === '[') goPrevious();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [blockShortcuts, goNext, goPrevious]);

  return {
    currentId: state.current,
    doneIds: state.done,
    activeTopic,
    completedCount: state.done.length,
    isFirst: activeIndex === 0,
    isLast: activeIndex === topics.length - 1,
    isCurrentCompleted: state.done.includes(state.current),
    sidebarCollapsed,
    setSidebarCollapsed: setCollapsed,
    announcement,
    selectTopic,
    goPrevious,
    goNext,
    toggleComplete,
  };
}
