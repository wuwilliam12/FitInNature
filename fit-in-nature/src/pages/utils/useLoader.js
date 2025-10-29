import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

export function useLoader({ model }) {    
    const [meta, setMeta] = useState({ counts: {}, any_data: false });
    const [searchParams, setSearchParams] = useSearchParams();

    const perPage = 15;
    const initialPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const initialSort = model === "activities-events" ? 
        searchParams.get("sort") || "date a-z" : searchParams.get("sort") || "name a-z";
    const initialCost = model === "visitor-centers" ? 
        "" : searchParams.get("cost") || "all";

    const [instances, setInstances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState(initialSort);
    const [costFilter, setCostFilter] = useState(initialCost);
    const [page, setPage] = useState(initialPage);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    // Keep URL in sync when state changes
    useEffect(() => {
        const next = new URLSearchParams(searchParams);
        next.set("page", String(page));
        next.set("sort", sortBy);
        if (model !== "visitor-centers") 
            next.set("cost", costFilter);
        
        // Only update if something changed
        if (next.toString() !== searchParams.toString()) 
            setSearchParams(next, { replace: true }); 
        
    }, [page, sortBy, costFilter, perPage, searchParams, setSearchParams]);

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
            const [field, direction] = model === "activities-events" ? 
                (sortBy || "date a-z").split(" ") : (sortBy || "name a-z").split(" "); 
            const params = new URLSearchParams({
                page: String(page),
                per_page: String(perPage),
                sort: field,
                order: direction?.includes("z-a") ? "desc" : "asc",
                cost: costFilter,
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
    }, [model, page, perPage, sortBy, costFilter, meta.any_data]);

    return {
        instances: instances, 
        loading: loading, 
        sortBy: sortBy, 
        setSortBy: setSortBy,
        costFilter: costFilter, 
        setCostFilter: setCostFilter,
        page: page, 
        setPage: setPage,
        totalPages: totalPages, 
        totalItems: totalItems
    };
}