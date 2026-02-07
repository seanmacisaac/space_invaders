import * as esbuild from "esbuild";

const ctx = await esbuild.context({
  entryPoints: ["src/index.tsx"],
  bundle: true,
  outfile: "public/bundle.js",
  sourcemap: true,
  format: "esm",
  target: "es2020",
  loader: { ".tsx": "tsx", ".ts": "ts", ".css": "css" },
  define: {
    "process.env.NODE_ENV": '"development"',
  },
});

await ctx.watch();

await ctx.serve({
  servedir: "public",
  port: 3000,
});

console.log("Dev server running at http://localhost:3000");
