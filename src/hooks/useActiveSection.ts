import { useEffect } from 'react';
import { useAppUI } from '@/context/AppUIContext';
import { NAVIGATION_SECTIONS } from '@/data/navigation';
import type { SectionId } from '@/data/types';

export function useActiveSection(): void {
  const { setActiveSection } = useAppUI();

  useEffect(() => {
    const sectionIds = NAVIGATION_SECTIONS.map((s) => s.id);
    const elements = sectionIds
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
        for (const [id, height] of visibleRects.entries()) {
          if (height > maxHeight) {
            maxHeight = height;
            bestId = id as SectionId;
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
