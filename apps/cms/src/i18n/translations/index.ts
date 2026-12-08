/** Translation files bundled into the CMS build (see tools/i18n-export.mts and import.ts). */
import idStrings from './id/strings.json'
import idTemples from './id/temples.json'
import idCategories from './id/categories.json'
import idEvents from './id/events.json'
import idTours from './id/tours.json'
import idDestinations from './id/destinations.json'
import frStrings from './fr/strings.json'
import frTemples from './fr/temples.json'
import frCategories from './fr/categories.json'
import frEvents from './fr/events.json'
import frTours from './fr/tours.json'
import frDestinations from './fr/destinations.json'

export const files: Record<'id' | 'fr', Record<string, unknown>> = {
  id: { strings: idStrings, temples: idTemples, categories: idCategories, events: idEvents, tours: idTours, destinations: idDestinations },
  fr: { strings: frStrings, temples: frTemples, categories: frCategories, events: frEvents, tours: frTours, destinations: frDestinations },
}
