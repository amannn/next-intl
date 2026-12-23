// Used when the plugin isn't set up or Turbopack finds none of its alias
// targets. Keep the message in sync with the one in `getNextConfig`.
export default function getConfig() {
  throw new Error(
    `[next-intl] Could not locate request configuration module.\n\nThis path is supported by default: ./(src/)i18n/request.{js,jsx,ts,tsx}\n\nAlternatively, you can specify a custom location in your Next.js config:\n\nconst withNextIntl = createNextIntlPlugin(\n  './path/to/i18n/request.tsx'\n);\n\nSee https://next-intl.dev/docs/getting-started/app-router`
  );
}
