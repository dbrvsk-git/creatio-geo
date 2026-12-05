'use client';
import type { MouseEvent, ReactNode } from 'react';

/**
 * Odkaz na kontakt, který kromě posunu na formulář předvyplní dotaz a dá do formuláře kurzor
 * (jinak by u patičky, kde je formulář už vidět, odkaz zdánlivě nic nedělal).
 */
export function AskLink({ text, className, children }: { text: string; className?: string; children: ReactNode }) {
  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.dispatchEvent(new CustomEvent('creatio:ask', { detail: text }));
  }
  return (
    <a className={className} href="#kontakt" onClick={onClick}>
      {children}
    </a>
  );
}
