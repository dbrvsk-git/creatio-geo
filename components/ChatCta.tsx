'use client';
import { useEffect, useState, type MouseEvent } from 'react';

/**
 * Plovoucí tlačítko, které vede na chat s AI asistentkou.
 * Ukáže se po odscrollování z úvodu a schová se, když je kontaktní sekce na obrazovce.
 */
export function ChatCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const kontakt = document.getElementById('kontakt');
    let pastHero = false;
    let atContact = false;
    const update = () => setVisible(pastHero && !atContact);
    const onScroll = () => {
      pastHero = window.scrollY > window.innerHeight * 0.8;
      update();
    };
    const io = new IntersectionObserver(([e]) => {
      atContact = e.isIntersecting;
      update();
    });
    if (kontakt) io.observe(kontakt);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault();
    document.getElementById('kontakt')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.dispatchEvent(new Event('creatio:focus-chat'));
  }

  return (
    <a className={`chat-cta${visible ? ' on' : ''}`} href="#kontakt" onClick={onClick} aria-hidden={!visible} tabIndex={visible ? 0 : -1}>
      <span className="chat-cta-dot" aria-hidden="true" />
      <span>
        zeptejte se <span className="nm">Beaty</span>
      </span>
      <span aria-hidden="true">→</span>
    </a>
  );
}
