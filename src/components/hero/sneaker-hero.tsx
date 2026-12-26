'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useAddToCart } from '@/components/site/use-add-to-cart';
import { useGetMe } from '@/hooks/auth.hook';
import { useWishlist } from '@/hooks/useWishlist';
import { formatMoney } from '@/lib/formatMoney';
import { flyToBag, playIntro, prefersReducedMotion, swapShoes } from './animations';
import { Chevron, FEATURE_ICONS, Hexagon, ShippingCube, Truck } from './icons';
import { ShoeImage, shoeRatio } from './shoe-image';
import { GiantName, SlidingText } from './text-effects';
import { type HeroConfig, type Slide, THEME_KEYS } from './types';
import { useHeroControls, useParallax } from './use-hero-controls';
import './hero.css';

const AUTOPLAY_MS = 4200;

/** Set the 15 theme colours as CSS variables. CSS animates the change. */
function themeStyle(slide: Slide) {
  return Object.fromEntries(THEME_KEYS.map((key) => [`--${key}`, slide.theme[key]]));
}

export function SneakerHero({
  config,
  preview = false,
}: {
  config: HeroConfig;
  preview?: boolean;
}) {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const bagKeyRef = useRef<HTMLSpanElement>(null);
  const { data: user } = useGetMe();
  const cart = useAddToCart();
  const wishlist = useWishlist();

  const { slides } = config;
  const last = slides.length - 1;
  const [index, setIndex] = useState(Math.min(config.startIndex, last));
  const [introDone, setIntroDone] = useState(false);
  const [hidden, setHidden] = useState(!preview); // hidden until the intro starts
  const [autoplay, setAutoplay] = useState(config.autoplay && !preview);
  const [bagCount, setBagCount] = useState(0);
  const [sizeGuide, setSizeGuide] = useState(false);
  const previousIndex = useRef(index);

  const current = Math.min(index, last);
  const slide = slides[current] as Slide;
  // one shared box for all shoes, so every sole sits on the same line
  const boxRatio = Math.max(...slides.map(shoeRatio));

  const stopAutoplay = () => setAutoplay(false);
  const goTo = useCallback((next: number) => setIndex(Math.max(0, Math.min(last, next))), [last]);
  const step = (direction: number) => goTo(current + direction);

  // ---------- switching shoes ----------
  useEffect(() => {
    const from = previousIndex.current;
    previousIndex.current = current;
    const stage = stageRef.current;
    if (!stage || from === current || prefersReducedMotion()) return;

    const shoes = stage.querySelectorAll<HTMLElement>('.shoe');
    const oldShoe = shoes[from];
    const newShoe = shoes[current];
    if (!oldShoe || !newShoe) return;
    swapShoes(oldShoe, newShoe, current > from ? 1 : -1);
    stage
      .querySelector('.shadow')
      ?.animate([{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }], { duration: 1100 });
  }, [current]);

  // keep the selected thumbnail in view and move the white "Select" pill under it
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const place = () => {
      const rail = stage.querySelector<HTMLElement>('.rail');
      const track = stage.querySelector<HTMLElement>('.track');
      const thumb = stage.querySelectorAll<HTMLElement>('.thumb')[current];
      const pill = stage.querySelector<HTMLElement>('.pill');
      if (!rail || !track || !thumb || !pill) return;

      const centre = thumb.offsetLeft + thumb.offsetWidth / 2;
      const padding = Number.parseFloat(getComputedStyle(rail).paddingLeft);
      const view = rail.clientWidth - padding * 2;
      const offset = Math.max(0, Math.min(centre - view / 2, track.scrollWidth - view));
      track.style.transform = `translateX(${-offset}px)`;
      pill.style.transform = `translateX(${centre - pill.offsetWidth / 2}px)`;
    };
    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [current]);

  // ---------- intro: wait for fonts and the first picture, at most 2.5 seconds ----------
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || preview || prefersReducedMotion()) {
      setHidden(false);
      return;
    }
    let cancelled = false;
    const firstImage = stage.querySelector<HTMLImageElement>('.shoe[data-active="true"] img');
    const ready = Promise.all([document.fonts.ready, firstImage?.decode().catch(() => {})]);
    const timeout = new Promise((resolve) => setTimeout(resolve, 2500));

    Promise.race([ready, timeout]).then(async () => {
      if (cancelled) return;
      const finished = playIntro(stage); // starts from invisible
      setHidden(false);
      await finished.catch(() => {});
      if (!cancelled) setIntroDone(true);
    });
    return () => {
      cancelled = true;
    };
  }, [preview]);

  // ---------- autoplay until the visitor touches anything ----------
  useEffect(() => {
    if (!autoplay || !introDone) return;
    const timer = setInterval(() => {
      // do not move while the visitor has scrolled further down
      if (window.scrollY < 200) setIndex((i) => (i >= last ? 0 : i + 1));
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [autoplay, introDone, last]);

  // ---------- actions ----------
  const addToBag = () => {
    stopAutoplay();
    if (!slide.productId) {
      router.push(`/shop?search=${encodeURIComponent(slide.name)}`);
      return;
    }
    // guests and non-customers get a message from useAddToCart, without the animation
    cart.add(slide.productId);
    if (user?.role !== 'CUSTOMER') return;

    const shoe = stageRef.current?.querySelector<HTMLElement>('.shoe[data-active="true"]');
    const key = bagKeyRef.current;
    if (!shoe || !key || prefersReducedMotion()) {
      setBagCount((n) => n + 1);
      return;
    }
    flyToBag(shoe, key).then(() => {
      setBagCount((n) => n + 1);
      key.animate([{ scale: '1' }, { scale: '1.28 .8' }, { scale: '.9 1.1' }, { scale: '1' }], {
        duration: 520,
        easing: 'ease-out',
      });
    });
  };

  const wishKey = slide.productId || `hero-${slide.name}`;
  const saved = wishlist.has(wishKey);

  useHeroControls({
    stageRef,
    wheelSteps: config.wheelSteps && !preview,
    canStep: (direction) => current + direction >= 0 && current + direction <= last,
    step,
    addToBag,
    interacted: stopAutoplay,
  });
  useParallax(stageRef, introDone);

  return (
    <div
      ref={stageRef}
      className={`heroStage${hidden ? ' pre' : ''}${preview ? ' preview' : ''}`}
      style={{ ...themeStyle(slide), '--ar': boxRatio } as React.CSSProperties}
      onPointerDown={stopAutoplay}
    >
      <div className="heroFrame">
        {/* top left: visitor */}
        <div className="acct px" data-d="8">
          <Hexagon className="avatar">
            <span className="fit" style={{ paddingTop: `${100 / shoeRatio(slide)}%` }}>
              <ShoeImage key={slide.name} slide={slide} width={420} />
            </span>
          </Hexagon>
          <span>
            <span className="points">{config.accountLabel}</span>
            <span className="userName">{user?.fullName.split(' ')[0] ?? 'Guest'}</span>
          </span>
          {config.badge && <span className="badge">{config.badge}</span>}
        </div>

        {/* top right: product facts */}
        <div className="prod px" data-d="8">
          <p className="heading">{config.heading}</p>
          <div className="row headRow">
            <Hexagon className="numberHex">
              <SlidingText value={String(current + 1).padStart(2, '0')} />
            </Hexagon>
            <span>
              <h1 className="model">
                <SlidingText value={slide.name} />
              </h1>
              <span className="small">
                {config.category} · <SlidingText value={slide.colourway.toUpperCase()} />
              </span>
            </span>
          </div>
          <div className="features">
            {config.features.map((feature, i) => (
              <div className="row featureRow" key={feature.title}>
                <Hexagon className="featureHex">{FEATURE_ICONS[i]}</Hexagon>
                <span>
                  <span className="featureTitle">{feature.title}</span>
                  <span className="small">{feature.subtitle}</span>
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* middle: giant name, shadow and the shoe */}
        <div className="hero">
          <GiantName name={slide.name} />
          <div className="shadow" />
          <div className="shoeWrap">
            <div className="shoeFloat">
              {slides.map((item, i) => {
                const ratio = shoeRatio(item);
                const wide = ratio >= boxRatio;
                return (
                  <div
                    className="shoe"
                    data-active={i === current}
                    key={`${item.name}-${item.image}`}
                  >
                    <div
                      className="fit"
                      style={{
                        width: wide ? '100%' : `${(ratio / boxRatio) * 100}%`,
                        height: wide ? `${(boxRatio / ratio) * 100}%` : '100%',
                        left: wide ? 0 : `${(1 - ratio / boxRatio) * 50}%`,
                        bottom: 0,
                      }}
                    >
                      <ShoeImage slide={item} width={item.width > 2500 ? 3504 : 1600} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* colourway selector */}
        <div className="selector px" data-d="5">
          <button
            type="button"
            className="arrow"
            aria-label="Previous shoe"
            disabled={current === 0}
            onClick={() => step(-1)}
          >
            <Chevron left />
          </button>
          <div className="rail">
            <div className="track">
              <span className="pill" aria-hidden="true">
                <span className="glyph" />
                <span className="pillLabel">Select</span>
              </span>
              {slides.map((item, i) => (
                <button
                  type="button"
                  key={`${item.name}-${item.image}`}
                  className="thumb"
                  aria-label={`${item.colourway}: ${item.name}`}
                  aria-pressed={i === current}
                  onClick={() => goTo(i)}
                >
                  {item.isNew && <span className="newDot" />}
                  <span className="disc">
                    <span
                      className="fit"
                      style={{ paddingTop: `${84 / shoeRatio(item)}%`, width: '84%' }}
                    >
                      <ShoeImage slide={item} width={item.width > 2500 ? 1600 : 420} />
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            className="arrow"
            aria-label="Next shoe"
            disabled={current === last}
            onClick={() => step(1)}
          >
            <Chevron />
          </button>
        </div>

        <p className="desc px" data-d="6">
          {config.descriptionLine1}
          <br />
          {config.descriptionLine2}
        </p>

        {/* delivery bar: fills up when something is added */}
        <div className="ship px" data-d="6">
          <Hexagon className="cubeHex">
            <ShippingCube />
          </Hexagon>
          <span className="bar">
            <span className="barFill" style={{ width: bagCount ? '100%' : '92.8%' }} />
            <span className="barText">{config.deliveryText}</span>
          </span>
          <Truck />
        </div>

        {/* bottom actions */}
        <div className="actions">
          <button
            type="button"
            className="action sizeAction px"
            data-d="6"
            onClick={() => setSizeGuide(true)}
          >
            <span className="key">X</span>Size guide
          </button>
          <button
            type="button"
            className="action wishAction px"
            data-d="6"
            aria-pressed={saved}
            onClick={() => {
              wishlist.toggle(wishKey);
              toast.success(saved ? 'Removed from wishlist' : 'Saved to wishlist');
            }}
          >
            <span className="key">Y</span>
            {saved ? 'Saved' : 'Wishlist'}
          </button>
          <button type="button" className="action bagAction px" data-d="6" onClick={addToBag}>
            <span className="key" ref={bagKeyRef}>
              B
              {bagCount > 0 && (
                <span key={bagCount} className="count">
                  {bagCount}
                </span>
              )}
            </span>
            Add to bag&nbsp;&nbsp;{formatMoney(slide.price)}
          </button>
        </div>
      </div>

      <Dialog open={sizeGuide} onOpenChange={setSizeGuide}>
        <DialogContent>
          <DialogTitle>Size guide</DialogTitle>
          <DialogDescription>Measure your foot from heel to longest toe.</DialogDescription>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-2">EU</th>
                <th>UK</th>
                <th>Foot length</th>
              </tr>
            </thead>
            <tbody>
              {[
                [39, 6, '24.5 cm'],
                [40, 6.5, '25 cm'],
                [41, 7.5, '26 cm'],
                [42, 8, '26.5 cm'],
                [43, 9, '27.5 cm'],
                [44, 9.5, '28 cm'],
              ].map(([eu, uk, cm]) => (
                <tr key={eu} className="border-b border-border">
                  <td className="py-2">{eu}</td>
                  <td>{uk}</td>
                  <td>{cm}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </DialogContent>
      </Dialog>
    </div>
  );
}
