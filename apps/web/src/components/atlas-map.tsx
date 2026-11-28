"use client";

import { useEffect, useRef } from "react";
import maplibregl, { type Map as MapLibreMap } from "maplibre-gl";
import { demoEvents } from "@/lib/demo";

export function AtlasMap({ eventsVisible }: { eventsVisible: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);

  useEffect(() => {
    if (!host.current || mapRef.current) return;
    const style = process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/liberty";
    const map = new maplibregl.Map({
      container: host.current,
      style,
      center: [18, 24],
      zoom: 1.45,
      minZoom: 1,
      attributionControl: {},
      cooperativeGestures: true,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
    const reset = () => map.flyTo({ center: [18, 24], zoom: 1.45, duration: 500 });
    window.addEventListener("atlas-reset", reset);
    map.on("load", () => {
      const points = {
        type: "FeatureCollection" as const,
        features: demoEvents.map((event) => ({
          type: "Feature" as const,
          properties: { id: event.id, title: event.title, category: event.category, location: event.location, summary: event.summary },
          geometry: { type: "Point" as const, coordinates: event.coordinates },
        })),
      };
      map.addSource("demo-events", { type: "geojson", data: points, cluster: true, clusterRadius: 46, clusterMaxZoom: 5 });
      map.addLayer({ id: "event-clusters", type: "circle", source: "demo-events", filter: ["has", "point_count"], paint: { "circle-color": "#c8ab78", "circle-radius": ["step", ["get", "point_count"], 15, 3, 19, 8, 24], "circle-opacity": 0.82, "circle-stroke-color": "#111820", "circle-stroke-width": 2 } });
      map.addLayer({ id: "event-count", type: "symbol", source: "demo-events", filter: ["has", "point_count"], layout: { "text-field": "{point_count_abbreviated}", "text-size": 11 }, paint: { "text-color": "#111820" } });
      map.addLayer({ id: "event-points", type: "circle", source: "demo-events", filter: ["!", ["has", "point_count"]], paint: { "circle-color": "#6098bc", "circle-radius": 7, "circle-stroke-width": 2, "circle-stroke-color": "#0b111a" } });
      map.on("click", "event-clusters", async (event) => {
        const feature = map.queryRenderedFeatures(event.point, { layers: ["event-clusters"] })[0];
        const clusterId = feature.properties?.cluster_id;
        const source = map.getSource("demo-events") as maplibregl.GeoJSONSource;
        const zoom = await source.getClusterExpansionZoom(clusterId);
        map.easeTo({ center: (feature.geometry as GeoJSON.Point).coordinates as [number, number], zoom });
      });
      map.on("click", "event-points", (event) => {
        const feature = event.features?.[0];
        if (!feature) return;
        const coordinates = (feature.geometry as GeoJSON.Point).coordinates.slice() as [number, number];
        const p = feature.properties ?? {};
        const content = document.createElement("div");
        const title = document.createElement("strong"); title.textContent = String(p.title ?? "Demonstration event");
        const category = document.createElement("div"); category.textContent = `${String(p.category ?? "Event")} · Synthetic demonstration`;
        const location = document.createElement("small"); location.textContent = String(p.location ?? "Location withheld");
        content.append(title, category, location);
        new maplibregl.Popup({ offset: 12 }).setLngLat(coordinates).setDOMContent(content).addTo(map);
      });
      map.on("mouseenter", "event-points", () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "event-points", () => { map.getCanvas().style.cursor = ""; });
    });
    mapRef.current = map;
    return () => { window.removeEventListener("atlas-reset", reset); map.remove(); mapRef.current = null; };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const visibility = eventsVisible ? "visible" : "none";
    for (const layer of ["event-clusters", "event-count", "event-points"]) {
      if (map.getLayer(layer)) map.setLayoutProperty(layer, "visibility", visibility);
    }
  }, [eventsVisible]);

  return <div ref={host} className="h-full w-full" aria-label="Interactive strategic atlas" />;
}
