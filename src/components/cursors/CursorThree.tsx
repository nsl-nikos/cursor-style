import * as React from "react";
import type { CursorThreeProps } from "../../types/props";
import { useCursor, baseCursorStyle, place } from "../features/useCursor";

export const CursorThree = (props: CursorThreeProps) => {
  const { size: rawSize = 40, bgColor = "white", useMixBlendDifference = true, scaleOnHover = 1 } = props;
  const size = Math.max(0, rawSize);
  const scale = Math.max(0, scaleOnHover);
  const ref = React.useRef<HTMLDivElement>(null);

  const opacity = useCursor(props, 35, (f) => {
    place(ref.current, f.x, f.y, f.hovering ? scale : 1);
  });

  return (
    <div
      ref={ref}
      className="cursor"
      style={{
        ...baseCursorStyle,
        width: `${size}px`,
        height: `${size}px`,
        border: `2px solid ${bgColor}`,
        backgroundColor: "transparent",
        mixBlendMode: useMixBlendDifference ? "difference" : "normal",
        opacity,
      }}
    />
  );
};
