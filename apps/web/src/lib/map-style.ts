/**
 * Shared client-side MapLibre helpers:
 * - Free, cookieless OpenFreeMap vector style with subtle Bali Day paper/sand tinting
 * - Realistic Bali drive-time helper (matching planner.ts's base-to-region matrix)
 */
import type { Map as MapLibreMap } from 'maplibre-gl'
import type { MapRegion } from './geo'
import type { Base } from './planner'

export const MAP_STYLE_URL = 'https://tiles.openfreemap.org/styles/positron'

export const BALI_MAX_BOUNDS: [[number, number], [number, number]] = [
  [113.8, -9.45],
  [116.4, -7.65],
]

export const BALI_FIT_BOUNDS: [[number, number], [number, number]] = [
  [114.42, -8.88],
  [115.72, -8.06],
]

/** Harmonize OpenFreeMap Positron layers with Bali Day's warm paper & coastal palette. */
export function applyEditorialTint(map: MapLibreMap): void {
  const style = map.getStyle()
  if (!style?.layers) return
  for (const layer of style.layers) {
    try {
      if (layer.type === 'background') {
        map.setPaintProperty(layer.id, 'background-color', '#f4f0e8')
      } else if (layer.id.includes('water') && layer.type === 'fill') {
        map.setPaintProperty(layer.id, 'fill-color', '#dce6e8')
      } else if ((layer.id.includes('park') || layer.id.includes('wood') || layer.id.includes('forest')) && layer.type === 'fill') {
        map.setPaintProperty(layer.id, 'fill-color', '#e4ece0')
      }
    } catch {
      // Ignore layers whose paint properties differ across style updates.
    }
  }
}

const REGIONS: MapRegion[] = ['south', 'bukit', 'sanur', 'ubud', 'batur', 'bedugul', 'north', 'east', 'klungkung', 'west', 'penida']
const DRIVE_MATRIX: Record<Base, number[]> = {
  ubud: [1.25, 1.5, 0.75, 0.25, 1, 1.5, 2.25, 1.75, 0.75, 1.25, 1.75],
  seminyak: [0.25, 0.75, 0.6, 1.25, 2.25, 1.5, 3, 2.5, 1.5, 0.75, 1.75],
  uluwatu: [0.75, 0.25, 0.75, 1.5, 2.5, 2.25, 3.5, 2.75, 1.75, 1.25, 1.75],
  'nusa-dua': [0.5, 0.4, 0.5, 1.25, 2.25, 2, 3.25, 2.5, 1.25, 1.25, 1.5],
  sanur: [0.5, 0.75, 0.15, 0.75, 1.75, 1.75, 3, 2, 0.75, 1.25, 0.75],
  amed: [2.5, 2.75, 2, 1.75, 1.75, 2.75, 2.5, 0.5, 1.25, 2.75, 2.5],
  lovina: [2.75, 3.25, 2.75, 2.25, 1.5, 1, 0.5, 2.5, 2.5, 2.25, 3.25],
  munduk: [2, 2.5, 2, 1.75, 2, 0.5, 1, 3, 2.25, 1.5, 2.75],
}

export function estimateDriveHours(base: Base, region: MapRegion): number {
  const idx = REGIONS.indexOf(region)
  return idx >= 0 ? DRIVE_MATRIX[base][idx] : 1.5
}

export function formatDrive(hours: number): string {
  const mins = Math.round(hours * 4) * 15
  if (hours < 0.4) return 'nearby'
  if (mins < 60) return `~${mins} min`
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return m ? `~${h} h ${m} min` : `~${h} h`
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
