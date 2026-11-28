"use client";

import { useEffect, useRef, useState } from "react";
import maplibregl, { type Map as MapLibreMap } from "maplibre-gl";
import { allDemoEntities } from "@/lib/demo";

const mappedEvents = allDemoEntities.filter((entity) => entity.kind === "event" && entity.coordinates);

export function AtlasMap({
  visibleEventIds,
  selectedId,
  onSelect,
}: {
  visibleEventIds: string[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const onSelectRef = useRef(onSelect);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const visibleKey = visibleEventIds.join("|");

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!host.current || mapRef.current) return;
    const style = process.env.NEXT_PUBLIC_MAP_STYLE_URL || "https://tiles.openfreemap.org/styles/liberty";
    const map = new maplibregl.Map({
      container: host.current,
      style,
      center: [18, 24],
      zoom: 1.45,
      minZoom: 1,
      maxZoom: 8,
      attributionControl: {},
      cooperativeGestures: true,
    });
    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), "top-right");
    const reset = () => map.flyTo({ center: [18, 24], zoom: 1.45, duration: 500 });
    window.addEventListener("atlas-reset", reset);
    map.on("error", () => setFailed(true));
    map.on("load", () => {
      const points: GeoJSON.FeatureCollection<GeoJSON.Point, { id: string; title: string; category: string; location: string; selected: boolean }> = {
        type: "FeatureCollection" as const,
        features: mappedEvents.flatMap((event) => {
          if (!event.coordinates) return [];
          return [{
            type: "Feature" as const,
            id: event.id,
            properties: { id: event.id, title: event.title, category: event.recordType ?? "Synthetic event", location: event.location ?? "", selected: false },
            geometry: { type: "Point" as const, coordinates: event.coordinates },
          }];
        }),
      };
      map.addSource("demo-events", { type: "geojson", data: points, cluster: true, clusterRadius: 46, clusterMaxZoom: 5 });
      map.addLayer({
        id: "event-clusters",
        type: "circle",
        source: "demo-events",
        filter: ["has", "point_count"],
        paint: { "circle-color": "#d3b27b", "circle-radius": ["step", ["get", "point_count"], 16, 3, 20, 8, 25], "circle-opacity": 0.9, "circle-stroke-color": "#101a24", "circle-stroke-width": 2 },
      });
      map.addLayer({ id: "event-count", type: "symbol", source: "demo-events", filter: ["has", "point_count"], layout: { "text-field": "{point_count_abbreviated}", "text-size": 11 }, paint: { "text-color": "#101820" } });
      map.addLayer({
        id: "event-points",
        type: "circle",
        source: "demo-events",
        filter: ["all", ["!", ["has", "point_count"]], ["!", ["get", "selected"]]],
        paint: { "circle-color": "#7cb0cf", "circle-radius": 8, "circle-stroke-width": 2, "circle-stroke-color": "#0b111a" },
      });
      map.addLayer({
        id: "event-point-selected",
        type: "circle",
        source: "demo-events",
        filter: ["all", ["!", ["has", "point_count"]], ["get", "selected"]],
        paint: { "circle-color": "#e6c58f", "circle-radius": 11, "circle-stroke-width": 3, "circle-stroke-color": "#fff4df" },
      });
      map.on("click", "event-clusters", async (event) => {
        const feature = map.queryRenderedFeatures(event.point, { layers: ["event-clusters"] })[0];
        const clusterId = feature?.properties?.cluster_id;
        if (clusterId === undefined || clusterId === null) return;
        const source = map.getSource("demo-events") as maplibregl.GeoJSONSource;
        const zoom = await source.getClusterExpansionZoom(Number(clusterId));
        const geometry = feature.geometry;
        if (geometry.type === "Point") map.easeTo({ center: geometry.coordinates as [number, number], zoom });
      });
      const handlePointClick = (event: maplibregl.MapLayerMouseEvent) => {
        const id = event.features?.[0]?.properties?.id;
        if (typeof id === "string") onSelectRef.current(id);
      };
      map.on("click", "event-points", handlePointClick);
      map.on("click", "event-point-selected", handlePointClick);
      map.on("mouseenter", "event-points", () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "event-points", () => { map.getCanvas().style.cursor = ""; });
      map.on("mouseenter", "event-point-selected", () => { map.getCanvas().style.cursor = "pointer"; });
      map.on("mouseleave", "event-point-selected", () => { map.getCanvas().style.cursor = ""; });
      setReady(true);
    });
    mapRef.current = map;
    return () => {
      window.removeEventListener("atlas-reset", reset);
      map.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, []);

  useEffect(() => {
    if (!ready || !mapRef.current) return;
    const source = mapRef.current.getSource("demo-events") as maplibregl.GeoJSONSource | undefined;
    if (!source) return;
    const data: GeoJSON.FeatureCollection<GeoJSON.Point, { id: string; title: string; category: string; location: string; selected: boolean }> = {
      type: "FeatureCollection",
      features: mappedEvents.flatMap((event) => {
        if (!event.coordinates || !visibleKey.split("|").includes(event.id)) return [];
        return [{
          type: "Feature" as const,
          id: event.id,
          properties: { id: event.id, title: event.title, category: event.recordType ?? "Synthetic event", location: event.location ?? "", selected: event.id === selectedId },
          geometry: { type: "Point" as const, coordinates: event.coordinates },
        }];
      }),
    };
    source.setData(data);
  }, [ready, visibleKey, selectedId]);

  useEffect(() => {
    if (!selectedId || !ready || !mapRef.current) return;
    const event = mappedEvents.find((item) => item.id === selectedId);
    if (event?.coordinates) mapRef.current.flyTo({ center: event.coordinates, zoom: Math.max(mapRef.current.getZoom(), 3.1), duration: 600 });
  }, [ready, selectedId]);

  return <div className="map-stage">
    <div ref={host} className="map-canvas" role="img" aria-label="Interactive map of synthetic demonstration event locations. Use the record list as an accessible alternative." />
    {!ready && <div className="map-loading" role="status">Loading the map…</div>}
    {failed && <div className="map-warning" role="status">Map tiles could not load. Use the list view to browse records.</div>}
    {ready && visibleEventIds.length === 0 && <div className="map-warning">No mapped records in this result set. Switch to list view.</div>}
  </div>;
}
