import logoUrl from "@sikt/sds-logo/Logo.svg?url";
import { viteStaticCopy } from "vite-plugin-static-copy";

export const icons = [
  { src: "node_modules/@sikt/sds-logo/Favicon-*.png", dest: "icons" },
  { src: require.resolve("@sikt/sds-logo/Favicon-Dark.svg") },
];
