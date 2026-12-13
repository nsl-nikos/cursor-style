import * as React from "react";
import type { CursorFourProps } from "../../types/props";
import { useCursor, baseCursorStyle, clamp, place } from "../features/useCursor";

export const CursorFour = (props: CursorFourProps) => {
  const {
    lineColor = "white",
    lineThickness: rawLineThickness = 2,
    lineLength: rawLineLength = 30,
    rotateAnimation = false,
    tiltEffect = true,
    tiltIntensity: rawTiltIntensity = 20,
    hoverTransform = true,
    useMixBlendDifference = true,
    scaleOnHover = 1.9,
  } = props;

  const lineThickness = Math.max(0, rawLineThickness);
  const lineLength = Math.max(0, rawLineLength);
  const tiltIntensity = clamp(rawTiltIntensity, 0, 100);
  const scale = Math.max(0, scaleOnHover);
  const vertical = React.useRef<HTMLDivElement>(null);
  const horizontal = React.useRef<HTMLDivElement>(null);
  const tilt = React.useRef({ angle: 0, x: NaN, y: NaN, movedAt: 0 }).current;

  const opacity = useCursor(props, 20, (f) => {
    let busy = false;

    if (tiltEffect) {
      const dx = f.x - tilt.x;
      const dy = f.y - tilt.y;
      // skip jumps (first move, coming back in the window), only real movement tilts
      if (!f.jumped && (Math.abs(dx) > 0.1 || Math.abs(dy) > 0.1)) {
        tilt.angle = Math.atan2(dy, dx) * (180 / Math.PI);
        tilt.movedAt = f.now;
      }
      tilt.x = f.x;
      tilt.y = f.y;
      // back to 0 once the mouse stops
      if (f.now - tilt.movedAt > 150) tilt.angle = 0;
      else busy = true;
    }

    const rotate = hoverTransform && f.hovering ? 45 : tiltEffect ? tilt.angle * (tiltIntensity / 100) : 0;

    for (const el of [vertical.current, horizontal.current]) {
      place(el, f.x, f.y, f.hovering ? scale : 1);
      // the rotate animation owns rotate when its on
      if (el && !rotateAnimation) el.style.rotate = `${rotate}deg`;
    }
    return busy;
  });

  React.useEffect(() => {
    if (!rotateAnimation) return;
    const style = document.createElement("style");
    style.textContent = `
      @keyframes crosshair-rotate {
        from { rotate: 0deg; }
        to { rotate: 360deg; }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, [rotateAnimation]);

  const lineStyle: React.CSSProperties = {
    ...baseCursorStyle,
    backgroundColor: lineColor,
    borderRadius: "0",
    mixBlendMode: useMixBlendDifference ? "difference" : "normal",
    opacity,
    transition: rotateAnimation
      ? "scale 0.2s ease, opacity 0.3s ease"
      : tiltEffect || hoverTransform
        ? "scale 0.3s ease-out, rotate 0.3s ease-out, opacity 0.3s ease"
        : baseCursorStyle.transition,
    animation: rotateAnimation ? "crosshair-rotate 2s linear infinite" : undefined,
  };

  return (
    <>
      <div ref={vertical} className="cursor" style={{ ...lineStyle, width: `${lineThickness}px`, height: `${lineLength}px` }} />
      <div ref={horizontal} className="cursor" style={{ ...lineStyle, width: `${lineLength}px`, height: `${lineThickness}px` }} />
    </>
  );
};
