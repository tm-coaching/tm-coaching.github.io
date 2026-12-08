import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, MouseEvent as ReactMouseEvent, ReactNode, RefObject } from 'react';
import heroImg from './assets/hero.webp';
import coachImg from './assets/coach.webp';
import distanceImg1 from './assets/distance.webp';
import distanceImg2 from './assets/distance-2.webp';
import distanceTallImg from './assets/salle.webp';

/* ------------------------------------------------------------------ */
/* Infos de contact                                                    */
/* ------------------------------------------------------------------ */

const PHONE = '06 62 25 11 09';
const PHONE_HREF = 'tel:+33662251109';
const WHATSAPP =
  'https://wa.me/33662251109?text=Bonjour%20Teddy%2C%20je%20suis%20int%C3%A9ress%C3%A9%28e%29%20par%20une%20s%C3%A9ance%20de%20coaching.';
const EMAIL = 'TMcoaching4@gmail.com';
const INSTAGRAM = 'https://instagram.com/ted.mlb';
const GOOGLE_REVIEW = 'https://g.page/r/CeOK8ReADjn1ECE/review';
const LEGAL = 'https://tm-coaching.github.io/mentions-legales.html';
const FORM_ENDPOINT = `https://formsubmit.co/ajax/${EMAIL}`;
/* Le formulaire n'envoie de vraies demandes que depuis le site en ligne (pas depuis un aperçu). */
const LIVE_HOST = 'tm-coaching.github.io';

/* value : texte reçu tel quel dans l'email FormSubmit, lu par la routine qui crée les rendez-vous : ne pas le changer.
   label : ce que voit le visiteur. Aucun prix affiché sur le site (demande de Teddy, 2026-12-08). */
const FORMULES = [
  { value: 'Individuel — 50€', label: 'Séance individuelle' },
  { value: 'Suivi à distance — au mois', label: 'Suivi à distance' },
  { value: 'Autre demande', label: 'Autre demande' },
] as const;
type Formule = (typeof FORMULES)[number]['value'];
const INDIVIDUEL: Formule = FORMULES[0].value;
const DISTANCE: Formule = FORMULES[1].value;

const NAV_LINKS = [
  { href: '#accueil', label: 'Accueil' },
  { href: '#coach', label: 'Le coach' },
  { href: '#formules', label: 'Formules' },
  { href: '#distance', label: 'À distance' },
  { href: '#contact', label: 'Contact' },
];

const FEATURES = [
  { label: 'Coaching à domicile', href: '#formules' },
  { label: 'Coaching en salle', href: '#formules' },
  { label: 'Suivi à distance', href: '#distance' },
];

type Service = { title: string; href: string; formule?: Formule };
const SERVICES: Service[] = [
  { title: 'Coaching\nà domicile', href: '#contact', formule: INDIVIDUEL },
  { title: 'Coaching\nen salle', href: '#contact', formule: INDIVIDUEL },
  { title: 'Suivi à\ndistance', href: '#distance' },
  { title: 'Séance\ndécouverte', href: '#contact', formule: INDIVIDUEL },
];
/* Carte mise en avant au départ : le suivi à distance. */
const DEFAULT_SERVICE = 2;

/* Email, Instagram et avis Google sont dans le pied de page. */
const CONTACTS = [
  { label: 'WhatsApp', value: 'Écris-moi directement', href: WHATSAPP, external: true },
  { label: 'Téléphone', value: PHONE, href: PHONE_HREF, external: false },
];

/* Cadrage de la photo partagée par les cartes d'une section.
   x / y : partie de la photo gardée (0 = gauche/haut, 1 = droite/bas) ; zoom : agrandissement.
   anchor : place un point de la photo (img, en fraction de la photo) à un endroit précis d'une carte
   (card = numéro de la carte, at = position dans la carte), quelle que soit la taille de l'écran. */
type Focal = {
  x: number;
  y: number;
  zoom?: number;
  anchor?: { img: [number, number]; card: number; at: [number, number] };
};
/* Visage de Teddy dans la photo d'accueil, et Teddy (en rouge) dans la photo de séance. */
const HERO_FACE: [number, number] = [0.46, 0.52];
const COACH_TEDDY: [number, number] = [0.85, 0.58];
/* Visage au milieu de la grande carte (un peu au-dessus du centre, pour laisser la place au titre). */
const HERO_FOCAL: Record<'mobile' | 'desktop', Focal> = {
  mobile: { x: 0.5, y: 0.2, zoom: 1.3, anchor: { img: HERO_FACE, card: 3, at: [0.5, 0.3] } },
  desktop: { x: 0.5, y: 0.48, zoom: 1.2, anchor: { img: HERO_FACE, card: 3, at: [0.5, 0.36] } },
};
const COACH_FOCAL: Record<'mobile' | 'desktop', Focal> = {
  mobile: { x: 0.96, y: 1, zoom: 1.45, anchor: { img: COACH_TEDDY, card: 1, at: [0.5, 0.5] } },
  desktop: { x: 0.5, y: 0.76, zoom: 1, anchor: { img: COACH_TEDDY, card: 1, at: [0.62, 0.55] } },
};

