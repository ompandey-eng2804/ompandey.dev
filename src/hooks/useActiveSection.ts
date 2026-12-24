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

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        const top = visible[0];
        if (top) {
          const id = top.target.id as SectionId;
          setActiveSection(id);
        }
      },
      {
        rootMargin: '-30% 0px -50% 0px',
        threshold: [0.1, 0.25, 0.5],
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [setActiveSection]);
}
