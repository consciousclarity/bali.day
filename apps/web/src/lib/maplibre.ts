/**
 * MapLibre with its tile worker bundled by Vite. MapLibre loads map tiles in a separate worker
 * script (maplibre-gl-worker.mjs) that it looks for next to its own file; Vite's build does not
 * copy it there, so without this the worker 404s and no tiles ever load.
 * Import maplibregl from here, never from 'maplibre-gl' directly.
 */
import * as maplibregl from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'

maplibregl.setWorkerUrl(workerUrl)

export * from 'maplibre-gl'