const EASE_OUT = 'cubic-bezier(0.16,1,0.3,1)';
/* Laisse la place de la barre du haut quand on arrive sur une section (lien ou défilement). */
const ANCHOR_OFFSET = 'scroll-mt-[68px] md:scroll-mt-[85px]';
/* Le défilement se cale au début de chaque section : un écran à la fois, même avec un geste rapide.
   Une section plus haute que l'écran (sur téléphone) se fait défiler librement. */
const SNAP = 'snap-start snap-always';
/* Hauteur d'un écran sous la barre du haut (68 px sur téléphone, 85 px sur ordinateur). */
const SCREEN_H = 'min-h-[calc(100svh-68px)] md:h-[calc(100svh-85px)] md:min-h-[600px]';
/* Contact : au moins un écran, peut dépasser (formulaire + pied de page). */
const SCREEN_MIN_H = 'min-h-[calc(100svh-68px)] md:min-h-[calc(100svh-85px)]';

/* ------------------------------------------------------------------ */
/* Hooks                                                               */
/* ------------------------------------------------------------------ */

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

const useIsMobile = () => useMediaQuery('(max-width: 767px)');
const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

type Size = { w: number; h: number };

function useImageSize(src: string): Size | null {
  const [size, setSize] = useState<Size | null>(null);
  useEffect(() => {
    let alive = true;
    const img = new Image();
    const done = () => {
      if (alive && img.naturalWidth) setSize({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onload = done;
    img.src = src;
    if (img.complete) done();
    return () => {
      alive = false;
    };
  }, [src]);
  return size;
}

type Box = { x: number; y: number; w: number; h: number };
type MaskLayout = { sw: number; sh: number; boxes: Box[] };
const EMPTY_BOX: Box = { x: 0, y: 0, w: 0, h: 0 };

/* Position d'une carte dans sa section, sans tenir compte des animations (transform). */
function boxWithin(el: HTMLElement, root: HTMLElement): Box {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== root) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  if (node !== root) {
    const a = root.getBoundingClientRect();
    const b = el.getBoundingClientRect();
    return { x: b.left - a.left, y: b.top - a.top, w: el.offsetWidth, h: el.offsetHeight };
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function sameLayout(a: MaskLayout, b: MaskLayout) {
  return (
    a.sw === b.sw &&
    a.sh === b.sh &&
    a.boxes.length === b.boxes.length &&
    a.boxes.every((box, i) => {
      const o = b.boxes[i];
      return box.x === o.x && box.y === o.y && box.w === o.w && box.h === o.h;
    })
  );
}

function useMaskPositions(rootRef: RefObject<HTMLElement | null>, count: number) {
  const els = useRef<(HTMLElement | null)[]>([]);
  const [layout, setLayout] = useState<MaskLayout | null>(null);
  const cardRefs = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => (el: HTMLElement | null) => {
        els.current[i] = el;
      }),
    [count],
  );

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const next: MaskLayout = {
        sw: root.clientWidth,
        sh: root.clientHeight,
        boxes: Array.from({ length: count }, (_, i) => {
          const el = els.current[i];
          return el ? boxWithin(el, root) : EMPTY_BOX;
        }),
      };
      setLayout((prev) => (prev && sameLayout(prev, next) ? prev : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    els.current.forEach((el) => {
      if (el) ro.observe(el);
    });
    window.addEventListener('resize', measure);
    let alive = true;
    void document.fonts?.ready.then(() => {
      if (alive) measure();
    });
    return () => {
      alive = false;
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [rootRef, count]);

  return { cardRefs, layout };
}

/* Une seule photo partagée par toutes les cartes d'une section : chaque carte en montre sa partie. */
function maskStyle(size: Size | null, layout: MaskLayout | null, index: number, focal: Focal): CSSProperties {
  const box = layout?.boxes[index];
  if (!size || !layout || !box || !layout.sw || !layout.sh) return { backgroundColor: '#1c1917' };
  const base = Math.max(layout.sw / size.w, layout.sh / size.h);
  const scale = base * (focal.zoom ?? 1);
  const rw = size.w * scale;
  const rh = size.h * scale;
  let ox = Math.max(0, rw - layout.sw) * focal.x;
  let oy = Math.max(0, rh - layout.sh) * focal.y;
  const target = focal.anchor ? layout.boxes[focal.anchor.card] : undefined;
  if (focal.anchor && target && target.w && target.h) {
    const clamp = (v: number, max: number) => Math.min(Math.max(v, 0), Math.max(0, max));
    ox = clamp(focal.anchor.img[0] * rw - (target.x + target.w * focal.anchor.at[0]), rw - layout.sw);
    oy = clamp(focal.anchor.img[1] * rh - (target.y + target.h * focal.anchor.at[1]), rh - layout.sh);
  }
  return {
    backgroundColor: '#1c1917',
    backgroundImage: 'var(--mosaic)',
    backgroundRepeat: 'no-repeat',
    backgroundSize: `${rw.toFixed(1)}px ${rh.toFixed(1)}px`,
    backgroundPosition: `${(-(box.x + ox)).toFixed(1)}px ${(-(box.y + oy)).toFixed(1)}px`,
  };
}

function useMosaic(rootRef: RefObject<HTMLElement | null>, src: string, count: number, focal: Focal) {
  const size = useImageSize(src);
  const { cardRefs, layout } = useMaskPositions(rootRef, count);
  const rootStyle = useMemo(() => ({ ['--mosaic' as string]: `url("${src}")` }) as CSSProperties, [src]);
  const styles = useMemo(
    () => Array.from({ length: count }, (_, i) => maskStyle(size, layout, i, focal)),
    [size, layout, count, focal],
  );
  return { cardRefs, rootStyle, styles };
}

/* Les cartes d'une section apparaissent l'une après l'autre quand la section arrive à l'écran. */
function useStaggeredReveal(
  rootRef: RefObject<HTMLElement | null>,
  count: number,
  threshold = 0.15,
  enabled = true,
) {
  const reduced = usePrefersReducedMotion();
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (reduced || shown || !enabled) return;
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootRef, threshold, enabled, reduced, shown]);

  return useMemo<CSSProperties[]>(
    () =>
      Array.from({ length: count }, (_, i) =>
        reduced
          ? {}
          : {
              opacity: shown ? 1 : 0,
              transform: shown ? 'translateY(0)' : 'translateY(24px)',
              transition: `opacity 0.6s ${EASE_OUT} ${i * 120}ms, transform 0.6s ${EASE_OUT} ${i * 120}ms`,
            },
      ),
    [count, reduced, shown],
  );
}

/* Descend jusqu'à une section ou une carte. On calcule la position sans les animations d'apparition
   (sinon on s'arrêterait 24 px trop bas, le temps que la carte remonte), et on vise une position où le
   défilement calé peut s'arrêter : le début de la section si elle tient dans l'écran, sinon la carte. */
function scrollToHash(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return;
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => {
    const docTop = (node: HTMLElement) => {
      let top = 0;
      let current: HTMLElement | null = node;
      while (current) {
        top += current.offsetTop;
        current = current.offsetParent as HTMLElement | null;
      }
      return top;
    };
    const margin = (node: HTMLElement) => parseFloat(getComputedStyle(node).scrollMarginTop) || 0;
    let top = docTop(el) - margin(el);
    const section = el.closest('section');
    if (section && section !== el) {
      const start = docTop(section) - margin(section);
      const end = docTop(section) + section.offsetHeight - window.innerHeight;
      top = end <= start ? start : Math.min(Math.max(top, start), end);
    }
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? 'smooth' : 'auto' });
    /* Certains aperçus (fichier ouvert hors du site) refusent qu'on change l'adresse : sans gravité. */
    try {
      history.replaceState(null, '', hash);
    } catch {
      /* rien à faire */
    }
  });
}

