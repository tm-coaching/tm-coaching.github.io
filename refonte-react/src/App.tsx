import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, MouseEvent as ReactMouseEvent, ReactNode, RefObject } from 'react';
import heroImg from './assets/hero.webp';
import coachImg from './assets/coach.webp';
import distanceImg from './assets/distance.webp';
import salleImg from './assets/salle.webp';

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

/* Ces libellés arrivent tels quels dans l'email FormSubmit : ne pas les changer. */
const FORMULES = ['Individuel — 50€', 'Suivi à distance — au mois', 'Autre demande'] as const;
type Formule = (typeof FORMULES)[number];
const INDIVIDUEL: Formule = 'Individuel — 50€';
const DISTANCE: Formule = 'Suivi à distance — au mois';

const NAV_LINKS = [
  { href: '#accueil', label: 'Accueil' },
  { href: '#domicile', label: 'Formules' },
  { href: '#distance', label: 'À distance' },
  { href: '#coach', label: 'Le coach' },
  { href: '#contact', label: 'Contact' },
];

const NBSP = '\u00a0';
const EASE_OUT = 'cubic-bezier(0.16,1,0.3,1)';
const MENU_EASE = 'ease-[cubic-bezier(0.76,0,0.24,1)]';

/* Titre de chaque écran : grand, mais jamais plus haut qu'environ un septième de l'écran par ligne,
   et la ligne la plus longue (« c’est Teddy ») tient dans la largeur, même sur un petit téléphone. */
const TITLE = 'text-[length:clamp(2.6rem,min(13.5vw,15vh),9rem)] font-bold leading-[0.9] tracking-tight';
/* Chaque écran fait la hauteur de la fenêtre, sous la barre du haut, et le défilement s'y arrête :
   même un geste rapide n'avance que d'un écran (snap-always). */
const SCREEN = 'relative w-full snap-start snap-always px-3 md:px-5 pt-[76px] md:pt-24 pb-3 md:pb-5';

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

const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');

