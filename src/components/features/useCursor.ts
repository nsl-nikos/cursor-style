import * as React from "react";
import type { BaseCursorProps } from "../../types/props";
import { getMagnetOffset, dispatchHover } from "./magnet";
import { useClickEffect } from "./click-effect/clickEffect";
import { checkProps } from "./checkProps";

export interface CursorFrame {
  // cursor position (delay + magnet)
  x: number;
  y: number;
  // real mouse position
  mouseX: number;
  mouseY: number;
  hovering: boolean;
  // the cursor snapped to the mouse this frame (first move, back in the window)
  jumped: boolean;
  // ms since the last frame
  dt: number;
  now: number;
}

// draws the cursor, return true when something is still animating so the loop keeps going
export type Draw = (frame: CursorFrame) => boolean | void;

const hoverSelector = "a, button, input, textarea, [role='button'], .hoverable";

export const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(val, max));

// per frame easing made for 60fps, scaled by the frame time so 120hz screens feel the same
export const ease = (amount: number, dt: number) => 1 - Math.pow(1 - amount, dt / 16.67);

// one loop for everything, the cursor is moved by writing styles directly so react doesnt re-render on mouse move
export const useCursor = (props: BaseCursorProps, defaultDelay: number, draw: Draw) => {
  const {
    delay = defaultDelay,
    clickEffect,
    clickEffectColor = "white",
    clickEffectSize = 30,
    clickEffectDuration = 300,
    magnetEffect = false,
    magnetStrength = 20,
    magnetRange = 100,
    magnetClassName = "cursor-magnet",
    magnetType = "attract",
    overrideOpacity,
  } = props;

  const [visible, setVisible] = React.useState(false);

  const state = React.useRef({
    mouse: { x: -9999, y: -9999 },
    pos: { x: -9999, y: -9999 },
    magnet: { x: 0, y: 0 },
    moved: false,
    jumped: false,
    touchedAt: 0,
    hovering: false,
    pulledOver: null as Element | null,
    frame: 0,
    last: 0,
  }).current;

  // latest props for the loop, set after every render
  const config = React.useRef({
    alpha: 1,
    magnet: null as null | { strength: number; range: number; className: string; type: "attract" | "repel" },
    draw,
  });

  const loop = React.useRef({ wake: () => {} }).current;

  const getPosition = React.useCallback(() => {
    if (!config.current.magnet) return undefined;
    return { x: state.pos.x + state.magnet.x, y: state.pos.y + state.magnet.y };
  }, [state]);

  React.useEffect(() => {
    const s = state;

    const checkHover = (x: number, y: number) => {
      const el = document.elementFromPoint(x, y);
      s.hovering = Boolean(el?.closest(hoverSelector));
    };

    const tick = (now: number) => {
      s.frame = 0;
      const { alpha, magnet, draw } = config.current;
      const dt = s.last ? Math.min(Math.max(now - s.last, 1), 100) : 16.67;
      s.last = now;
      let busy = false;

      // follow the mouse
      const dx = s.mouse.x - s.pos.x;
      const dy = s.mouse.y - s.pos.y;
      if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
        s.pos.x = s.mouse.x;
        s.pos.y = s.mouse.y;
      } else {
        const k = ease(alpha, dt);
        s.pos.x += dx * k;
        s.pos.y += dy * k;
        busy = true;
      }

      const target = magnet && s.moved ? getMagnetOffset(s.pos.x, s.pos.y, magnet) : { x: 0, y: 0 };
      const mx = target.x - s.magnet.x;
      const my = target.y - s.magnet.y;
      if (Math.sqrt(mx * mx + my * my) < 0.5) {
        s.magnet = target;
      } else {
        const k = ease(0.15, dt);
        s.magnet = { x: s.magnet.x + mx * k, y: s.magnet.y + my * k };
        busy = true;
      }

      const x = s.pos.x + s.magnet.x;
      const y = s.pos.y + s.magnet.y;

      if (magnet && s.moved) {
        checkHover(x, y);
        const pulled = Math.abs(s.magnet.x) > 5 || Math.abs(s.magnet.y) > 5;
        const below = pulled ? document.elementFromPoint(x, y) : null;
        if (below !== s.pulledOver) {
          dispatchHover(s.pulledOver, below, x, y);
          s.pulledOver = below;
        }
      }

      const jumped = s.jumped;
      s.jumped = false;
      if (draw({ x, y, mouseX: s.mouse.x, mouseY: s.mouse.y, hovering: s.hovering, jumped, dt, now })) busy = true;

      if (busy) s.frame = requestAnimationFrame(tick);
      else s.last = 0;
    };

    loop.wake = () => {
      if (!s.frame) s.frame = requestAnimationFrame(tick);
    };

    const handleMouseMove = (e: MouseEvent) => {
      // touch screens fire a fake mousemove on tap, no cursor for those
      if (Date.now() - s.touchedAt < 1000) return;
      s.mouse = { x: e.clientX, y: e.clientY };
      // snap on the first move (and after coming back in the window) instead of flying in
      if (!s.moved) {
        s.moved = true;
        s.jumped = true;
        s.pos = { ...s.mouse };
        setVisible(true);
      }
      if (!config.current.magnet) checkHover(e.clientX, e.clientY);
      loop.wake();
    };

    // things move under the mouse while scrolling
    const handleScroll = () => {
      if (!s.moved) return;
      if (!config.current.magnet) checkHover(s.mouse.x, s.mouse.y);
      loop.wake();
    };

    // hide when the mouse leaves the window, otherwise it stays stuck at the edge
    const handleLeave = () => {
      s.moved = false;
      setVisible(false);
      if (s.pulledOver) {
        dispatchHover(s.pulledOver, null, s.pos.x, s.pos.y);
        s.pulledOver = null;
      }
    };

    const handleTouch = () => {
      s.touchedAt = Date.now();
      if (s.moved) handleLeave();
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchstart", handleTouch, { passive: true });
    window.addEventListener("scroll", handleScroll, { capture: true, passive: true });
    document.documentElement.addEventListener("mouseleave", handleLeave);
    loop.wake();

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("scroll", handleScroll, { capture: true });
      document.documentElement.removeEventListener("mouseleave", handleLeave);
      cancelAnimationFrame(s.frame);
      s.frame = 0;
      s.last = 0;
      loop.wake = () => {};
    };
  }, [state, loop]);

  React.useEffect(() => {
    checkProps(props);
    // only on mount, once is enough to notice
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // redraw with the new props after every render
  React.useEffect(() => {
    config.current = {
      alpha: delayToEase(delay),
      magnet: magnetEffect
        ? { strength: Math.max(0, magnetStrength), range: Math.max(0, magnetRange), className: magnetClassName, type: magnetType }
        : null,
      draw,
    };
    loop.wake();
  });

  // magnet turned off or unmounted, let go of the element it was pulling over
  React.useEffect(() => {
    if (!magnetEffect) return;
    return () => {
      const s = state;
      if (s.pulledOver) {
        dispatchHover(s.pulledOver, null, s.pos.x, s.pos.y);
        s.pulledOver = null;
      }
    };
  }, [magnetEffect, state]);

  // clicks go to the element the cursor is pulled over
  React.useEffect(() => {
    // only attract moves the click, with repel the cursor is pushed off the element
    if (!magnetEffect || magnetType !== "attract") return;

    const handleClick = (e: MouseEvent) => {
      // skip our own synthetic click, otherwise it catches itself forever
      if (!e.isTrusted) return;

      const { pos, magnet } = state;
      const finalX = pos.x + magnet.x;
      const finalY = pos.y + magnet.y;
      const elementBelow = document.elementFromPoint(finalX, finalY);

      if (elementBelow && (Math.abs(magnet.x) > 5 || Math.abs(magnet.y) > 5)) {
        e.preventDefault();
        e.stopPropagation();
        elementBelow.dispatchEvent(
          new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
            clientX: finalX,
            clientY: finalY,
            screenX: e.screenX + magnet.x,
            screenY: e.screenY + magnet.y,
          })
        );
      }
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [magnetEffect, magnetType, state]);

  useClickEffect(clickEffect, clickEffectColor, Math.max(0, clickEffectSize), Math.max(0, clickEffectDuration), getPosition);

  // override wins, otherwise hidden until the mouse moves
  return overrideOpacity !== undefined ? overrideOpacity : visible ? 1 : 0;
};

// delay (0-50) to how much of the way it moves each frame, 0 is instant
export const delayToEase = (delay: number) => Math.max(0.05, 1 - (clamp(delay, 0, 50) / 50) * 0.95);

// center an element on x, y (calc keeps it centered while the size animates)
export const place = (el: HTMLElement | null, x: number, y: number, scale?: number) => {
  if (!el) return;
  el.style.translate = `calc(${x}px - 50%) calc(${y}px - 50%)`;
  if (scale !== undefined) el.style.scale = String(scale);
};

export const baseCursorStyle: React.CSSProperties = {
  position: "fixed",
  left: 0,
  top: 0,
  // offscreen until the first frame is drawn
  translate: "-9999px -9999px",
  borderRadius: "50%",
  pointerEvents: "none",
  cursor: "none",
  transition: "scale 0.2s ease, opacity 0.3s ease",
  zIndex: 2147483647,
};
