import { afterEach, describe, expect, it } from "vitest";
import { DEFAULT_MAP_LAYER, loadMapLayerSettings } from "../src/ui/mapLayerControl";

/** Section 48 (owner decision): the street map is off by default, 21% when switched on; earlier saves are not read. */
function stubStorage(entries: Record<string, string>): void {
  const store = new Map(Object.entries(entries));
  (globalThis as unknown as { localStorage: Storage }).localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
    clear: () => store.clear(),
    key: () => null,
    length: store.size
  } as Storage;
}

afterEach(() => {
  delete (globalThis as unknown as { localStorage?: Storage }).localStorage;
});

describe("street map layer settings", () => {
  it("defaults to off, 21% when on", () => {
    expect(DEFAULT_MAP_LAYER).toEqual({ visible: false, opacity: 0.21 });
    stubStorage({});
    expect(loadMapLayerSettings()).toEqual({ visible: false, opacity: 0.21 });
  });

  it("ignores a save from before Section 48", () => {
    stubStorage({ "riptide-rising:map-layer:v4": JSON.stringify({ visible: true, opacity: 0.5 }) });
    expect(loadMapLayerSettings()).toEqual(DEFAULT_MAP_LAYER);
    stubStorage({ "riptide-rising:map-layer:v3": JSON.stringify({ visible: true, opacity: 0.32 }) });
    expect(loadMapLayerSettings()).toEqual(DEFAULT_MAP_LAYER);
  });

  it("keeps a choice made since", () => {
    stubStorage({ "riptide-rising:map-layer:v5": JSON.stringify({ visible: true, opacity: 0.6 }) });
    expect(loadMapLayerSettings()).toEqual({ visible: true, opacity: 0.6 });
  });

  it("falls back to the default when storage throws", () => {
    (globalThis as unknown as { localStorage: unknown }).localStorage = {
      getItem: () => {
        throw new Error("blocked");
      }
    };
    expect(loadMapLayerSettings()).toEqual(DEFAULT_MAP_LAYER);
  });
});
