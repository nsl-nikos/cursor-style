import * as React from "react";
import type { CursorTwoProps } from "../../types/props";
import { useCursor, baseCursorStyle, place } from "../features/useCursor";

export const CursorTwo = (props: CursorTwoProps) => {
  const {
    sizeDot: rawSizeDot = 10,
    sizeOutline: rawSizeOutline = 40,
    bgColorDot = "white",
    bgColorOutline = "white",
    useMixBlendDifference = true,
    scaleOnHover = 1.45,
  } = props;
  const sizeDot = Math.max(0, rawSizeDot);
  const sizeOutline = Math.max(0, rawSizeOutline);
  const scale = Math.max(0, scaleOnHover);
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
