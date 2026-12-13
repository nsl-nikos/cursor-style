// @vitest-environment node
// checks the built package (dist) the way people install it, run `npm run build` first
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));

beforeAll(() => {
  if (!existsSync(join(root, "dist"))) throw new Error("no dist folder, run npm run build first");
});

describe("package", () => {
  it("import works", async () => {
    const mod = await import(pathToFileURL(join(root, pkg.exports["."].import.default)).href);
    expect(typeof mod.CustomCursor).toBe("function");
  });

  it("require works", () => {
    const mod = require(join(root, pkg.exports["."].require.default));
    expect(typeof mod.CustomCursor).toBe("function");
  });

  it("every file in exports exists", () => {
    const { import: esm, require: cjs } = pkg.exports["."];
    for (const file of [esm.types, esm.default, cjs.types, cjs.default, pkg.main, pkg.module, pkg.types]) {
      expect(existsSync(join(root, file)), file).toBe(true);
    }
  });

  it("sourcemaps carry the code (src isnt published)", () => {
    for (const file of [pkg.exports["."].import.default, pkg.exports["."].require.default]) {
      const map = JSON.parse(readFileSync(join(root, file + ".map"), "utf8"));
      expect(map.sourcesContent?.length).toBe(map.sources.length);
      expect(map.sourcesContent.every(Boolean)).toBe(true);
    }
  });

  it('keeps "use client" for next.js', () => {
    for (const file of [pkg.exports["."].import.default, pkg.exports["."].require.default]) {
      expect(readFileSync(join(root, file), "utf8").startsWith('"use client"')).toBe(true);
    }
  });
});

// the same app compiled with every typescript module setting people use
const app = `import { CustomCursor, type CustomCursorProps } from "cursor-style";

export const a = <CustomCursor type="one" size={50} clickEffect="pulse" />;
export const b = <CustomCursor type="six" baseSize={20} morphDuration={250} />;
// any number works, not just a fixed list
const size: number = 42.5;
export const g = <CustomCursor type="three" size={size} scaleOnHover={1.25} />;
// @ts-expect-error sizeDot is only for type two
export const c = <CustomCursor type="one" sizeDot={2} />;
// @ts-expect-error the types have to be real, not any
export const d: number = CustomCursor;
// props type for wrapping the cursor
export const e = (props: CustomCursorProps) => <CustomCursor {...props} />;
export const f: CustomCursorProps = { type: "two", sizeDot: 1 };
`;

const setups = {
  node10: { type: "commonjs", module: "commonjs", moduleResolution: "node10" },
  bundler: { type: "module", module: "esnext", moduleResolution: "bundler" },
  "node16 commonjs": { type: "commonjs", module: "node16", moduleResolution: "node16" },
  "node16 esm": { type: "module", module: "node16", moduleResolution: "node16" },
};

describe("typescript", () => {
  for (const [name, { type, module, moduleResolution }] of Object.entries(setups)) {
    it(name, () => {
      const dir = join(root, "test", ".consumer", name.replace(" ", "-"));
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(join(dir, "node_modules", "cursor-style"), { recursive: true });
      cpSync(join(root, "dist"), join(dir, "node_modules", "cursor-style", "dist"), { recursive: true });
      cpSync(join(root, "package.json"), join(dir, "node_modules", "cursor-style", "package.json"));
      writeFileSync(join(dir, "package.json"), JSON.stringify({ type }));
      writeFileSync(join(dir, "app.tsx"), app);
      writeFileSync(
        join(dir, "tsconfig.json"),
        JSON.stringify({
          compilerOptions: { module, moduleResolution, jsx: "react-jsx", strict: true, noEmit: true, skipLibCheck: true, types: [] },
          files: ["app.tsx"],
        })
      );

      try {
        execFileSync(process.execPath, [require.resolve("typescript/bin/tsc"), "-p", dir], { encoding: "utf8" });
      } catch (e) {
        throw new Error((e as { stdout?: string }).stdout || String(e));
      }
    });
  }
});
