import * as React from "react";
import type { CustomCursorProps } from "../types/props";
import { CursorOne } from "./cursors/CursorOne";
import { CursorTwo } from "./cursors/CursorTwo";
import { CursorThree } from "./cursors/CursorThree";
import { CursorFour } from "./cursors/CursorFour";
import { CursorFive } from "./cursors/CursorFive";
import { CursorSix } from "./cursors/CursorSix";

// each type is its own component, so switching type remounts it cleanly
export const CustomCursor: React.FC<CustomCursorProps> = (props) => {
  switch (props.type) {
    case "one":
      return <CursorOne {...props} />;
    case "two":
      return <CursorTwo {...props} />;
    case "three":
      return <CursorThree {...props} />;
    case "four":
      return <CursorFour {...props} />;
    case "five":
      return <CursorFive {...props} />;
    case "six":
      return <CursorSix {...props} />;
    default:
      return null;
  }
};

export default CustomCursor;
