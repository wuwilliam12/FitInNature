import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

export function useLoader({ model }) {    
    const [meta, setMeta] = useState({ counts: {}, any_data: false });
    const [searchParams, setSearchParams] = useSearchParams();

    const perPage = 15;
    const initialPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const initialSort = model === "activities-events" ? 
        searchParams.get("sort") || "date" : searchParams.get("sort") || "name";
    const initialOrder = searchParams.get("order") || "asc";
    const initialCost = model === "visitor-centers" ? 
        "" : searchParams.get("cost") || "all";
    const initialZip = localStorage.getItem("userZip") || searchParams.get("zip") || "78705";

    const [instances, setInstances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sort, setSort] = useState(initialSort);
    const [order, setOrder] = useState(initialOrder);
    const [costFilter, setCostFilter] = useState(initialCost);
    const [zip, setZip] = useState(initialZip);
    const [page, setPage] = useState(initialPage);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Keep URL in sync when state changes
    useEffect(() => {
        const next = new URLSearchParams(searchParams);
        next.set("page", String(page));
        next.set("sort", sort);
        next.set("order", order);
        if (model !== "visitor-centers") 
            next.set("cost", costFilter);
        next.set("zip", zip);

        // Only update if something changed
        if (next.toString() !== searchParams.toString()) 
            setSearchParams(next, { replace: true }); 
        
    }, [page, sort, order, model, costFilter, zip, perPage, searchParams, setSearchParams]);

    // Fetch meta
    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const baseUrl = process.env.NODE_ENV === "production" ? 
                    "https://cs373-backend.fitinnature.me" : "http://localhost:8080";
                const res = await fetch(`${baseUrl}/api/meta`);
                if (!res.ok) 
                    throw new Error();

                const j = await res.json();
                if (!cancelled) 
                    setMeta(j);
                
            } catch {}
        })();
        return () => { cancelled = true; };
    }, []);

    // Fetch with current page/sort — load until data is ready
    useEffect(() => {
        let cancelled = false;
        let timerId;
    
        const baseUrl = process.env.NODE_ENV === "production" ? 
            "https://cs373-backend.fitinnature.me" : "http://localhost:8080";
    
        async function fetchOnce({ signal }) {
            const params = new URLSearchParams({
                page: String(page),
                per_page: String(perPage),
                sort: sort,
                order: order,
                cost: costFilter,
                zip: zip,
            });
        
            const res = await fetch(`${baseUrl}/api/${model}?${params}`, { signal });
            if (!res.ok) 
                throw new Error(`HTTP ${res.status}`);
            return res.json();
        }
    
        async function load(attempt = 0, delayMs = 1000) {
            if (cancelled) 
                return;
            
            setLoading(true);
            const controller = new AbortController();
            try {
                const json = await fetchOnce({ signal: controller.signal });
                const items = json?.items ?? [];
                const tp = json?.total_pages ?? 1;
                const ti = json?.total_items ?? 0;

                setInstances(items);
                setTotalPages(tp);
                setTotalItems(ti);
                if (page > tp) 
                    setPage(tp);
        
                // Consider "ready" when there is any data
                const ready = items.length > 0 || ti > 0 || tp > 1;
        
                const keepLoading = !meta.any_data && !ready;
                if (keepLoading) {  
                    // db still loading, needs more time
                    const nextDelay = Math.min(10000, Math.floor(delayMs * 1.6));
                    timerId = setTimeout(() => load(attempt + 1, nextDelay), nextDelay);
                } else {}
            } catch {
                setInstances([]);
                setTotalPages(1);
                setTotalItems(0);
            } finally {
                if (!cancelled) 
                    setLoading(false);
            }
        }
    
        load();
    
        return () => {
            cancelled = true;
            if (timerId) 
                clearTimeout(timerId);
        };
    }, [model, page, perPage, sort, order, zip, costFilter, meta.any_data]);

    return {
        instances: instances, 
        loading: loading, 
        sort: sort, 
        setSort: setSort,
        order: order,
        setOrder: setOrder,
        costFilter: costFilter, 
        setCostFilter: setCostFilter,
        zip: zip, 
        setZip: setZip,
        page: page, 
        setPage: setPage,
        totalPages: totalPages, 
        totalItems: totalItems
    };
}