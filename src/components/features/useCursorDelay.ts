import { useRef, useEffect, useState } from "react";

interface Position {
  x: number;
  y: number;
}

export const useCursorDelay = (delay: number = 0, initialPosition: Position) => {
  const [position, setPosition] = useState<Position>(initialPosition);
  const frame = useRef<number>(0);
  const targetPosition = useRef<Position>(initialPosition);
  const hasMoved = useRef(false);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      targetPosition.current = { x: event.clientX, y: event.clientY };
      // snap on the first move instead of flying in from the initial position
      if (delay === 0 || !hasMoved.current) {
        hasMoved.current = true;
        setPosition(targetPosition.current);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [delay]);

  useEffect(() => {
    if (delay === 0) return;

    const updatePosition = () => {
      // Map delay (0-50) to smooth interpolation factor (1.0 to 0.05)
      // Higher delay = slower following = lower alpha
      const alpha = Math.max(0.05, 1 - (delay / 50) * 0.95);

      if (hasMoved.current) {
        setPosition((prev) => {
          const target = targetPosition.current;
          // settled, return the same object so it stops re-rendering while idle
          if (Math.abs(target.x - prev.x) < 0.1 && Math.abs(target.y - prev.y) < 0.1) {
            return prev.x === target.x && prev.y === target.y ? prev : target;
          }
          return {
            x: (1 - alpha) * prev.x + alpha * target.x,
            y: (1 - alpha) * prev.y + alpha * target.y,
          };
        });
      }
      frame.current = requestAnimationFrame(updatePosition);
    };

    frame.current = requestAnimationFrame(updatePosition);
    return () => cancelAnimationFrame(frame.current);
  }, [delay]);

  return { position };
};