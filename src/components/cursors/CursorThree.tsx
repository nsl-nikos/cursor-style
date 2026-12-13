import * as React from "react";
import type { CursorThreeProps } from "../../types/props";
import { useCursor, baseCursorStyle, clamp, hoverScale, place } from "../features/useCursor";

export const CursorThree = (props: CursorThreeProps) => {
  const { size: rawSize = 4, bgColor = "white", useMixBlendDifference = true, scaleOnHover = 0 } = props;
  const size = clamp(rawSize, 0, 100, 10);
  const scale = hoverScale(scaleOnHover);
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
