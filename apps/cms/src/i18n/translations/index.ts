/** Translation files bundled into the CMS build (see tools/i18n-export.mts and import.ts). */
import type { Target } from '../locales'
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
import zhStrings from './zh/strings.json'
import zhTemples from './zh/temples.json'
import zhCategories from './zh/categories.json'
import zhEvents from './zh/events.json'
import zhTours from './zh/tours.json'
import zhDestinations from './zh/destinations.json'
import koStrings from './ko/strings.json'
import koTemples from './ko/temples.json'
import koCategories from './ko/categories.json'
import koEvents from './ko/events.json'
import koTours from './ko/tours.json'
import koDestinations from './ko/destinations.json'
import jaStrings from './ja/strings.json'
import jaTemples from './ja/temples.json'
import jaCategories from './ja/categories.json'
import jaEvents from './ja/events.json'
import jaTours from './ja/tours.json'
import jaDestinations from './ja/destinations.json'
import deStrings from './de/strings.json'
import deTemples from './de/temples.json'
import deCategories from './de/categories.json'
import deEvents from './de/events.json'
import deTours from './de/tours.json'
import deDestinations from './de/destinations.json'
import ruStrings from './ru/strings.json'
import ruTemples from './ru/temples.json'
import ruCategories from './ru/categories.json'
import ruEvents from './ru/events.json'
import ruTours from './ru/tours.json'
import ruDestinations from './ru/destinations.json'
import esStrings from './es/strings.json'
import esTemples from './es/temples.json'
import esCategories from './es/categories.json'
import esEvents from './es/events.json'
import esTours from './es/tours.json'
import esDestinations from './es/destinations.json'

export const files: Record<Target, Record<string, unknown>> = {
  id: { strings: idStrings, temples: idTemples, categories: idCategories, events: idEvents, tours: idTours, destinations: idDestinations },
  fr: { strings: frStrings, temples: frTemples, categories: frCategories, events: frEvents, tours: frTours, destinations: frDestinations },
  zh: { strings: zhStrings, temples: zhTemples, categories: zhCategories, events: zhEvents, tours: zhTours, destinations: zhDestinations },
  ko: { strings: koStrings, temples: koTemples, categories: koCategories, events: koEvents, tours: koTours, destinations: koDestinations },
  ja: { strings: jaStrings, temples: jaTemples, categories: jaCategories, events: jaEvents, tours: jaTours, destinations: jaDestinations },
  de: { strings: deStrings, temples: deTemples, categories: deCategories, events: deEvents, tours: deTours, destinations: deDestinations },
  ru: { strings: ruStrings, temples: ruTemples, categories: ruCategories, events: ruEvents, tours: ruTours, destinations: ruDestinations },
  es: { strings: esStrings, temples: esTemples, categories: esCategories, events: esEvents, tours: esTours, destinations: esDestinations },
}
