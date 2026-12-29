import { preload } from "react-dom";
import "./fonts.css";

// The font files are in public/fonts, their CSS in fonts.css. The classes set the --font-* variables.
// Font variables sit on <html>: the tokens live on :root and read them from there (see app/globals.css).
// Space Grotesk for names and reading, Space Mono for the catalogue labels.
export const display = {
  variable: "ff-display",
  preload: ["/fonts/space-grotesk-latin.a0d054c4.woff2"],
};

export const mono = {
  variable: "ff-mono",
  preload: [
    "/fonts/space-mono-700-latin.af7cf6d2.woff2",
    "/fonts/space-mono-400-latin.e0c8e616.woff2",
  ],
};

/** Asks for the main files before the CSS is read. Call it in the layout with the fonts the page uses. */
export function preloadFonts(...fonts: { readonly preload: readonly string[] }[]) {
  for (const href of fonts.flatMap((font) => font.preload)) {
    preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
}