/* Les éléments d'un écran apparaissent l'un après l'autre quand l'écran arrive. */
function useStaggeredReveal(
  rootRef: RefObject<HTMLElement | null>,
  count: number,
  threshold = 0.5,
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

/* Descend jusqu'à un écran. Position calculée sans les animations d'apparition. */
function scrollToHash(hash: string) {
  const el = document.querySelector<HTMLElement>(hash);
  if (!el) return;
  const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  requestAnimationFrame(() => {
    let top = 0;
    let node: HTMLElement | null = el;
    while (node) {
      top += node.offsetTop;
      node = node.offsetParent as HTMLElement | null;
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

function ArrowIcon({ direction = 'up-right' }: { direction?: 'up-right' | 'down' }) {
  return (
    <svg
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={`w-3.5 h-3.5 md:w-4 md:h-4 ${direction === 'down' ? 'rotate-90' : 'rotate-[-45deg]'}`}
    >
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

function ArrowCircle({ tone = 'dark', direction }: { tone?: 'dark' | 'light'; direction?: 'up-right' | 'down' }) {
  const tones =
    tone === 'dark'
      ? 'border-black text-black group-hover:bg-black group-hover:text-white'
      : 'border-white text-white group-hover:bg-white group-hover:text-black';
  return (
    <span
      aria-hidden="true"
      className={`shrink-0 w-12 h-12 md:w-16 md:h-16 rounded-full border flex items-center justify-center transition-colors duration-200 ${tones}`}
    >
      <ArrowIcon direction={direction} />
    </span>
  );
}

function Pill({
  href,
  tone,
  onClick,
  external = false,
  outline = false,
  children,
}: {
  href: string;
  tone: 'light' | 'dark';
  onClick?: () => void;
  external?: boolean;
  outline?: boolean;
  children: ReactNode;
}) {
  let colors = tone === 'dark' ? 'bg-black text-white hover:scale-105' : 'bg-white text-black hover:scale-105';
  if (outline) {
    colors =
      tone === 'dark'
        ? 'border border-black text-black hover:bg-black hover:text-white'
        : 'border border-white text-white hover:bg-white hover:text-black';
  }
  return (
    <a
      href={href}
      onClick={onClick}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`inline-flex items-center justify-center rounded-full px-6 py-3.5 md:px-9 md:py-5 text-base md:text-lg font-bold transition duration-200 ${colors}`}
    >
      {children}
    </a>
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

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls="menu-panel"
        className="hidden md:block px-6 py-3 bg-white rounded-full border border-black text-sm font-semibold hover:bg-black hover:text-white transition-colors duration-200"
      >
        {open ? 'Fermer' : 'Menu'}
      </button>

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
              <a href={link.href} onClick={go(link.href)} className="text-4xl font-bold hover:text-neutral-500 transition-colors">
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
/* Un écran = un message                                               */
/* ------------------------------------------------------------------ */

type Tone = 'photo' | 'light' | 'grey' | 'dark';
const TONES: Record<Tone, string> = {
  photo: 'bg-stone-900 text-white',
  light: 'bg-stone-50 text-black',
  grey: 'bg-zinc-200 text-black',
  dark: 'bg-black text-white',
};

function Screen({
  id,
  tone,
  photo,
  heading = 'h2',
  title,
  line,
  action,
  ready,
}: {
  id: string;
  tone: Tone;
  /* frame : cadrage de la photo (object-position, et zoom éventuel) : téléphone, puis ordinateur (md:). */
  photo?: { src: string; alt: string; frame: string; eager?: boolean };
  heading?: 'h1' | 'h2';
  title: ReactNode;
  line?: ReactNode;
  action?: ReactNode;
  ready: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const reveal = useStaggeredReveal(ref, 3, 0.5, ready);
  const Heading = heading;
  const lineColor = tone === 'light' || tone === 'grey' ? 'text-neutral-700' : 'text-white/90';
  const shadow = photo ? '[text-shadow:0_1px_28px_rgba(0,0,0,0.35)]' : '';
  return (
    <section id={id} ref={ref} className={`${SCREEN} h-svh min-h-[540px]`}>
      <div className={`relative h-full w-full overflow-hidden rounded-2xl md:rounded-3xl ${TONES[tone]}`}>
        {photo && (
          <>
            <img
              src={photo.src}
              alt={photo.alt}
              loading={photo.eager ? 'eager' : 'lazy'}
              decoding="async"
              className={`absolute inset-0 h-full w-full object-cover ${photo.frame}`}
            />
            {/* Voile sombre en bas (et à gauche sur ordinateur) : le texte blanc reste lisible, le visage reste clair. */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 via-45% to-black/0 to-75%"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 hidden md:block bg-gradient-to-r from-black/45 via-black/10 via-35% to-black/0 to-55%"
            />
          </>
        )}
        <div
          className="absolute inset-x-0 bottom-0 p-6 md:p-10 flex flex-col gap-6 md:flex-row md:flex-wrap md:items-end md:justify-between"
        >
          <div className={shadow}>
            <Heading style={reveal[0]} className={TITLE}>
              {title}
            </Heading>
            {line && (
              <p style={reveal[1]} className={`mt-4 md:mt-6 max-w-xl text-base md:text-xl font-semibold ${lineColor}`}>
                {line}
              </p>
            )}
          </div>
          {action && (
            <div style={reveal[2]} className="shrink-0">
              {action}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Dernier écran : prendre RDV                                         */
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
      onFormule(FORMULES[0]);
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
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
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
                <option key={f} value={f}>
                  {f}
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

      <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-xs text-neutral-600 leading-5">
          Tes infos servent uniquement à te recontacter.{' '}
          <a href={`${LEGAL}#confidentialite`} className="underline underline-offset-2 hover:text-black">
            Confidentialité
          </a>
        </p>
        <button
          type="submit"
          disabled={status.kind === 'sending'}
          className="shrink-0 px-8 py-4 bg-black rounded-full text-white text-base font-bold hover:bg-neutral-800 transition-colors disabled:opacity-60"
        >
          {status.kind === 'sending' ? 'Envoi...' : 'Demander mon RDV'}
        </button>
      </div>
    </form>
  );
}

function Footer({ style }: { style?: CSSProperties }) {
  const year = new Date().getFullYear();
  const link = 'hover:text-black transition-colors';
  return (
    <footer
      style={style}
      className="px-1 md:px-2 pt-5 pb-2 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-xs font-medium text-neutral-500"
    >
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

function ContactScreen({
  ready,
  formule,
  onFormule,
}: {
  ready: boolean;
  formule: Formule;
  onFormule: (f: Formule) => void;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const reveal = useStaggeredReveal(ref, 3, 0.25, ready);
  return (
    <section id="contact" ref={ref} className={`${SCREEN} min-h-svh flex flex-col`}>
      <div className="flex-1 rounded-2xl md:rounded-3xl bg-stone-50 p-6 md:p-10 grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-16">
        <div style={reveal[0]} className="flex flex-col justify-between gap-8">
          <div>
            <h2 className={TITLE}>
              Prendre
              <br />
              RDV
            </h2>
            <p className="mt-4 md:mt-6 max-w-md text-base md:text-xl font-semibold text-neutral-700">
              Laisse tes dispos, je te rappelle pour fixer ta séance.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Pill href={WHATSAPP} tone="dark" external>
              WhatsApp
            </Pill>
            <Pill href={PHONE_HREF} tone="dark" outline>
              {PHONE}
            </Pill>
          </div>
        </div>
        <div style={reveal[1]} className="lg:self-end">
          <ContactForm formule={formule} onFormule={onFormule} />
        </div>
      </div>
      <Footer style={reveal[2]} />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

type SplashState = 'on' | 'exiting' | 'off';

export default function App() {
  const [splash, setSplash] = useState<SplashState>(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on',
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [formule, setFormule] = useState<Formule>(FORMULES[0]);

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

  /* Tous les liens internes (#écran) passent par scrollToHash. */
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

  const book = (f: Formule) => () => setFormule(f);

  return (
    <div className="bg-white text-black">
      {splash !== 'off' && <Splash onExitStart={onSplashExit} onDone={onSplashDone} />}
      <Navbar open={menuOpen} onToggle={toggleMenu} />
      <MenuOverlay open={menuOpen} onClose={closeMenu} onPick={setFormule} />
      <main>
        <Screen
          id="accueil"
          tone="photo"
          heading="h1"
          ready={ready}
          photo={{
            src: heroImg,
            alt: 'Teddy Malbranque à l’entraînement',
            /* Écran en hauteur (téléphone, tablette) : zoom pour voir Teddy en grand, au centre.
               Écran en largeur (ordinateur) : visage au tiers haut, au milieu. */
            frame: 'portrait:scale-[1.6] portrait:origin-[37%_100%] landscape:object-[50%_62%]',
            eager: true,
          }}
          title={
            <>
              Coach
              <br />
              sportif
              <span className="sr-only"> à domicile, en salle et à distance dans les Alpes-Maritimes</span>
            </>
          }
          line="À domicile, en salle ou à distance."
          action={
            <a href="#domicile" aria-label="Voir la suite" className="group inline-flex">
              <ArrowCircle tone="light" direction="down" />
            </a>
          }
        />

        <Screen
          id="domicile"
          tone="light"
          ready={ready}
          title={
            <>
              Coaching
              <br />
              à domicile
            </>
          }
          line={`Je viens chez toi. 50${NBSP}€ la séance.`}
          action={
            <Pill href="#contact" tone="dark" onClick={book(INDIVIDUEL)}>
              Réserver
            </Pill>
          }
        />

        <Screen
          id="salle"
          tone="photo"
          ready={ready}
          photo={{
            src: salleImg,
            alt: 'Teddy soulève une barre au-dessus de sa tête dans une salle de CrossFit',
            frame: 'object-[55%_30%] md:object-[50%_30%]',
          }}
          title={
            <>
              Coaching
              <br />
              en salle
            </>
          }
          line={`En salle de CrossFit. 50${NBSP}€ la séance.`}
          action={
            <Pill href="#contact" tone="light" onClick={book(INDIVIDUEL)}>
              Réserver
            </Pill>
          }
        />

        <Screen
          id="distance"
          tone="photo"
          ready={ready}
          photo={{
            src: distanceImg,
            alt: 'Teddy à l’entraînement, la barre sur les épaules',
            frame: 'object-[40%_50%] md:object-[50%_28%]',
          }}
          title={
            <>
              Suivi
              <br />
              à distance
            </>
          }
          line={`Ton programme sur WhatsApp, dès 64${NBSP}€ par mois.`}
          action={
            <Pill href="#contact" tone="light" onClick={book(DISTANCE)}>
              Commencer
            </Pill>
          }
        />

        <Screen
          id="coach"
          tone="photo"
          ready={ready}
          photo={{
            src: coachImg,
            alt: 'Teddy, en rouge, pendant une séance de coaching en groupe',
            frame: 'object-[100%_50%] md:object-[50%_63%]',
          }}
          title={
            <>
              Moi,
              <br />
              c’est Teddy
            </>
          }
          line="Coach sportif diplômé BPJEPS."
        />

        <Screen
          id="zone"
          tone="grey"
          ready={ready}
          title={
            <>
              Tout
              <br />
              le 06
            </>
          }
          line="Et l’est du Var."
        />

        <Screen
          id="decouverte"
          tone="dark"
          ready={ready}
          title={
            <>
              Première
              <br />
              séance
            </>
          }
          line={`50${NBSP}€, remboursée si tu t’engages avec moi.`}
          action={
            <Pill href="#contact" tone="light" onClick={book(INDIVIDUEL)}>
              Réserver ma séance
            </Pill>
          }
        />

        <ContactScreen ready={ready} formule={formule} onFormule={setFormule} />
      </main>
    </div>
  );
}
