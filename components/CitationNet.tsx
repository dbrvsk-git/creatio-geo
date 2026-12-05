'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MOTION_OK } from '@/lib/gsap';

type Node = { name: string; x: number; y: number };
type Layout = { cls: string; w: number; h: number; font: number; nodes: Node[] };

const NAMES = ['chatgpt', 'perplexity', 'gemini', 'ai overviews', 'copilot', 'claude', 'ai mode'];

// Dvě rozložení: na šířku (desktop) a na výšku (mobil), přepíná je CSS.
const LAYOUTS: Layout[] = [
  {
    cls: 'wide',
    w: 1000,
    h: 620,
    font: 22,
    nodes: [
      [140, 90],
      [500, 50],
      [860, 90],
      [900, 330],
      [830, 560],
      [170, 560],
      [100, 330],
    ].map(([x, y], i) => ({ name: NAMES[i], x, y })),
  },
  {
    cls: 'tall',
    w: 600,
    h: 860,
    font: 30,
    nodes: [
      [150, 70],
      [450, 170],
      [150, 270],
      [430, 640],
      [170, 730],
      [450, 800],
      [140, 580],
    ].map(([x, y], i) => ({ name: NAMES[i], x, y })),
  },
];

// zakřivená cesta od uzlu ke středu
function pathFor(x: number, y: number, cx: number, cy: number, i: number) {
  const mx = (x + cx) / 2 + (i % 2 ? 60 : -60);
  const my = (y + cy) / 2 + (i % 2 ? -40 : 40);
  return `M${x},${y} Q${mx},${my} ${cx},${cy}`;
}

function Net({ l }: { l: Layout }) {
  const cx = l.w / 2;
  const cy = l.cls === 'tall' ? 430 : 310;
  const r = l.cls === 'tall' ? 110 : 92;
  return (
    <svg
      className={`cn-svg cn-${l.cls}`}
      viewBox={`0 0 ${l.w} ${l.h}`}
      role="img"
      aria-label="AI vyhledávače odkazují na vaši značku"
    >
      {l.nodes.map((n, i) => (
        <path key={n.name} className="cn-path" d={pathFor(n.x, n.y, cx, cy, i)} />
      ))}
      {l.nodes.map((n) => (
        <circle key={n.name} className="cn-dot" r="6" cx={n.x} cy={n.y} opacity="0" />
      ))}
      {l.nodes.map((n) => {
        const w = n.name.length * l.font * 0.68 + l.font * 1.6;
        const h = l.font * 2;
        return (
          <g key={n.name} className="cn-node" transform={`translate(${n.x - w / 2}, ${n.y - h / 2})`}>
            <rect width={w} height={h} rx={h / 2} />
            <text x={w / 2} y={h / 2 + l.font * 0.35} textAnchor="middle" style={{ fontSize: l.font }}>
              {n.name}
            </text>
          </g>
        );
      })}
      <g className="cn-center">
        <circle cx={cx} cy={cy} r={r} />
        <text x={cx} y={cy - 6} textAnchor="middle" className="cn-center-1">
          vaše
        </text>
        <text x={cx} y={cy + 30} textAnchor="middle" className="cn-center-2">
          značka
        </text>
      </g>
    </svg>
  );
}

/**
 * Síť citací: při scrollu se od AI vyhledávačů kreslí čáry k vaší značce,
 * uzly se rozsvítí a po čarách proběhnou "citace". Kreslení přes stroke-dashoffset.
 */
export function CitationNet() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: 'top 70%', end: 'bottom 60%', scrub: 0.8 },
        });

        gsap.utils.toArray<SVGSVGElement>('.cn-svg').forEach((svg) => {
          const q = gsap.utils.selector(svg);
          const paths = Array.from(svg.querySelectorAll<SVGPathElement>('.cn-path'));
          paths.forEach((p) => {
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          });
          const sub = gsap.timeline();
          sub
            .from(q('.cn-center'), { scale: 0, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2)' })
            .from(q('.cn-node'), { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', stagger: 0.08, duration: 0.4 }, '<0.2')
            .to(paths, { strokeDashoffset: 0, stagger: 0.12, duration: 1, ease: 'none' })
            .to(q('.cn-node rect'), { fill: '#d0021b', stagger: 0.12, duration: 0.3 }, '<0.3');
          tl.add(sub, 0);

          // "citace" běhající po čarách, nezávisle na scrollu
          Array.from(svg.querySelectorAll<SVGCircleElement>('.cn-dot')).forEach((dot, i) => {
            const p = paths[i];
            const len = p.getTotalLength();
            const o = { t: 0 };
            gsap.to(o, {
              t: 1,
              duration: 2.2 + (i % 3) * 0.4,
              repeat: -1,
              delay: i * 0.3,
              ease: 'power1.in',
              onUpdate: () => {
                const pt = p.getPointAtLength(o.t * len);
                dot.setAttribute('cx', String(pt.x));
                dot.setAttribute('cy', String(pt.y));
                dot.setAttribute('opacity', String(o.t < 0.05 || o.t > 0.95 ? 0 : 1));
              },
            });
          });
        });
        tl.from('.cn-count', { opacity: 0, y: 20, duration: 0.4 });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="cn section wrap" aria-label="Síť citací">
      <div className="cn-head">
        <h2 className="mega h-m">
          sedm asistentů.
          <br />
          <span className="red">jedna značka uprostřed.</span>
        </h2>
        <p className="cn-count dim">Každá čára je citace: místo, kde AI o vás mluví a odkazuje na váš web.</p>
      </div>
      {LAYOUTS.map((l) => (
        <Net key={l.cls} l={l} />
      ))}
    </section>
  );
}
