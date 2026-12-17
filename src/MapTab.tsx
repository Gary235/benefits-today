import L from "leaflet";
import "leaflet.markercluster";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sourceName } from "./data/catalog";
import { BARRIOS, chainOf, distanceKm, type Store, type StoresFile } from "./lib/chains";
import type { Dataset } from "./lib/data";
import { rank } from "./lib/ranking";
import { CATEGORY_LABEL, matchesQuery } from "./lib/search";
import type { Category, RankedBenefit } from "./types";

interface Props { data: Dataset | null; owned: Set<string>; basket: number; now: Date; goToday: () => void; goCards: () => void }
type Pos = { lat: number; lon: number; label: string };
type Sheet = "peek" | "half" | "full";
const SHEETS: Sheet[] = ["peek", "half", "full"];
const ars = (n: number) => "$" + n.toLocaleString("es-AR");
const CABA: [number, number] = [-34.6037, -58.4];
const reduced = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
const PCTS = [0, 10, 20, 30];

/** Map: OSM branch pins for mapped chains, searchable by benefit content, clustered, synced with a bottom-sheet list. Position stays on device. */
export default function MapTab({ data, owned, basket, now, goToday, goCards }: Props) {
  const [stores, setStores] = useState<StoresFile | null>(null);
  const [error, setError] = useState("");
  const [pos, setPos] = useState<Pos | null>(null);
  const [geoMsg, setGeoMsg] = useState("");
  const [text, setText] = useState("");
  const [cat, setCat] = useState<Category | "all">("all");
  const [minPct, setMinPct] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Sheet>("half");
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const cluster = useRef<L.MarkerClusterGroup | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const me = useRef<L.CircleMarker | null>(null);
  const sheetEl = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}stores.json`).then((r) => r.json()).then(setStores).catch(() => setError("No se pudo cargar el mapa de sucursales."));
  }, []);

  const chainLabel = useMemo(() => new Map((stores?.chains ?? []).map((c) => [c.id, c.label])), [stores]);

  // today's promos for the user's cards that match the search; best per mapped chain
  const { best, unmapped, matches } = useMemo(() => {
    const m = new Map<string, RankedBenefit>();
    let unm = 0, total = 0;
    if (data) {
      const q = { text, category: cat, minPct };
      for (const r of rank(data.benefits, { owned, basket, date: now })) {
        const c = chainOf(r.benefit);
        if (!matchesQuery(r.benefit, q, c ? chainLabel.get(c) : undefined)) continue;
        total++;
        if (c && !m.has(c)) m.set(c, r); else if (!c) unm++;
      }
    }
    return { best: m, unmapped: unm, matches: total };
  }, [data, owned, basket, now, text, cat, minPct, chainLabel]);

  const visible = useMemo(() => (stores?.stores ?? []).filter((s) => best.has(s.chain)), [stores, best]);
  const list = useMemo(() => {
    const rows = visible.map((s) => ({ s, r: best.get(s.chain)!, km: pos ? distanceKm(pos, s) : null }));
    rows.sort((a, b) => (a.km !== null && b.km !== null ? a.km - b.km : b.r.value - a.r.value));
    return rows.slice(0, 80);
  }, [visible, best, pos]);
  const sel = visible.find((s) => s.id === selected) ?? null;

  const offsetView = useCallback((lat: number, lon: number, zoom: number) => {
    const m = map.current; if (!m) return;
    const sheetPx = sheetEl.current?.offsetHeight ?? 0;
    const pt = m.project([lat, lon], zoom).add([0, sheetPx / 2]);
    m.setView(m.unproject(pt, zoom), zoom, { animate: !reduced() });
  }, []);

  // create map once
  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { center: CABA, zoom: 12, zoomControl: false, attributionControl: false });
    L.control.attribution({ position: "topleft", prefix: false }).addTo(m);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors' }).addTo(m);
    cluster.current = L.markerClusterGroup({
      maxClusterRadius: 50, showCoverageOnHover: false, chunkedLoading: true,
      iconCreateFunction: (c) => L.divIcon({ html: `<span>${c.getChildCount()}</span>`, className: "cluster", iconSize: [44, 44] }),
    });
    m.addLayer(cluster.current);
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    return () => { ro.disconnect(); m.remove(); map.current = null; markers.current.clear(); };
  }, []);

  const pinIcon = (label: string, on: boolean) => L.divIcon({ className: `pin${on ? " on" : ""}`, html: `<span>${label}</span>`, iconSize: [48, 30], iconAnchor: [24, 30] });

  // (re)build pins when results change
  useEffect(() => {
    const cl = cluster.current; if (!cl) return;
    cl.clearLayers(); markers.current.clear();
    const ms: L.Marker[] = visible.map((s) => {
      const r = best.get(s.chain)!;
      const mk = L.marker([s.lat, s.lon], { icon: pinIcon(`${r.benefit.discountPct}%`, false), keyboard: false, title: `${s.name}: ${r.benefit.discountPct}%, ahorrás ${ars(r.value)}` });
      mk.on("click", () => { setSelected(s.id); setSheet((x) => (x === "peek" ? "half" : x)); });
      markers.current.set(s.id, mk);
      return mk;
    });
    cl.addLayers(ms);
  }, [visible, best]);

  // highlight selected pin
  useEffect(() => {
    markers.current.forEach((mk, id) => {
      const s = visible.find((x) => x.id === id); if (!s) return;
      mk.setIcon(pinIcon(`${best.get(s.chain)!.benefit.discountPct}%`, id === selected));
      mk.setZIndexOffset(id === selected ? 1000 : 0);
    });
    if (selected) document.getElementById(`row-${selected}`)?.scrollIntoView({ block: "nearest", behavior: reduced() ? "auto" : "smooth" });
  }, [selected, visible, best]);

  const fit = useCallback(() => {
    const m = map.current; if (!m || visible.length === 0) return;
    m.invalidateSize();
    const b = L.latLngBounds(visible.map((s) => [s.lat, s.lon] as [number, number]));
    const sheetPx = sheetEl.current?.offsetHeight ?? 0;
    m.fitBounds(b, { paddingTopLeft: [24, 150], paddingBottomRight: [72, sheetPx + 24], maxZoom: 15, animate: !reduced() });
  }, [visible]);
  useEffect(() => { if (!pos) fit(); /* refit when the result set changes */ }, [visible, pos, fit]);

  const focusStore = (s: Store) => { setSelected(s.id); const mk = markers.current.get(s.id); if (mk && cluster.current) cluster.current.zoomToShowLayer(mk, () => offsetView(s.lat, s.lon, 17)); else offsetView(s.lat, s.lon, 17); };

  useEffect(() => {
    const m = map.current; if (!m || !pos) return;
    me.current?.remove();
    me.current = L.circleMarker([pos.lat, pos.lon], { radius: 9, weight: 3, color: "#fff", fillColor: "#1d4ed8", fillOpacity: 1 }).addTo(m).bindTooltip("Vos", { permanent: false });
    offsetView(pos.lat, pos.lon, 15);
  }, [pos, offsetView]);

  const locate = () => {
    if (pos) { offsetView(pos.lat, pos.lon, 15); return; }
    if (!navigator.geolocation) { setGeoMsg("Tu navegador no soporta geolocalización. Elegí un barrio."); return; }
    setGeoMsg("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      (p) => { setPos({ lat: p.coords.latitude, lon: p.coords.longitude, label: "tu ubicación" }); setGeoMsg(""); },
      () => setGeoMsg("No pudimos obtener tu ubicación. Elegí un barrio."),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 },
    );
  };

  // bottom sheet: tap/Enter cycles, swipe up/down changes snap
  const cycle = (dir: 1 | -1) => setSheet((s) => SHEETS[Math.min(2, Math.max(0, SHEETS.indexOf(s) + dir))]);
  const onDown = (e: React.PointerEvent) => { drag.current = { y: e.clientY, moved: false }; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current; drag.current = null; if (!d) return;
    const dy = e.clientY - d.y;
    if (Math.abs(dy) > 36) cycle(dy < 0 ? 1 : -1); else setSheet((s) => (s === "peek" ? "half" : s === "half" ? "full" : "peek"));
  };
  const onKey = (e: React.KeyboardEvent) => { if (e.key === "ArrowUp") { e.preventDefault(); cycle(1); } if (e.key === "ArrowDown") { e.preventDefault(); cycle(-1); } };

  const zoom = (d: 1 | -1) => map.current?.setZoom((map.current.getZoom() ?? 12) + d);
  const clear = () => { setText(""); setCat("all"); setMinPct(0); };
  const noCards = owned.size === 0;
  const filtered = text !== "" || cat !== "all" || minPct > 0;

  return (
    <section className="map-screen" aria-label="Mapa de promos">
      <div ref={el} className="map-canvas" role="application" aria-label="Mapa de sucursales con promos. Usá la lista de resultados como alternativa. Flechas para mover, más y menos para el zoom." />

      <div className="map-top">
        <div className="search">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <label className="sr-only" htmlFor="map-q">Buscar promos por comercio, rubro o texto</label>
          <input id="map-q" type="search" enterKeyHint="search" placeholder="Buscar: nafta, YPF, supermercado 20%…" value={text} onChange={(e) => setText(e.target.value)} />
          {text && <button className="clear" onClick={() => setText("")} aria-label="Borrar búsqueda">×</button>}
        </div>
        <div className="mchips" role="group" aria-label="Filtros">
          {(["all", "supermarkets", "fuel", "restaurants", "clothing", "pharmacy"] as const).map((c) => (
            <button key={c} className={cat === c ? "on" : ""} aria-pressed={cat === c} onClick={() => setCat(c)}>{c === "all" ? "Todo" : CATEGORY_LABEL[c].split(" ")[0]}</button>
          ))}
          <label className="pctsel"><span className="sr-only">Descuento mínimo</span>
            <select value={minPct} onChange={(e) => setMinPct(Number(e.target.value))}>
              {PCTS.map((p) => <option key={p} value={p}>{p === 0 ? "Cualquier %" : `${p}% o más`}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="map-ctls">
        <button onClick={() => zoom(1)} aria-label="Acercar">+</button>
        <button onClick={() => zoom(-1)} aria-label="Alejar">−</button>
        <button onClick={fit} aria-label="Ajustar el mapa a los resultados" disabled={visible.length === 0}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
        </button>
        <button onClick={locate} aria-label={pos ? "Volver a mi ubicación" : "Usar mi ubicación"} className={pos ? "on" : ""}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /><circle cx="12" cy="12" r="7" /></svg>
        </button>
      </div>

      <div ref={sheetEl} className={`sheet ${sheet}`}>
        <button className="grab" onPointerDown={onDown} onPointerUp={onUp} onKeyDown={onKey} aria-expanded={sheet !== "peek"}
          aria-label={`Lista de resultados, ${visible.length} sucursales. ${sheet === "peek" ? "Tocá para abrir" : "Tocá o deslizá para cambiar el tamaño"}`}>
          <i aria-hidden="true" />
        </button>
        <p className="sheet-count" role="status" aria-live="polite">
          <b>{visible.length}</b> sucursales · <b>{matches}</b> {matches === 1 ? "promo" : "promos"} {filtered ? (matches === 1 ? "coincide" : "coinciden") : "hoy"}
          {geoMsg && <span> · {geoMsg}</span>}
        </p>
        <div className="sheet-body">
          <div className="sheet-tools">
            <label className="sr-only" htmlFor="barrio">Elegir barrio</label>
            <select id="barrio" value={pos && BARRIOS.some((b) => b.name === pos.label) ? pos.label : ""} onChange={(e) => { const b = BARRIOS.find((x) => x.name === e.target.value); if (b) setPos({ lat: b.lat, lon: b.lon, label: b.name }); }}>
              <option value="" disabled>{pos ? "Tu ubicación" : "Ordenar por cercanía: elegí barrio"}</option>
              {BARRIOS.map((b) => <option key={b.name} value={b.name}>{b.name}</option>)}
            </select>
            <span className="priv">Tu posición se usa solo en este dispositivo.</span>
          </div>
          {error && <p className="empty">{error}</p>}
          {noCards ? (
            <div className="empty"><p>Elegí tus tarjetas para ver dónde aplican tus promos.</p><button className="btn" onClick={goCards}>Elegir tarjetas</button></div>
          ) : visible.length === 0 ? (
            <div className="empty">
              <p>{filtered ? "Ninguna sucursal coincide con la búsqueda." : "Ninguna cadena mapeada tiene promo hoy para tus tarjetas."}</p>
              {filtered && <button className="btn ghost" onClick={clear}>Limpiar filtros</button>}
              {matches > 0 && <button className="btn" onClick={goToday}>Ver {matches} {matches === 1 ? "promo" : "promos"} en Hoy</button>}
            </div>
          ) : (
            <>
              {sel && (
                <div className="detail" aria-live="polite">
                  <b>{sel.name}</b>
                  <span>{sel.addr ?? "Dirección no informada en OSM"}</span>
                  <span>{best.get(sel.chain)!.benefit.discountPct}% · ahorrás {ars(best.get(sel.chain)!.value)} · {sourceName(best.get(sel.chain)!.benefit.source)}</span>
                  {best.get(sel.chain)!.benefit.url && <a href={best.get(sel.chain)!.benefit.url} target="_blank" rel="noopener noreferrer">Ver promo oficial ↗</a>}
                </div>
              )}
              <ul className="rows" aria-label="Sucursales con promo">
                {list.map(({ s, r, km }) => (
                  <li key={s.id} id={`row-${s.id}`}>
                    <button className={s.id === selected ? "row on" : "row"} aria-pressed={s.id === selected} onClick={() => focusStore(s)}>
                      <span className="row-main"><b>{s.name}</b><span>{s.addr ?? "Sin dirección en OSM"}</span></span>
                      <span className="row-r"><b>{r.benefit.discountPct}%</b><span>{km === null ? ars(r.value) : km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`}</span></span>
                    </button>
                  </li>
                ))}
              </ul>
              {unmapped > 0 && <p className="hint">Otras {unmapped} promos que coinciden no tienen sucursales en el mapa. <button className="linkish" onClick={goToday}>Verlas en Hoy</button></p>}
            </>
          )}
          <p className="disclaimer">Mapa © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors (ODbL). Las promos son de toda la cadena: confirmá que aplique en cada sucursal.</p>
        </div>
      </div>
    </section>
  );
}
