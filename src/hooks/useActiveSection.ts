import { useEffect } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import type { SectionId } from '@/data/types';

const OBSERVED_SECTION_IDS: readonly SectionId[] = [
  'overview',
  'builds',
  'log',
  'credentials',
  'terminal',
  'off-the-clock',
  'contact',
];

export function useActiveSection(): void {
  const { setActiveSection } = useAppUI();

  useEffect(() => {
    const elements = OBSERVED_SECTION_IDS
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleRects = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleRects.set(entry.target.id, entry.intersectionRect.height);
          } else {
            visibleRects.delete(entry.target.id);
          }
        }

        let bestId: SectionId | null = null;
        let maxHeight = 0;
        for (const id of OBSERVED_SECTION_IDS) {
          const height = visibleRects.get(id) ?? 0;
          if (height > 0 && height >= maxHeight) {
            maxHeight = height;
            bestId = id;
          }
        }

        if (bestId) {
          setActiveSection(bestId);
        }
      },
      {
        rootMargin: '-28% 0px -48% 0px',
        threshold: [0, 0.02, 0.08, 0.2, 0.4],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [setActiveSection]);
}
