import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  theme: create({
    fontBase: "Haffer, Arial, sans-serif",
    base: "light",
  }),
  matomo: {
    // TODO: enabled: process.env.NODE_ENV === "production",
    baseUrl: process.env.STORYBOOK_MATOMO_URL,
    siteId: process.env.STORYBOOK_MATOMO_SITE_ID,
    // TODO: disableCookies: true,
    // Pushed onto window._paq in manager-head.html until the addon exposes this.
  },
});
