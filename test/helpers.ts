import * as React from "react";
import { createRoot, type Root } from "react-dom/client";

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const move = (x: number, y: number) =>
  window.dispatchEvent(new MouseEvent("mousemove", { clientX: x, clientY: y }));

export const cursor = () => document.querySelector(".cursor") as HTMLElement;

let roots: Root[] = [];

export const mount = (el: React.ReactElement) => {
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  root.render(el);
  roots.push(root);
  return root;
};

export const cleanup = () => {
  roots.forEach((r) => r.unmount());
  roots = [];
  document.body.innerHTML = "";
};

// jsdom has no layout, so give elements a fake position
export const rect = (el: Element, left: number, top: number, width: number, height: number) => {
  el.getBoundingClientRect = () =>
    ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON() {} }) as DOMRect;
};

// what the browser fires when the mouse goes from one element to another
export const hover = (from: Element | null, to: Element | null) => {
  const ev = (type: string, target: Element, related: Element | null) =>
    target.dispatchEvent(
      new MouseEvent(type, { bubbles: type === "mouseover" || type === "mouseout", relatedTarget: related, clientX: 200, clientY: 200 })
    );
  if (from) {
    ev("mouseout", from, to);
    ev("mouseleave", from, to);
  }
  if (to) {
    ev("mouseover", to, from);
    ev("mouseenter", to, from);
  }
};

// where the loop put an element (reads the px values out of translate)
export const pos = (el: HTMLElement) => {
  const [x, y] = (el.style.translate.match(/-?[\d.]+(?:e-?\d+)?px/g) || []).map(parseFloat);
  return { x: Math.round(x), y: Math.round(y) };
};
