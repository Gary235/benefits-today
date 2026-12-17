import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { INSTRUMENTS, SOURCES, sourceName } from "./data/catalog";
import { instrumentAvailability, sourceAvailability } from "./lib/availability";
import { DEFAULT_BASKET, rank } from "./lib/ranking";
import { ageHoursOf, formatAge, loadDataset, type Dataset } from "./lib/data";
import { ISSUER_COLOR } from "./lib/issuer";
import { loadOwned, saveOwned } from "./lib/storage";
import { applyTheme, initialTheme, type Theme } from "./lib/theme";
import type { Category, RankedBenefit } from "./types";

const MapTab = lazy(() => import("./MapTab"));

type Tab = "today" | "map" | "cards" | "sources";
const CATS: { id: Category | "all"; label: string }[] = [
  { id: "all", label: "Todo" },
  { id: "supermarkets", label: "Súper" },
  { id: "fuel", label: "Nafta" },
  { id: "restaurants", label: "Comida" },
  { id: "clothing", label: "Ropa" },
  { id: "pharmacy", label: "Farmacia" },
  { id: "other", label: "Otros" },
];
const QUICK = [20000, 50000, 100000, 200000];
const DAY_LETTERS = ["D", "L", "M", "X", "J", "V", "S"];
const DAY_NAMES = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const ars = (n: number) => "$" + n.toLocaleString("es-AR");
const PAGE = 20;

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const ICONS: Record<Tab, string> = {
  today: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  map: "M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  cards: "M3 6h18v12H3zM3 10h18M7 15h4",
  sources: "M4 6h16M4 12h16M4 18h10",
};

