/// <reference types="astro/client" />
declare namespace App {
  interface Locals {
    /** Set by the middleware for /id/ and /fr/ requests. */
    lang?: import('./lib/i18n').Locale
  }
}