/* ------------------------------------------------------------------ */
/* Petits éléments                                                     */
/* ------------------------------------------------------------------ */

function ArrowIcon() {
  return (
    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="w-3 h-3 md:w-3.5 md:h-3.5 rotate-[-45deg]">
      <path
        d="M1 7h12m0 0L8 2m5 5L8 12"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowCircle({
  tone = 'dark',
  size = 'md',
  className = '',
}: {
  tone?: 'dark' | 'light';
  size?: 'md' | 'sm';
  className?: string;
}) {
  const sizes = size === 'md' ? 'w-9 h-9 md:w-12 md:h-12' : 'w-8 h-8 md:w-10 md:h-10';
  const tones =
    tone === 'dark'
      ? 'border-black text-black group-hover:bg-black group-hover:text-white'
      : 'border-white text-white group-hover:bg-white group-hover:text-black';
  return (
    <span
      aria-hidden="true"
      className={`shrink-0 rounded-full border flex items-center justify-center transition-colors duration-200 ${sizes} ${tones} ${className}`}
    >
      <ArrowIcon />
    </span>
  );
}

/* Voile sombre sur les photos pour que le texte blanc reste lisible. */
const SHADES = {
  flat: 'bg-black/35 group-hover:bg-black/20',
  top: 'bg-gradient-to-b from-black/60 via-black/25 to-black/10',
  bottom: 'bg-gradient-to-t from-black/70 via-black/20 to-black/0',
  both: 'bg-gradient-to-b from-black/50 via-black/5 to-black/65',
  soft: 'bg-black/20',
};

function Shade({ variant }: { variant: keyof typeof SHADES }) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 transition-colors duration-300 ${SHADES[variant]}`}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Écran de chargement                                                 */
/* ------------------------------------------------------------------ */

function Splash({ onExitStart, onDone }: { onExitStart: () => void; onDone: () => void }) {
  const [count, setCount] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const id = window.setInterval(() => {
      const value = Math.min(100, Math.floor(((performance.now() - start) / 2000) * 100));
      setCount(value);
      if (value >= 100) window.clearInterval(id);
    }, 20);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (count < 100) return;
    const t1 = window.setTimeout(() => {
      setExiting(true);
      onExitStart();
    }, 200);
    const t2 = window.setTimeout(onDone, 900);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [count, onExitStart, onDone]);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[100] bg-white flex items-end justify-start transition-opacity duration-700 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <span className="text-7xl md:text-9xl font-bold tabular-nums p-6 md:p-10 leading-none">{count}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Barre du haut et menu                                               */
/* ------------------------------------------------------------------ */

const MENU_EASE = 'ease-[cubic-bezier(0.76,0,0.24,1)]';

function Navbar({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const bar = `absolute h-0.5 w-6 bg-black rounded-full transition-all duration-300 ${MENU_EASE}`;
  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 md:px-6 py-2 md:py-3 bg-white/80 backdrop-blur-md">
      <a href="#accueil" className="flex flex-col">
        <span className="text-xl md:text-2xl font-extrabold uppercase tracking-tight leading-none md:leading-none">TM</span>
        <span className="text-xl md:text-2xl font-extrabold uppercase tracking-tight leading-none md:leading-none -mt-0.5 md:-mt-1">
          Coaching
        </span>
        <span className="text-[8px] md:text-[9px] font-medium leading-none mt-1.5 md:mt-2">Coach sportif dans le 06</span>
      </a>

      <div className="hidden md:block">
        <div className="flex items-center gap-6">
          <a href={PHONE_HREF} className="text-sm font-semibold hover:text-neutral-500 transition-colors">
            {PHONE}
          </a>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls="menu-panel"
            className="px-6 py-3 bg-white rounded-full border border-black text-sm font-semibold hover:bg-black hover:text-white transition-colors duration-200"
          >
            {open ? 'Fermer' : 'Menu'}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="menu-panel"
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
        className="md:hidden relative w-10 h-10 -mr-2 flex items-center justify-center"
      >
        <span className={`${bar} ${open ? 'rotate-45 translate-y-0' : '-translate-y-2'}`} />
        <span className={`${bar} ${open ? 'opacity-0 scale-x-0' : ''}`} />
        <span className={`${bar} ${open ? '-rotate-45 translate-y-0' : 'translate-y-2'}`} />
      </button>
    </header>
  );
}

function MenuOverlay({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (f: Formule) => void }) {
  const go = (hash: string) => (e: ReactMouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onClose();
    scrollToHash(hash);
  };
  const enter = `transition-[opacity,transform] duration-500 ${MENU_EASE} ${
    open ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-8'
  }`;
  return (
    <div className={`fixed inset-0 z-40 ${open ? '' : 'pointer-events-none'}`} inert={!open}>
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`absolute inset-0 bg-black/20 backdrop-blur-sm transition-opacity duration-500 ${
          open ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <nav
        id="menu-panel"
        aria-label="Menu"
        className={`absolute top-0 right-0 h-full w-[85%] max-w-sm bg-white shadow-2xl transition-transform duration-500 ${MENU_EASE} ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex flex-col justify-center h-full px-8 gap-1">
          {NAV_LINKS.map((link, i) => (
            <div key={link.href} className={enter} style={{ transitionDelay: open ? `${100 + i * 60}ms` : '0ms' }}>
              <a
                href={link.href}
                onClick={go(link.href)}
                className="text-4xl font-bold hover:text-neutral-500 transition-colors"
              >
                {link.label}
              </a>
            </div>
          ))}
          <div
            className={`mt-8 pt-8 border-t border-neutral-200 ${enter}`}
            style={{ transitionDelay: open ? '450ms' : '0ms' }}
          >
            <a href={PHONE_HREF} className="block text-sm font-semibold mb-4">
              {PHONE}
            </a>
            <a
              href="#contact"
              onClick={(e) => {
                onPick(INDIVIDUEL);
                go('#contact')(e);
              }}
              className="block w-full px-6 py-4 bg-black rounded-full text-white text-sm font-semibold text-center hover:bg-neutral-800 transition-colors"
            >
              Réserver une séance
            </a>
          </div>
        </div>
      </nav>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Section 1 : accueil                                                 */
/* ------------------------------------------------------------------ */

function HeroSection({ ready, isMobile }: { ready: boolean; isMobile: boolean }) {
  const ref = useRef<HTMLElement | null>(null);
  const mosaic = useMosaic(ref, heroImg, 4, isMobile ? HERO_FOCAL.mobile : HERO_FOCAL.desktop);
  const reveal = useStaggeredReveal(ref, 4, 0.15, ready);
  return (
    <section
      id="accueil"
      ref={ref}
      style={mosaic.rootStyle}
      className={`relative h-svh min-h-[560px] w-full overflow-hidden flex flex-col pt-24 px-3 md:px-5 pb-1.5 md:pb-2 gap-1.5 md:gap-2 ${SNAP}`}
    >
      {FEATURES.map((feature, i) => (
        <a
          key={feature.label}
          href={feature.href}
          ref={mosaic.cardRefs[i]}
          style={{ ...mosaic.styles[i], ...reveal[i] }}
          className="group w-full h-14 md:h-20 shrink-0 rounded-xl md:rounded-2xl overflow-hidden relative flex items-center justify-center"
        >
          <Shade variant="flat" />
          <span className="relative text-lg md:text-3xl font-bold text-white">{feature.label}</span>
        </a>
      ))}

      <div
        ref={mosaic.cardRefs[3]}
        style={{ ...mosaic.styles[3], ...reveal[3] }}
        className="w-full flex-1 min-h-0 rounded-xl md:rounded-2xl overflow-hidden relative"
      >
        <Shade variant="bottom" />
        <div className="absolute bottom-4 left-4 md:bottom-8 md:left-7 text-white">
          <h1 className="text-[length:clamp(3rem,min(11vw,17vh),11rem)] font-bold leading-[0.79] tracking-tight">
            Coach
            <br />
            sportif
            <span className="sr-only"> à domicile, en salle et à distance, diplômé BPJEPS, dans le 06 et l’est du Var</span>
          </h1>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Section 2 : le coach et les formules                                */
/* ------------------------------------------------------------------ */

function CoachSection({ ready, isMobile, onPick }: { ready: boolean; isMobile: boolean; onPick: (f: Formule) => void }) {
  const ref = useRef<HTMLElement | null>(null);
  const mosaic = useMosaic(ref, coachImg, 4, isMobile ? COACH_FOCAL.mobile : COACH_FOCAL.desktop);
  const reveal = useStaggeredReveal(ref, 4, 0.15, ready);
  const [active, setActive] = useState(DEFAULT_SERVICE);
  const card = (i: number) => ({ ref: mosaic.cardRefs[i], style: { ...mosaic.styles[i], ...reveal[i] } });

  return (
    <section
      id="coach"
      ref={ref}
      style={mosaic.rootStyle}
      className={`relative ${SCREEN_H} w-full flex flex-col px-3 md:px-5 pt-1.5 md:pt-2 pb-1.5 md:pb-2 ${ANCHOR_OFFSET} ${SNAP}`}
    >
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 grid-rows-[auto_auto_auto_auto] md:grid-rows-[1fr_1fr_0.8fr] gap-1.5 md:gap-2">
        <div {...card(0)} className="relative overflow-hidden rounded-xl md:rounded-2xl min-h-[170px] md:min-h-0 p-5 md:p-7">
          <Shade variant="top" />
          <div className="relative text-white max-w-md">
            <h2 className="text-2xl md:text-3xl font-bold">Moi, c’est Teddy.</h2>
            <p className="mt-2 text-xs md:text-sm font-semibold leading-5 text-white/85">Coach sportif diplômé BPJEPS.</p>
          </div>
        </div>

        <div {...card(1)} className="relative overflow-hidden rounded-xl md:rounded-2xl min-h-[460px] md:min-h-0 md:row-span-2">
          <Shade variant="bottom" />
          <div className="absolute bottom-[76px] left-5 right-5 md:bottom-24 md:left-7 md:right-auto md:max-w-[420px] text-white">
            <p className="text-xl md:text-3xl font-bold leading-tight md:leading-tight">
              Tu veux te remettre au sport ou passer un cap&nbsp;?
            </p>
          </div>
          <a
            href={PHONE_HREF}
            className="absolute bottom-4 right-4 md:bottom-6 md:right-6 px-5 py-3 md:px-8 md:py-5 bg-white rounded-full text-base md:text-xl font-bold hover:scale-105 transition-transform"
          >
            {PHONE}
          </a>
        </div>

        <div
          {...card(2)}
          className="relative overflow-hidden rounded-xl md:rounded-2xl min-h-[240px] md:min-h-0 p-5 md:p-7 flex flex-col justify-end"
        >
          <Shade variant="bottom" />
          <h2 className="relative text-[clamp(3rem,7vw,6rem)] font-bold leading-[0.9] tracking-tight text-white">
            Tout <br className="md:hidden" />
            le 06
          </h2>
          <p className="relative mt-3 text-xs md:text-sm font-semibold text-white/90">Et l’est du Var.</p>
        </div>

        <div
          {...card(3)}
          id="formules"
          className={`relative overflow-hidden rounded-xl md:rounded-2xl min-h-[300px] md:min-h-0 md:col-span-2 ${ANCHOR_OFFSET}`}
        >
          <Shade variant="soft" />
          <h2 className="sr-only">Mes formules</h2>
          <div className="absolute inset-0 z-10 flex flex-wrap md:flex-nowrap gap-1.5 md:gap-2 p-2 md:p-3">
            {SERVICES.map((service, i) => {
              const on = active === i;
              return (
                <a
                  key={service.title}
                  href={service.href}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  onClick={() => {
                    if (service.formule) onPick(service.formule);
                  }}
                  className={`flex-1 min-w-[calc(50%-4px)] md:min-w-0 rounded-xl md:rounded-2xl p-3 md:p-5 flex flex-col justify-between transition-colors duration-300 ${
                    on ? 'bg-white/90 backdrop-blur-md text-black' : 'bg-white/20 backdrop-blur-xl text-white'
                  }`}
                >
                  <h3 className="text-xl md:text-[1.5rem] lg:text-[2.25rem] font-bold leading-[1.05] whitespace-pre-line">
                    {service.title}
                  </h3>
                  <span
                    aria-hidden="true"
                    className={`self-end w-8 h-8 md:w-12 md:h-12 rounded-full border flex items-center justify-center ${
                      on ? 'border-black' : 'border-white'
                    }`}
                  >
                    <ArrowIcon />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Section 3 : suivi à distance                                        */
/* ------------------------------------------------------------------ */

function DistanceSection({ ready, onPick }: { ready: boolean; onPick: (f: Formule) => void }) {
  const ref = useRef<HTMLElement | null>(null);
  const reveal = useStaggeredReveal(ref, 3, 0.15, ready);
  const pickDistance = () => onPick(DISTANCE);
  return (
    <section
      id="distance"
      ref={ref}
      className={`relative ${SCREEN_H} w-full flex flex-col px-3 md:px-5 pt-1.5 md:pt-2 pb-1.5 md:pb-2 ${ANCHOR_OFFSET} ${SNAP}`}
    >
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-2">
        <div className="flex flex-col gap-1.5 md:gap-2 min-h-0">
          <div
            style={reveal[0]}
            className="bg-stone-50 rounded-xl md:rounded-2xl p-5 md:p-7 md:flex-[1.2] md:min-h-0 flex flex-col justify-between gap-6"
          >
            <h2 className="text-[clamp(3rem,7vw,6.5rem)] font-bold leading-[0.95] tracking-tight">
              Suivi à
              <br />
              distance
            </h2>
            <p className="text-sm md:text-base font-semibold leading-6 max-w-md text-neutral-700">
              Ton programme sur mesure, où que tu sois.
            </p>
          </div>

          <div style={reveal[1]} className="h-[220px] md:h-auto md:flex-1 md:min-h-0 flex gap-1.5 md:gap-2">
            <img
              src={distanceImg1}
              alt="Teddy à l’entraînement, la barre sur les épaules"
              loading="lazy"
              decoding="async"
              className="w-1/2 h-full min-h-0 object-cover object-[50%_25%] rounded-xl md:rounded-2xl"
            />
            <img
              src={distanceImg2}
              alt="Teddy à l’entraînement avec un medecine-ball"
              loading="lazy"
              decoding="async"
              className="w-1/2 h-full min-h-0 object-cover object-[30%_30%] rounded-xl md:rounded-2xl"
            />
          </div>

        </div>

        <div
          style={reveal[2]}
          className="relative rounded-xl md:rounded-2xl overflow-hidden min-h-[560px] md:min-h-0 bg-stone-900"
        >
          <img
            src={distanceTallImg}
            alt="Teddy soulève une barre au-dessus de sa tête"
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover object-[50%_20%]"
          />
          <div className="absolute bottom-3 left-3 right-3 md:bottom-5 md:left-5 md:right-5 flex gap-1.5 md:gap-2">
            <a
              href="#contact"
              onClick={pickDistance}
              className="group flex-1 h-32 md:h-44 bg-white rounded-xl md:rounded-2xl p-4 md:p-6 flex flex-col justify-between"
            >
              <ArrowCircle className="self-end" />
              <span className="block text-lg md:text-2xl font-bold leading-tight md:leading-tight">
                Réserver
                <br />
                mon appel
              </span>
            </a>
            <a
              href={WHATSAPP}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex-1 h-32 md:h-44 bg-white/20 backdrop-blur-xl rounded-xl md:rounded-2xl p-4 md:p-6 flex flex-col justify-between text-white"
            >
              <ArrowCircle tone="light" className="self-end" />
              <span className="block text-lg md:text-2xl font-bold leading-tight md:leading-tight">
                Écris-moi
                <br />
                sur WhatsApp
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Section 4 : contact et formulaire de RDV                            */
/* ------------------------------------------------------------------ */

type SendStatus =
  | { kind: 'idle' }
  | { kind: 'sending' }
  | { kind: 'ok' }
  | { kind: 'preview' }
  | { kind: 'error'; mailto: string };

const FIELD =
  'w-full bg-transparent border-0 border-b border-black/25 rounded-none px-0 py-2 text-base text-black placeholder:text-neutral-400 focus:outline-none focus:border-black transition-colors';
const LABEL = 'block text-xs font-semibold text-neutral-600';

function ContactForm({ formule, onFormule }: { formule: Formule; onFormule: (f: Formule) => void }) {
  const [status, setStatus] = useState<SendStatus>({ kind: 'idle' });

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get('_honey')) return;
    if (window.location.hostname !== LIVE_HOST) {
      setStatus({ kind: 'preview' });
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch(FORM_ENDPOINT, { method: 'POST', headers: { Accept: 'application/json' }, body: data });
      const json: { success?: string | boolean; message?: string } = await res.json().catch(() => ({}));
      if (!res.ok || json.success === 'false' || json.success === false) throw new Error(json.message || 'Erreur');
      setStatus({ kind: 'ok' });
      form.reset();
      onFormule(INDIVIDUEL);
    } catch {
      const body = encodeURIComponent(
        [...data.entries()]
          .filter(([key]) => !key.startsWith('_'))
          .map(([key, value]) => `${key} : ${String(value)}`)
          .join('\n'),
      );
      setStatus({ kind: 'error', mailto: `mailto:${EMAIL}?subject=Demande%20de%20RDV&body=${body}` });
    }
  }

  let message: ReactNode = null;
  if (status.kind === 'ok') message = 'Merci ! Ta demande est bien envoyée, je te recontacte très vite pour fixer ton RDV.';
  if (status.kind === 'preview') message = 'Aperçu : le formulaire enverra les demandes une fois le site en ligne.';
  if (status.kind === 'error')
    message = (
      <>
        L’envoi n’a pas fonctionné.{' '}
        <a href={status.mailto} className="underline underline-offset-2">
          Clique ici pour m’envoyer ta demande par email
        </a>
        .
      </>
    );

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5 md:gap-6">
      <input type="hidden" name="_subject" value="Nouvelle demande de RDV — TM Coaching" />
      <input type="hidden" name="_template" value="table" />
      <input type="hidden" name="_captcha" value="false" />
      <input
        type="text"
        name="_honey"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] w-px h-px opacity-0"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6">
        <div>
          <label htmlFor="prenom" className={LABEL}>
            Prénom
          </label>
          <input id="prenom" name="Prénom" type="text" required autoComplete="given-name" className={FIELD} />
        </div>
        <div>
          <label htmlFor="nom" className={LABEL}>
            Nom
          </label>
          <input id="nom" name="Nom" type="text" required autoComplete="family-name" className={FIELD} />
        </div>
        <div>
          <label htmlFor="tel" className={LABEL}>
            Téléphone
          </label>
          <input
            id="tel"
            name="Téléphone"
            type="tel"
            required
            pattern="[0-9+ .\(\)\-]{10,20}"
            title="Un numéro de téléphone, par exemple 06 12 34 56 78"
            autoComplete="tel"
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor="email" className={LABEL}>
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className={FIELD} />
        </div>
      </div>

      <div>
        <label htmlFor="formule" className={LABEL}>
          Formule
        </label>
        <div className="relative">
          <select
            id="formule"
            name="Formule"
            value={formule}
            onChange={(e) => onFormule(e.target.value as Formule)}
            className={`${FIELD} appearance-none pr-8 cursor-pointer`}
          >
            {FORMULES.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <svg
            aria-hidden="true"
            viewBox="0 0 12 12"
            fill="none"
            className="pointer-events-none absolute right-1 top-1/2 -translate-y-1/2 w-3 h-3"
          >
            <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>

      <div>
        <label htmlFor="dispo" className={LABEL}>
          Tes dispos pour un appel
        </label>
        <input
          id="dispo"
          name="Disponibilités pour l'appel"
          type="text"
          required
          placeholder="Ex : lundi après 18 h"
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor="message" className={LABEL}>
          Message (facultatif)
        </label>
        <textarea id="message" name="Message" rows={2} className={`${FIELD} resize-y`} />
      </div>

      <div role="status" aria-live="polite" className="text-sm font-semibold empty:hidden">
        {message}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <p className="text-xs text-neutral-600 leading-5">
          Tes infos servent uniquement à te recontacter.{' '}
          <a href={`${LEGAL}#confidentialite`} className="underline underline-offset-2 hover:text-black">
            Confidentialité
          </a>
        </p>
        <button
          type="submit"
          disabled={status.kind === 'sending'}
          className="shrink-0 px-8 py-4 bg-black rounded-full text-white text-sm font-semibold hover:bg-neutral-800 transition-colors disabled:opacity-60"
        >
          {status.kind === 'sending' ? 'Envoi...' : 'Demander mon RDV'}
        </button>
      </div>
    </form>
  );
}

function ContactSection({
  ready,
  formule,
  onFormule,
}: {
  ready: boolean;
  formule: Formule;
  onFormule: (f: Formule) => void;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const reveal = useStaggeredReveal(ref, 3, 0.1, ready);
  return (
    <section
      id="contact"
      ref={ref}
      className={`relative ${SCREEN_MIN_H} w-full flex flex-col px-3 md:px-5 pt-1.5 md:pt-2 ${ANCHOR_OFFSET} ${SNAP}`}
    >
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-1.5 md:gap-2">
        <div className="flex flex-col gap-1.5 md:gap-2">
          <div
            style={reveal[0]}
            className="bg-stone-50 rounded-xl md:rounded-2xl p-5 md:p-7 flex flex-col justify-between gap-8 md:flex-1"
          >
            <h2 className="text-[clamp(3rem,7vw,6.5rem)] font-bold leading-[0.95] tracking-tight">
              Prendre
              <br />
              RDV
            </h2>
            <p className="text-sm md:text-base font-semibold leading-6 max-w-md text-neutral-700">
              Laisse tes dispos, je te rappelle pour fixer ta séance.
            </p>
          </div>
          <div style={reveal[1]} className="bg-zinc-200 rounded-xl md:rounded-2xl px-5 md:px-7 py-1 md:py-2">
            <ul className="divide-y divide-black/10">
              {CONTACTS.map((contact) => (
                <li key={contact.label}>
                  <a
                    href={contact.href}
                    {...(contact.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="group flex items-center justify-between gap-4 py-3 md:py-4"
                  >
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-neutral-600">{contact.label}</span>
                      <span className="block text-base md:text-lg font-bold truncate">{contact.value}</span>
                    </span>
                    <ArrowCircle size="sm" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div style={reveal[2]} className="bg-stone-50 rounded-xl md:rounded-2xl p-5 md:p-7 flex flex-col justify-end">
          <ContactForm formule={formule} onFormule={onFormule} />
        </div>
      </div>
      <Footer />
    </section>
  );
}

function Footer() {
  const year = new Date().getFullYear();
  const link = 'hover:text-black transition-colors';
  return (
    <footer className="px-1 md:px-2 pt-5 pb-5 md:pb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-xs font-medium text-neutral-500">
      <p>© {year} TM Coaching, coach sportif diplômé BPJEPS dans les Alpes-Maritimes</p>
      <nav aria-label="Liens utiles" className="flex flex-wrap gap-x-5 gap-y-2">
        <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" className={link}>
          Instagram
        </a>
        <a href={`mailto:${EMAIL}`} className={link}>
          {EMAIL}
        </a>
        <a href={GOOGLE_REVIEW} target="_blank" rel="noopener noreferrer" className={link}>
          Laisse-moi un avis
        </a>
        <a href={LEGAL} className={link}>
          Mentions légales
        </a>
        <a href={`${LEGAL}#confidentialite`} className={link}>
          Confidentialité
        </a>
        <a href={`${LEGAL}#conditions`} className={link}>
          Conditions d’utilisation
        </a>
      </nav>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

type SplashState = 'on' | 'exiting' | 'off';

export default function App() {
  const isMobile = useIsMobile();
  const [splash, setSplash] = useState<SplashState>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on',
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [formule, setFormule] = useState<Formule>(INDIVIDUEL);

  const onSplashExit = useCallback(() => setSplash('exiting'), []);
  const onSplashDone = useCallback(() => setSplash('off'), []);
  const toggleMenu = useCallback(() => setMenuOpen((open) => !open), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const ready = splash !== 'on';

  /* Pas de défilement pendant l'écran de chargement. */
  useEffect(() => {
    if (splash !== 'on') return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = previous;
    };
  }, [splash]);

  /* Tous les liens internes (#section) passent par scrollToHash. */
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest('a[href^="#"]');
      const hash = link?.getAttribute('href');
      if (!hash || hash === '#' || !document.querySelector(hash)) return;
      e.preventDefault();
      scrollToHash(hash);
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  /* Menu ouvert : la page ne défile plus, Échap le ferme. */
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  return (
    <div className="bg-white text-black">
      {splash !== 'off' && <Splash onExitStart={onSplashExit} onDone={onSplashDone} />}
      <Navbar open={menuOpen} onToggle={toggleMenu} />
      <MenuOverlay open={menuOpen} onClose={closeMenu} onPick={setFormule} />
      <main>
        <HeroSection ready={ready} isMobile={isMobile} />
        <CoachSection ready={ready} isMobile={isMobile} onPick={setFormule} />
        <DistanceSection ready={ready} onPick={setFormule} />
        <ContactSection ready={ready} formule={formule} onFormule={setFormule} />
      </main>
    </div>
  );
}
