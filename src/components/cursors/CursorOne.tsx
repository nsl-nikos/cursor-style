import * as React from "react";
import type { CursorOneProps } from "../../types/props";
import { useCursor, baseCursorStyle, place } from "../features/useCursor";

export const CursorOne = (props: CursorOneProps) => {
  const { size: rawSize = 50, bgColor = "white", useMixBlendDifference = true, scaleOnHover = 1.9 } = props;
  const size = Math.max(0, rawSize);
  const scale = Math.max(0, scaleOnHover);
  const ref = React.useRef<HTMLDivElement>(null);

  const opacity = useCursor(props, 30, (f) => {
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
        backgroundColor: bgColor,
        mixBlendMode: useMixBlendDifference ? "difference" : "normal",
        opacity,
      }}
    />
  );
};
