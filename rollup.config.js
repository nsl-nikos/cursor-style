import resolve from "@rollup/plugin-node-resolve";
import commonjs from "@rollup/plugin-commonjs";
import typescript from "@rollup/plugin-typescript";
import dts from "rollup-plugin-dts";
import terser from "@rollup/plugin-terser";
import peerDepsExternal from "rollup-plugin-peer-deps-external";
// import postcss from 'rollup-plugin-postcss';

const packageJson = require("./package.json");

export default [
  {
    input: "src/index.ts",
    output: [
      {
        file: packageJson.main, // CommonJS version
        format: "cjs",
        sourcemap: true,
        banner: '"use client";', // for next.js app router
      },
      {
        file: packageJson.module, // ES module version
        format: "esm",
        sourcemap: true,
        banner: '"use client";',
      },
    ],
    plugins: [
      peerDepsExternal(),
      resolve({
        browser: true, // Adjust if targeting node environment
      }),
      commonjs({
        include: /node_modules/, // Convert CommonJS modules in node_modules to ES6
      }),
      // src isnt published, so the sourcemaps carry the code
      // d.ts files come from rollup-plugin-dts below, not from here
      typescript({ tsconfig: "./tsconfig.json", inlineSources: true, declaration: false, declarationDir: undefined, emitDeclarationOnly: false }),
      terser({ compress: { directives: false } }), // keep "use client"
    ],
  },
  {
    input: "src/index.ts",
    output: [
      { file: "dist/index.d.ts", format: "esm" },
      { file: "dist/index.d.cts", format: "esm" }, // types for require()
    ],
    plugins: [dts.default()],
  },
];
