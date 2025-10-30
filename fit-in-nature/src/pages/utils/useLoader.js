// TODO check code
// src/utils/useLoader.js
import { useEffect, useMemo, useRef, useState } from "react";

/* ---------- helpers ---------- */
function stableStringify(obj) {
  // JSON stringify with stable key order
  if (obj == null || typeof obj !== "object") return JSON.stringify(obj);
  if (Array.isArray(obj)) return "[" + obj.map(stableStringify).join(",") + "]";
  const keys = Object.keys(obj).sort();
  return "{" + keys.map(k => JSON.stringify(k) + ":" + stableStringify(obj[k])).join(",") + "}";
}

export function useLoader({ model, extra = {} }) {
  const perPage = 15;

  // Read URL once for defaults
  const initSP = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );
  const initPage  = Math.max(1, parseInt(initSP.get("page") || "1", 10) || 1);
  const initSort  = (initSP.get("sort") || (model === "activities-events" ? "date" : "name")).toLowerCase();
  const initOrder = (initSP.get("order") || "asc").toLowerCase();
  const initCost  = model === "visitor-centers" ? "" : (initSP.get("cost") || "all").toLowerCase();
  const initToday  = model === "activities-events" ? "" : (initSP.get("open_today") || "either").toLowerCase();
  const initZip   = localStorage.getItem("userZip") || initSP.get("zip") || "78705";

  const [instances, setInstances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState(initSort);
  const [order, setOrder] = useState(initOrder);
  const [costFilter, setCostFilter] = useState(initCost);
  const [todayFilter, setTodayFilter] = useState(initToday);
  const [zip, setZip] = useState(initZip);
  const [page, setPage] = useState(initPage);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Use a stable signature for deps, but keep a real object for building the URL
  const extraSig = useMemo(() => stableStringify(extra), [extra]);
  const extraObj = useMemo(() => extra, [extraSig]);

  const lastUrlQSRef = useRef("");

  useEffect(() => {
    setLoading(true);

    const baseUrl =
      process.env.NODE_ENV === "production"
        ? "https://cs373-backend.fitinnature.me"
        : "http://localhost:8080";

    const controller = new AbortController();

    (async () => {
      try {
        // Build query directly from current state
        const p = new URLSearchParams({
          page: String(page),
          per_page: String(perPage),
          sort,
          order,
          zip,
        });

        // Always include cost so it’s visible in URL (even when "all")
        if (model !== "visitor-centers") {
          p.set("cost", costFilter || "all");
        }

        if (model !== "activities-events") {
          p.set("open_today", todayFilter || "either");
        }

        // Include filters only if they have at least one value
        if (Array.isArray(extraObj.states) && extraObj.states.length) {
          p.set("states", extraObj.states.join(","));
        }
        if (Array.isArray(extraObj.amenities) && extraObj.amenities.length) {
          p.set("amenities", extraObj.amenities.join(","));
        }
        if (Array.isArray(extraObj.types) && extraObj.types.length) {
          p.set("types", extraObj.types.join(","));
        }

        const qs = p.toString();

        // One-way URL sync (no loops)
        if (typeof window !== "undefined") {
          const nextUrl = `${window.location.pathname}?${qs}`;
          const current = `${window.location.pathname}${window.location.search}`;
          if (nextUrl !== current) {
            window.history.replaceState({}, "", nextUrl);
            lastUrlQSRef.current = `?${qs}`;
          }
        }

        const res = await fetch(`${baseUrl}/api/${model}?${qs}`, {
          signal: controller.signal,
          redirect: "manual",
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);

        const json = await res.json();
        const items = json?.items ?? [];
        const tp = Math.max(1, Number(json?.total_pages ?? 1));
        const ti = Number(json?.total_items ?? 0);

        setInstances(items);
        setTotalPages(tp);
        setTotalItems(ti);

        if (page > tp) setPage(tp);
      } catch (e) {
        setInstances([]);
        setTotalPages(1);
        setTotalItems(0);
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, page, perPage, sort, order, zip, costFilter, todayFilter, extraSig]);

  return {
    instances,
    loading,
    sort, setSort,
    order, setOrder,
    costFilter, setCostFilter,
    todayFilter, setTodayFilter,
    zip, setZip,
    page, setPage,
    totalPages, totalItems,
  };
}
