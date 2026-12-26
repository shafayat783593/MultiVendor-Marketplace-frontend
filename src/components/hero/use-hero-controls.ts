'use client';

import { type RefObject, useEffect, useRef } from 'react';
import { isSmallLayout } from './animations';

/** One shoe per 1.2 seconds at most. */
const STEP_WINDOW = 1200;

interface Options {
  stageRef: RefObject<HTMLDivElement | null>;
  wheelSteps: boolean;
  /** returns false when there is no shoe in that direction */
  canStep: (direction: number) => boolean;
  step: (direction: number) => void;
  addToBag: () => void;
  /** called on any user action, used to stop autoplay */
  interacted: () => void;
}

/** Mouse wheel / trackpad, keyboard and touch swipe. */
export function useHeroControls(options: Options) {
  // keep the latest callbacks without re-adding the listeners
  const latest = useRef(options);
  latest.current = options;

  useEffect(() => {
    const stage = latest.current.stageRef.current;
    if (!stage) return;

    let history: number[] = []; // recent wheel strengths
    let armed = true; // ready to accept a new gesture
    let lastEventAt = 0;
    let lastDirection = 0;
    let lastStepAt = 0;
    let queued: number | undefined; // timer for one waiting step

    const takeStep = (direction: number) => {
      lastStepAt = performance.now();
      latest.current.step(direction);
    };

    const requestStep = (direction: number) => {
      window.clearTimeout(queued);
      const wait = lastStepAt + STEP_WINDOW - performance.now();
      if (wait <= 0) takeStep(direction);
      else queued = window.setTimeout(() => takeStep(direction), wait);
    };

    const onWheel = (event: WheelEvent) => {
      const { wheelSteps, canStep, interacted } = latest.current;
      const unit = event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? window.innerHeight : 1;
      const y = event.deltaY * unit;
      const x = event.deltaX * unit;
      const delta = Math.abs(y) > Math.abs(x) ? y : x;
      const direction = Math.sign(delta);

      // Let the page scroll normally on phones, after the hero, and past the first/last shoe.
      if (!wheelSteps || !direction || isSmallLayout() || window.scrollY > 8) return;
      if (!canStep(direction)) return;

      event.preventDefault();
      interacted();

      const now = performance.now();
      if (now - lastEventAt > 180 || direction !== lastDirection) {
        history = [];
        armed = true;
      }
      lastEventAt = now;
      lastDirection = direction;

      const strength = Math.abs(delta);
      const previous = history.at(-1);
      const recent = history.slice(-4);
      const average = recent.reduce((sum, v) => sum + v, 0) / (recent.length || 1);
      // a trackpad "inertia tail" gets weaker, which means the next push is a new gesture
      if (previous !== undefined && strength < previous * 0.97) armed = true;

      const newPush = armed && (previous === undefined || strength > average * 1.35 + 2);
      const keepsScrolling =
        history.length >= 2 &&
        strength >= average * 0.98 &&
        strength >= 8 &&
        now - lastStepAt >= STEP_WINDOW;

      if (newPush) {
        armed = false;
        requestStep(direction);
      } else if (keepsScrolling) {
        requestStep(direction);
      }
      history.push(strength);
    };

    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('input, textarea, select, [role="dialog"]')) return;
      // only while the hero is on screen
      if (window.scrollY > stage.offsetHeight / 2) return;

      const { step, addToBag, interacted } = latest.current;
      if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
      else if (event.key.toLowerCase() === 'b') addToBag();
      else return;
      interacted();
    };

    let touchX = 0;
    let touchY = 0;
    const onTouchStart = (event: TouchEvent) => {
      touchX = event.touches[0]?.clientX ?? 0;
      touchY = event.touches[0]?.clientY ?? 0;
    };
    const onTouchEnd = (event: TouchEvent) => {
      const dx = (event.changedTouches[0]?.clientX ?? 0) - touchX;
      const dy = (event.changedTouches[0]?.clientY ?? 0) - touchY;
      if (Math.abs(dx) <= 40 || Math.abs(dx) <= Math.abs(dy)) return;
      latest.current.interacted();
      latest.current.step(dx < 0 ? 1 : -1);
    };

    stage.addEventListener('wheel', onWheel, { passive: false });
    stage.addEventListener('touchstart', onTouchStart, { passive: true });
    stage.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(queued);
      stage.removeEventListener('wheel', onWheel);
      stage.removeEventListener('touchstart', onTouchStart);
      stage.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
    };
  }, []);
}

/** Things drift away from the mouse pointer and the shoe floats. */
export function useParallax(stageRef: RefObject<HTMLDivElement | null>, ready: boolean) {
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !ready) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const target = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    let frame = 0;

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      const box = stage.getBoundingClientRect();
      target.x = ((event.clientX - box.left) / box.width) * 2 - 1;
      target.y = ((event.clientY - box.top) / box.height) * 2 - 1;
    };
    const onLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    const tick = (time: number) => {
      eased.x += (target.x - eased.x) * 0.07;
      eased.y += (target.y - eased.y) * 0.07;
      const small = isSmallLayout();
      const unit = Math.min(stage.clientWidth / 1440, stage.clientHeight / 900);
      const bob = Math.sin((time / 4200) * Math.PI * 2);

      for (const element of stage.querySelectorAll<HTMLElement>('.px')) {
        const depth = small ? 0 : Number(element.dataset.d ?? 0);
        element.style.setProperty('--px', `${-eased.x * depth * unit}px`);
        element.style.setProperty('--py', `${-eased.y * depth * 0.6 * unit}px`);
      }
      const float = stage.querySelector<HTMLElement>('.shoeFloat');
      if (float) {
        const tiltX = small ? 0 : eased.x;
        const tiltY = small ? 0 : eased.y;
        float.style.transform = `translate3d(${tiltX * 8 * unit}px, ${bob * -7 * unit}px, 0) rotateY(${tiltX * 9}deg) rotateX(${tiltY * -5}deg)`;
      }
      const shadow = stage.querySelector<HTMLElement>('.shadow');
      if (shadow) shadow.style.scale = `${1 + bob * 0.05} 1`;
      frame = requestAnimationFrame(tick);
    };

    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', onLeave);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerleave', onLeave);
    };
  }, [stageRef, ready]);
}
