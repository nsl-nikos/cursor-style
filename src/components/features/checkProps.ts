// 2.0 moved to px and ms, warn once (dev only) when a value still looks like the old 1.x scale
let dev = false;
try {
  // @ts-ignore the bundler replaces this, without one it throws and stays off
  dev = process.env.NODE_ENV !== "production";
} catch {}

const warned = new Set<string>();

// props that were multiplied internally in 1.x, and what the old value is worth now
const scaled: Record<string, [unit: string, times: number, below: number]> = {
  size: ["px", 10, 10],
  sizeOutline: ["px", 10, 10],
  baseSize: ["px", 10, 10],
  imageSize: ["px", 10, 10],
  magnetRange: ["px", 10, 10],
  magnetStrength: ["px", 10, 10],
  clickEffectSize: ["px", 20, 10],
  clickEffectDuration: ["ms", 10, 50],
  imageFadeDuration: ["ms", 10, 50],
  morphDuration: ["ms", 10, 50],
};

const warn = (name: string, message: string) => {
  if (warned.has(name)) return;
  warned.add(name);
  console.warn(`cursor-style: ${message}`);
};

export const checkProps = (props: object) => {
  if (!dev) return;
  const values = props as Record<string, unknown>;

  for (const [name, [unit, times, below]] of Object.entries(scaled)) {
    const v = values[name];
    if (typeof v === "number" && v > 0 && v < below) {
      warn(name, `${name} is in ${unit} since 2.0 (got ${v}, the 1.x ${v} is ${v * times} now)`);
    }
  }

  const scale = values.scaleOnHover;
  if (typeof scale === "number" && scale < 0) {
    warn("scaleOnHover", `scaleOnHover is a multiplier since 2.0 (got ${scale}, 1 is no change, 0.5 is half)`);
  }
};
