/** Small helpers around the Web Animations API, used by the hero. */

export const EASE = {
  out: 'cubic-bezier(.22,1,.36,1)',
  outStrong: 'cubic-bezier(.16,1,.3,1)',
  in: 'cubic-bezier(.5,0,.75,0)',
  inOut: 'cubic-bezier(.45,0,.55,1)',
  spring: 'cubic-bezier(.34,1.56,.64,1)',
};

export const prefersReducedMotion = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const isSmallLayout = () =>
  window.matchMedia('(max-width: 820px), (max-aspect-ratio: 1/1)').matches;

/** The old shoe leaves, then the new one arrives. `direction` is +1 (next) or -1 (previous). */
export function swapShoes(oldShoe: HTMLElement, newShoe: HTMLElement, direction: number) {
  oldShoe.animate(
    [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: `translateX(${-direction * 34}%) rotate(${-direction * 7}deg)` },
    ],
    { duration: 380, easing: EASE.inOut },
  );
  return newShoe.animate(
    [
      { opacity: 0, transform: `translateX(${direction * 34}%) rotate(${direction * 7}deg)` },
      { opacity: 1, transform: 'none' },
    ],
    // it waits until the old shoe is gone
    { duration: 820, delay: 380, easing: EASE.out, fill: 'backwards' },
  );
}

/** The intro that plays once when the page loads. */
export function playIntro(stage: HTMLElement) {
  const all = (selector: string) => [...stage.querySelectorAll<HTMLElement>(selector)];
  const running: Animation[] = [];

  const animate = (
    element: Element,
    frames: Keyframe[],
    duration: number,
    delay: number,
    easing: string = EASE.out,
  ) => {
    running.push(element.animate(frames, { duration, delay, easing, fill: 'backwards' }));
  };

  const fadeUp = (elements: Element[], start: number, step = 0, distance = 14) => {
    elements.forEach((element, i) => {
      animate(
        element,
        [
          { opacity: 0, translate: `0 ${distance}px` },
          { opacity: 1, translate: '0 0' },
        ],
        800,
        start + i * step,
      );
    });
  };

  // letters of the giant name rise one after another
  all('.ch').forEach((letter, i) => {
    animate(
      letter,
      [{ transform: 'translateY(105%)' }, { transform: 'none' }],
      1000,
      120 + i * 45,
      EASE.outStrong,
    );
  });

  // the shoe drops in and settles
  for (const shoe of all('.shoe[data-active="true"]')) {
    animate(
      shoe,
      [
        { opacity: 0, transform: 'translateY(-14%) scale(.94) rotate(-4deg)' },
        { opacity: 1, offset: 0.35 },
        { transform: 'translateY(1.2%) scale(1.005) rotate(.4deg)', offset: 0.72 },
        { opacity: 1, transform: 'none' },
      ],
      1500,
      380,
      'cubic-bezier(.33,1,.68,1)',
    );
  }
  for (const shadow of all('.shadow')) {
    animate(
      shadow,
      [
        { opacity: 0, scale: '.5 .6' },
        { opacity: 1, scale: '1 1' },
      ],
      1300,
      520,
    );
  }

  fadeUp(all('.acct'), 650);
  fadeUp(all('.heading'), 720);
  fadeUp(all('.row'), 800, 90, 12);
  fadeUp(all('.desc'), 1000);
  fadeUp(all('.ship'), 1080);
  fadeUp(all('.action'), 1120, 70, 10);

  all('.arrow, .thumb').forEach((element, i) => {
    animate(
      element,
      [
        { opacity: 0, scale: '.55' },
        { opacity: 1, scale: '1' },
      ],
      700,
      760 + i * 55,
      EASE.spring,
    );
  });
  for (const pill of all('.pill')) {
    animate(
      pill,
      [{ clipPath: 'inset(60% 0 0 0 round 999px)', opacity: 0 }, { opacity: 1 }],
      700,
      980,
    );
  }

  return Promise.all(running.map((animation) => animation.finished));
}

/** A copy of the shoe flies along a curve into the "Add to bag" button. */
export function flyToBag(shoe: HTMLElement, target: HTMLElement) {
  const from = shoe.getBoundingClientRect();
  const to = target.getBoundingClientRect();

  const flyer = shoe.cloneNode(true) as HTMLElement;
  Object.assign(flyer.style, {
    position: 'fixed',
    left: `${from.left}px`,
    top: `${from.top}px`,
    width: `${from.width}px`,
    height: `${from.height}px`,
    zIndex: '60',
    opacity: '1',
    pointerEvents: 'none',
  });
  document.body.appendChild(flyer);

  // distance from the start to the middle of the button
  const dx = to.left + to.width / 2 - (from.left + from.width / 2);
  const dy = to.top + to.height / 2 - (from.top + from.height / 2);
  const controlX = dx / 2 + dx * 0.1;
  const controlY = Math.min(0, dy) - 160;

  // 17 points on a quadratic Bezier curve
  const frames: Keyframe[] = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    const x = 2 * (1 - t) * t * controlX + t * t * dx;
    const y = 2 * (1 - t) * t * controlY + t * t * dy;
    return {
      transform: `translate(${x}px, ${y}px) scale(${1 - 0.9 * t}) rotate(${-18 * t}deg)`,
      opacity: t > 0.92 ? 0 : 1,
    };
  });

  const flight = flyer.animate(frames, {
    duration: 950,
    easing: 'cubic-bezier(.45,0,.35,1)',
    fill: 'forwards',
  });
  return flight.finished.then(() => flyer.remove());
}
