import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineMain } from "@storybook/react-vite/node";
import { Features } from "lightningcss";

const __dirname = dirname(fileURLToPath(import.meta.url));

const config = defineMain({
  framework: getAbsolutePath("@storybook/react-vite"),
  stories: [
    "../stories/**/*.mdx",
    "../../../packages/**/stories/**/*.mdx",
    "../../../packages/**/stories/*.stories.@(js|jsx|ts|tsx)",
  ],
  staticDirs: ["../static"],
  typescript: {
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      tsconfigPath: resolve(__dirname, "../../../tsconfig.json"),
      exclude: ["**/icons/build/**", "**/.storybook/**"],
      include: [resolve(__dirname, "../../../packages/**/*.tsx")],
      // Without this, docgen returns bare type names ("ButtonSize | undefined") which
      // Storybook maps to type "other", causing mapArgsToTypes to drop URL args like
      // args=size:small. With true, docgen produces enum values, Storybook's parseLiteral
      // strips the TS string-literal quotes, and URL args pass validation correctly.
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
    },
  },
  addons: [
    {
      name: getAbsolutePath("@storybook/addon-docs"),
      options: { transcludeMarkdown: true },
    },
    getAbsolutePath("@whitespace/storybook-addon-html"),
    getAbsolutePath("@storybook/addon-mcp"),
    getAbsolutePath("@storybook-community/storybook-addon-matomo"),
  ],
  core: {
    disableTelemetry: true,
  },
  viteFinal: async (config) => {
    type PluginOption = NonNullable<typeof config.plugins>[number];
    const { default: svgr } = await import("vite-plugin-svgr");
    config.plugins = [
      svgr({ include: "**/*.svg" }),
      ...(config.plugins ?? []),
    ].filter((p): p is PluginOption => p != null);
    config.css = {
      lightningcss: {
        exclude: Features.LightDark,
      },
    };
    return config;
  },
  features: {
    // ponytail: server docgen (SB11 default) validates URL args before prop types load,
    // so Playwright's `&args=variant:x` gets dropped. Builder docgen is removed in SB12:
    // before then, declare argTypes in stories or find SB's replacement.
    docgenServer: false,
    componentsManifest: true,
  },
  storySorts: [
    {
      order: [
        "Readme",
        "*",
        "SD3",
        [
          "Readme",
          "Design System",
          "Migration from SDS",
          ["Readme", "*", ["Readme", "Changelog"]],
          "Design Tokens",
          ["Readme", "Changelog", "Color", "Typography", "Size", "*"],
          "Sikt Logo",
          ["Readme", "Changelog"],
          "Icons",
          "*",
          ["Readme", "Changelog"],
        ],
        "SDS",
        [
          "Readme",
          "Tokens",
          ["Readme", "Changelog", "Size", "Layout", "Color", "Typography", "*"],
          "Core",
          "Logo",
          "Icons",
          ["Readme", "Changelog", "Typography", "Grid", "*"],
          "*",
          ["*", ["Readme", "Changelog"]],
          "Utils",
          "Config",
        ],
      ],
    },
  ],
});

export default config;

/**
 * This function is used to resolve the absolute path of a package.
 * It is needed in projects that are set up within a monorepo.
 */
function getAbsolutePath(value: string): string {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