export default function App() {
  const [tab, setTab] = useState<Tab>("today");
  const [owned, setOwned] = useState<string[]>(loadOwned);
  const [category, setCategory] = useState<Category | "all">("all");
  const [basket, setBasket] = useState(DEFAULT_BASKET);
  const [data, setData] = useState<Dataset | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const now = useMemo(() => new Date(), []);

  useEffect(() => applyTheme(theme), [theme]);
  useEffect(() => saveOwned(owned), [owned]);
  useEffect(() => { loadDataset().then(setData); }, []);
  useEffect(() => setShown(PAGE), [category, basket, owned]);

  const srcAvail = useMemo(() => sourceAvailability(data, now), [data, now]);
  const instAvail = useMemo(() => new Map(INSTRUMENTS.map((i) => [i.id, instrumentAvailability(i, data, srcAvail)])), [data, srcAvail]);
  // only cards with valid data take part in rankings, even if they were selected earlier
  const activeOwned = useMemo(() => new Set(owned.filter((id) => instAvail.get(id)?.ok !== false)), [owned, instAvail]);

  const toggle = (id: string) => setOwned((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));
  const ranked = useMemo(
    () => (data ? rank(data.benefits, { owned: activeOwned, basket, date: now, category }) : []),
    [data, activeOwned, basket, now, category],
  );
  const top = ranked[0];
  const age = data ? ageHoursOf(data.generatedAt, now) : Infinity;
  const state = !data ? "off" : data.isSeed ? "seed" : age <= 24 ? "fresh" : "stale";
  const ageText = data ? formatAge(data.generatedAt, now).toLowerCase() : "";
  const payWith = (r: RankedBenefit) => INSTRUMENTS.find((i) => r.benefit.requires.includes(i.id) && activeOwned.has(i.id))?.label ?? sourceName(r.benefit.source);

  const tile = (r: RankedBenefit, hero = false) => {
    const b = r.benefit;
    const maxV = top?.value || 1;
    return (
      <li key={b.id} className={hero ? "tile hero" : "tile"}>
        <div className="tile-head">
          <span className="issuer"><i style={{ background: ISSUER_COLOR[b.source] }} aria-hidden="true" />{sourceName(b.source)}</span>
          <span className="pct">{b.discountPct}%</span>
        </div>
        <h3>{b.merchant}</h3>
        <p className="tile-promo">{b.title}</p>
        <div className="save">
          <span className="num" aria-label={`Ahorrás ${ars(r.value)}`}>{ars(r.value)}</span>
          <span className="save-lbl">de ahorro sobre {ars(basket)}<br /><b>{(r.effectiveRate * 100).toFixed(0)}% real</b></span>
        </div>
        <div className="meter" role="meter" aria-label="Valor relativo a la mejor opción" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((r.value / maxV) * 100)}>
          <i style={{ width: `${Math.max(4, (r.value / maxV) * 100)}%` }} />
        </div>
        <div className="days" role="img" aria-label={`Válido: ${b.daysValid.map((d) => DAY_NAMES[d]).join(", ")}`}>
          {DAY_LETTERS.map((l, d) => <span key={d} className={`${b.daysValid.includes(d) ? "on" : ""} ${d === now.getDay() ? "today" : ""}`}>{l}</span>)}
        </div>
        <ul className="cond">
          {r.notes.map((n) => <li key={n} className="warn">{n}</li>)}
          {b.conditions.slice(0, hero ? 3 : 2).map((c) => <li key={c}>{c}</li>)}
          <li>Hasta el {b.validTo.split("-").reverse().join("/")}</li>
        </ul>
        <div className="tile-foot">
          <span className="age">Dato de hace {formatAge(b.fetchedAt, now).toLowerCase()}</span>
          {b.url
            ? <a className="official" href={b.url} target="_blank" rel="noopener noreferrer">Ver promo oficial<span className="sr-only"> de {b.merchant} en {sourceName(b.source)} (se abre en otra pestaña)</span> ↗</a>
            : <span className="age">Ejemplo</span>}
        </div>
      </li>
    );
  };

  const usable = [...activeOwned].length;

  return (
    <div className={`app${tab === "map" ? " map-mode" : ""}`}>
      <header className="top">
        <div>
          <h1>Beneficios<span>hoy</span></h1>
          <p className="date">{now.toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" })}</p>
        </div>
        <div className="top-actions">
          <span className={`pill ${state}`} role="status">
            <i aria-hidden="true" />{data?.isSeed ? "Datos de ejemplo" : data ? `Datos de hace ${ageText}${state === "stale" ? " · viejos" : ""}` : "Cargando…"}
          </span>
          <button className="icon-btn" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {theme === "dark" ? <path d="M12 3a9 9 0 109 9 7 7 0 01-9-9z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>}
            </svg>
          </button>
        </div>
      </header>

      <main id="main">
        {tab === "today" && (
          <section aria-label="Promos de hoy">
            {!data ? <p className="empty">Cargando promos…</p> : usable === 0 ? (
              <div className="empty">
                <h2>{owned.length === 0 ? "Agregá tus tarjetas" : "Tus tarjetas no tienen datos"}</h2>
                <p>{owned.length === 0 ? "Elegí las tarjetas y membresías que tenés y te decimos con cuál pagar hoy." : "Las tarjetas que elegiste están sin datos por ahora. Revisá cuáles están disponibles."}</p>
                <button className="btn" onClick={() => setTab("cards")}>Elegir tarjetas</button>
              </div>
            ) : top ? (
              <div className="answer">
                <p className="eyebrow">Pagá hoy con</p>
                <h2 className="answer-card">{payWith(top)}</h2>
                <p className="answer-sub">en <b>{top.benefit.merchant}</b>: ahorrás <b>{ars(top.value)}</b> sobre {ars(basket)}</p>
              </div>
            ) : <p className="empty">Sin promos hoy para tus tarjetas en este rubro.</p>}

            <div className="controls">
              <label className="amount" htmlFor="basket">
                <span className="eyebrow">¿Cuánto vas a gastar?</span>
                <span className="amount-box">
                  <b>$</b>
                  <input id="basket" type="number" inputMode="numeric" min={1000} step={1000} value={basket}
                    onChange={(e) => setBasket(Math.max(1, Number(e.target.value) || DEFAULT_BASKET))} />
                </span>
              </label>
              <div className="quick" role="group" aria-label="Montos rápidos">
                {QUICK.map((q) => <button key={q} className={q === basket ? "on" : ""} aria-pressed={q === basket} onClick={() => setBasket(q)}>{ars(q / 1000)}k</button>)}
              </div>
              <div className="cats" role="group" aria-label="Rubro">
                {CATS.map((c) => <button key={c.id} className={c.id === category ? "on" : ""} aria-pressed={c.id === category} onClick={() => setCategory(c.id)}>{c.label}</button>)}
              </div>
            </div>

            {top && (
              <>
                <ul className="tiles">{tile(top, true)}</ul>
                {ranked.length > 1 && <h2 className="section">Más opciones hoy</h2>}
                <ol className="tiles">{ranked.slice(1, shown).map((r) => tile(r))}</ol>
                {shown < ranked.length && <button className="btn ghost wide" onClick={() => setShown((n) => n + PAGE)}>Mostrar más ({ranked.length - shown})</button>}
              </>
            )}
            <p className="disclaimer">
              App independiente, sin afiliación con bancos ni billeteras. Los montos son estimaciones: confirmá topes y condiciones en la página oficial.
              {data?.isSeed && " Datos de ejemplo, no verificados."}
            </p>
          </section>
        )}

        {tab === "map" && (
          <Suspense fallback={<p className="empty">Cargando mapa…</p>}>
            <MapTab data={data} owned={activeOwned} basket={basket} now={now} goToday={() => setTab("today")} goCards={() => setTab("cards")} />
          </Suspense>
        )}

        {tab === "cards" && (
          <section aria-labelledby="h-cards">
            <h2 id="h-cards" className="page-title">Mis tarjetas</h2>
            <p className="hint">Activá las que tenés. Se guarda solo en este dispositivo. Las tarjetas sin datos vigentes aparecen deshabilitadas.</p>
            {SOURCES.map((s) => (
              <fieldset key={s.id} className="bank">
                <legend>{s.name}</legend>
                {INSTRUMENTS.filter((i) => i.source === s.id).map((i) => {
                  const av = instAvail.get(i.id) ?? { ok: true };
                  const rid = `why-${i.id}`;
                  return (
                    <label key={i.id} className={`switch${av.ok ? "" : " unavailable"}`} title={av.reason}>
                      <span className="switch-text">
                        {i.label}
                        {!av.ok && <small id={rid} className="why">{av.reason}</small>}
                      </span>
                      <input type="checkbox" role="switch" checked={av.ok && owned.includes(i.id)} disabled={!av.ok} aria-describedby={av.ok ? undefined : rid} onChange={() => toggle(i.id)} />
                      <span className="switch-track" aria-hidden="true"><i /></span>
                    </label>
                  );
                })}
              </fieldset>
            ))}
          </section>
        )}

        {tab === "sources" && (
          <section aria-labelledby="h-src">
            <h2 id="h-src" className="page-title">Fuentes y estado</h2>
            <p className="hint">Cada promo enlaza a la página oficial del emisor. Verificá siempre las condiciones allí.</p>
            {data?.isSeed && <p className="hint warn">Mostrando datos de ejemplo: no se encontró benefits.json.</p>}
            <ul className="src-list">
              {(data?.sources ?? []).map((s) => (
                <li key={s.id}>
                  <i className={`dot ${srcAvail.get(s.id)?.ok ? "fresh" : s.status === "disabled" ? "off" : "stale"}`} aria-hidden="true" />
                  <div>
                    <strong>{sourceName(s.id)}</strong>
                    <span className="src-meta">
                      {s.status === "ok" ? `${s.count} promos` : s.status === "disabled" ? "desactivada" : s.status === "skipped" ? "no disponible" : "error"} · T&amp;C: {s.termsStatus}
                    </span>
                    {s.detail && <span className="src-detail">{s.detail}</span>}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      <nav aria-label="Secciones" className="tabbar">
        {([["today", "Hoy"], ["map", "Mapa"], ["cards", "Tarjetas"], ["sources", "Fuentes"]] as const).map(([id, label]) => (
          <button key={id} className={tab === id ? "on" : ""} aria-current={tab === id ? "page" : undefined} onClick={() => setTab(id)}>
            <Icon d={ICONS[id]} /><span>{label}</span>{id === "cards" && usable > 0 && <b className="badge">{usable}</b>}
          </button>
        ))}
      </nav>
    </div>
  );
}
