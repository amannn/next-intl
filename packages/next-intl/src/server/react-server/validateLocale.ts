export default function validateLocale(locale: string) {
  try {
    const constructed = new Intl.Locale(locale);
    // Node.js 26 returns `und` as the language, previously `undefined`
    // (https://issues.chromium.org/issues/334251989)
    if (!constructed.language || constructed.language === 'und') {
      throw new Error('Language is required');
    }
  } catch {
    console.error(
      `An invalid locale was provided: "${locale}"\nPlease ensure you're using a valid Unicode locale identifier (e.g. "en-US").`
    );
  }
}
