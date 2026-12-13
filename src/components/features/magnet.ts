export interface MagnetOptions {
  strength: number;
  range: number;
  className: string;
  type: "attract" | "repel";
}

// how far the magnet elements pull (or push) the cursor from x, y
export const getMagnetOffset = (x: number, y: number, { strength, range, className, type }: MagnetOptions) => {
  const magnetElements = document.querySelectorAll(`.${className}`);
  let totalForceX = 0;
  let totalForceY = 0;
  let closestDistance = Infinity;
  let strongestForce = { x: 0, y: 0 };

  magnetElements.forEach((element) => {
    const rect = element.getBoundingClientRect();
    const centerX = rect.left + rect.width * 0.5;
    const centerY = rect.top + rect.height * 0.5;

    const clampedX = Math.max(rect.left, Math.min(x, rect.right));
    const clampedY = Math.max(rect.top, Math.min(y, rect.bottom));
    const dx = x - clampedX;
    const dy = y - clampedY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance <= range) {
      const deltaX = centerX - x;
      const deltaY = centerY - y;
      const centerDist = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

      if (centerDist > 0) {
        const normalizedDist = distance / range;
        const falloff = (1 - normalizedDist) ** 2;
        const force = (type === "attract" ? strength : -strength) * falloff;

        const forceX = (deltaX / centerDist) * force;
        const forceY = (deltaY / centerDist) * force;

        if (distance < closestDistance) {
          closestDistance = distance;
          strongestForce = { x: forceX * 1.5, y: forceY * 1.5 };
        }

        totalForceX += forceX;
        totalForceY += forceY;
      }
    }
  });

  const blend = closestDistance < range * 0.3 ? 0.7 : 0.3;
  const finalX = totalForceX * (1 - blend) + strongestForce.x * blend;
  const finalY = totalForceY * (1 - blend) + strongestForce.y * blend;

  const max = 60;
  return { x: max * Math.tanh(finalX / max), y: max * Math.tanh(finalY / max) };
};

const createMouseEvent = (type: string, x: number, y: number, relatedTarget?: Element | null) =>
  new MouseEvent(type, { bubbles: type !== "mouseleave" && type !== "mouseenter", cancelable: true, clientX: x, clientY: y, relatedTarget });

// fire the hover events the page would get if the real mouse was where the magnet pulled the cursor
export const dispatchHover = (from: Element | null, to: Element | null, x: number, y: number) => {
  if (from) {
    from.dispatchEvent(createMouseEvent("mouseout", x, y, to));
    from.dispatchEvent(createMouseEvent("mouseleave", x, y, to));
  }
  if (to) {
    to.dispatchEvent(createMouseEvent("mouseenter", x, y, from));
    to.dispatchEvent(createMouseEvent("mouseover", x, y, from));
  }
};
