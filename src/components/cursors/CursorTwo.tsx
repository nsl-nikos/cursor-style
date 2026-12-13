import * as React from "react";
import type { CursorTwoProps } from "../../types/props";
import { useCursor, baseCursorStyle, clamp, hoverScale, place } from "../features/useCursor";

export const CursorTwo = (props: CursorTwoProps) => {
  const {
    sizeDot: rawSizeDot = 1,
    sizeOutline: rawSizeOutline = 4,
    bgColorDot = "white",
    bgColorOutline = "white",
    useMixBlendDifference = true,
    scaleOnHover = 0.5,
  } = props;
  const sizeDot = clamp(rawSizeDot, 0, 100, 10);
  const sizeOutline = clamp(rawSizeOutline, 0, 100, 10);
  const scale = hoverScale(scaleOnHover);
  const mixBlendMode = useMixBlendDifference ? "difference" : "normal";
  const dot = React.useRef<HTMLDivElement>(null);
  const outline = React.useRef<HTMLDivElement>(null);

  // dot stays on the mouse, outline follows with the delay
  const opacity = useCursor(props, 40, (f) => {
    const s = f.hovering ? scale : 1;
    place(dot.current, f.mouseX, f.mouseY, s);
    place(outline.current, f.x, f.y, s);
  });

  return (
    <>
      <div
        ref={dot}
        className="cursor"
        style={{
          ...baseCursorStyle,
          width: `${sizeDot}px`,
          height: `${sizeDot}px`,
          backgroundColor: bgColorDot,
          mixBlendMode,
          opacity,
        }}
      />
      <div
        ref={outline}
        className="cursor"
        style={{
          ...baseCursorStyle,
          width: `${sizeOutline}px`,
          height: `${sizeOutline}px`,
          border: `2px solid ${bgColorOutline}`,
          backgroundColor: "transparent",
          mixBlendMode,
          opacity,
          // dot on top
          zIndex: 2147483646,
        }}
      />
    </>
  );
};
