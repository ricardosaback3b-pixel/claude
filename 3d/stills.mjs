import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "path";
const [,, comp, outPrefix, framesArg, scale = "0.5"] = process.argv;
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable: "/usr/bin/google-chrome", chromiumOptions: { gl: "swangle" } });
for (const f of framesArg.split(",").map(Number)) {
  await renderStill({ composition, serveUrl, frame: f, output: `${outPrefix}${String(f).padStart(5, "0")}.png`, scale: Number(scale), browserExecutable: "/usr/bin/google-chrome", chromiumOptions: { gl: "swangle" } });
  console.log("ok", f);
}
