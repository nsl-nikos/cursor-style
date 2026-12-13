import * as React from "react";
import type { CursorSixProps } from "../../types/props";
import { useCursor, baseCursorStyle, clamp, hoverScale, place } from "../features/useCursor";

const morphSelector = "button, a, input, textarea, select, [role='button'], [tabindex]:not([tabindex='-1']), .hoverable, [data-cursor-hover]";
const morphEasing = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
const demorphEasing = "cubic-bezier(0.33, 1, 0.68, 1)"; // Bounce easing for de-morph

export const CursorSix = (props: CursorSixProps) => {
  const {
    baseSize: rawBaseSize = 2,
    bgColor = "white",
    morphDuration: rawMorphDuration = 20,
    useMixBlendDifference = true,
    scaleOnHover = 0,
  } = props;

  const baseSize = clamp(rawBaseSize, 0, 100, 10);
  const morphDuration = clamp(rawMorphDuration, 0, 100, 10);
  const scale = hoverScale(scaleOnHover);
  const ref = React.useRef<HTMLDivElement>(null);

  // the element the cursor wraps around, null when its a circle
  const [morph, setMorph] = React.useState<{ width: number; height: number; borderRadius: string; x: number; y: number } | null>(null);
  const [isTransitioningMorph, setIsTransitioningMorph] = React.useState(false);
  const morphTransitionTimeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const morphedElementRef = React.useRef<HTMLElement | null>(null);

  const opacity = useCursor(props, 25, (f) => {
    place(ref.current, morph ? morph.x : f.x, morph ? morph.y : f.y, f.hovering ? scale : 1);
  });

  React.useEffect(() => {
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Ignore cursor element itself and body/html
      if (target.classList.contains('cursor') ||
          target === document.body ||
          target === document.documentElement) {
        return;
      }

      // closest so icons/text inside a button still morph to the button
      const morphTarget = target.closest(morphSelector) as HTMLElement | null;
      if (!morphTarget) {
        return;
      }

      const rect = morphTarget.getBoundingClientRect();

      // Clear any pending de-morph transition
      if (morphTransitionTimeoutRef.current) {
        clearTimeout(morphTransitionTimeoutRef.current);
        morphTransitionTimeoutRef.current = null;
      }
      setIsTransitioningMorph(false);

      // Morph to exact element dimensions, centered on it
      morphedElementRef.current = morphTarget;
      setMorph({
        width: rect.width,
        height: rect.height,
        borderRadius: window.getComputedStyle(morphTarget).borderRadius || "0px",
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      });
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      const morphed = morphedElementRef.current;
      const related = e.relatedTarget as Node | null;

      // Only de-morph when the mouse actually leaves the morphed element (not just into a child)
      if (morphed && morphed.contains(target) && !(related && morphed.contains(related))) {
        morphedElementRef.current = null;
        setMorph(null);

        // back to a circle, following the mouse with a bounce
        setIsTransitioningMorph(true);
        morphTransitionTimeoutRef.current = setTimeout(() => {
          setIsTransitioningMorph(false);
          morphTransitionTimeoutRef.current = null;
        }, morphDuration);
      }
    };

    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);

    return () => {
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      if (morphTransitionTimeoutRef.current) {
        clearTimeout(morphTransitionTimeoutRef.current);
      }
    };
  }, [morphDuration]);

  // Dynamic transition based on state
  const getTransitionValue = () => {
    if (morph) {
      return `translate ${morphDuration}ms ${morphEasing}, width ${morphDuration}ms ${morphEasing}, height ${morphDuration}ms ${morphEasing}, border-radius ${morphDuration}ms ${morphEasing}, scale 0.2s ease, opacity 0.3s ease`;
    } else if (isTransitioningMorph) {
      // De-morphing: faster position transition with bounce, smooth size/shape
      const positionDuration = morphDuration * 0.6;
      return `translate ${positionDuration}ms ${demorphEasing}, width ${morphDuration}ms ${morphEasing}, height ${morphDuration}ms ${morphEasing}, border-radius ${morphDuration}ms ${morphEasing}, scale 0.2s ease, opacity 0.3s ease`;
    }
    // Normal state: no transition (follows cursor instantly)
    return "scale 0.2s ease, opacity 0.3s ease";
  };

  return (
    <div
      ref={ref}
      className="cursor"
      style={{
        ...baseCursorStyle,
        width: `${morph ? morph.width : baseSize}px`,
        height: `${morph ? morph.height : baseSize}px`,
        backgroundColor: "transparent",
        outline: `2px solid ${bgColor}`,
        outlineOffset: "-2px",
        borderRadius: morph ? morph.borderRadius : "50%",
        mixBlendMode: useMixBlendDifference ? "difference" : "normal",
        opacity,
        transition: getTransitionValue(),
      }}
    />
  );
};
