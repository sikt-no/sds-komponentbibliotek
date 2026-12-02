import logoUrl from "@sikt/sd3-sikt-logo/Logo.svg?url";
import { viteStaticCopy } from "vite-plugin-static-copy";

export const icons = [
  { src: "node_modules/@sikt/sd3-sikt-logo/Favicon-*.png", dest: "icons" },
  { src: require.resolve("@sikt/sd3-sikt-logo/Favicon-Dark.svg") },
];
