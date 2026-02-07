import * as esbuild from "esbuild";

await esbuild.build({
  entryPoints: ["src/index.tsx"],
  bundle: true,
  outfile: "dist/bundle.js",
  minify: true,
  sourcemap: false,
  format: "esm",
  target: "es2020",
  loader: { ".tsx": "tsx", ".ts": "ts" },
  define: {
    "process.env.NODE_ENV": '"production"',
  },
});

console.log("Production build complete: dist/bundle.js");
