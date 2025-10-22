import { fetchNearbyRoutes } from "../.././api/getTransportationData";
import React, { useEffect, useState } from "react";

function getRouteTypeName(routeType) {
    const routeTypes = {
        0: 'Tram/Light Rail',
        1: 'Subway/Metro',
        2: 'Rail',
        3: 'Bus',
        4: 'Ferry',
        5: 'Cable Car',
        6: 'Gondola',
        7: 'Funicular'
    };
    return routeTypes[routeType] || `Type ${routeType}`;
}

function TransitRoutes({ model }) {
    const [transitRoutes, setTransitRoutes] = useState([]);
    const [loadingTransit, setLoadingTransit] = useState(false);

    // Load transit routes when coordinates are available
    useEffect(() => {
        let cancelled = false;

        (async () => {
            if (!model?.latitude || !model?.longitude || model.latitude == null || model.longitude == null || 
                model.latitude === "N/A" || model.longitude === "N/A") {
                setTransitRoutes([]);
                return;
            }

            const lat = model.latitude;
            const lon = model.longitude;
            setLoadingTransit(true);
            try {
                const routes = await fetchNearbyRoutes(lat, lon, 1000); // 1000m radius
                if (!cancelled) {
                    setTransitRoutes(routes);
                }
            } catch (error) {
                console.error('Error loading transit routes:', error);
                if (!cancelled) {
                    setTransitRoutes([]);
                }
            } finally {
                if (!cancelled) {
                    setLoadingTransit(false);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [model?.latitude, model?.longitude]);

    return (
        <>
        <h4 className="mt-4">Nearby Transit Routes</h4>
            {loadingTransit ? (
            <p>Loading transit routes…</p>
            ) : transitRoutes.length > 0 ? (
            <div className="row">
                {transitRoutes.slice(0, 10).map((route) => (
                <div key={route.id} className="col-md-6 col-lg-4 mb-3">
                    <div className="card h-100">
                    <div className="card-body">
                        <h6 className="card-title">
                        {route.route_short_name && route.route_long_name
                            ? `${route.route_short_name} - ${route.route_long_name}`
                            : route.route_long_name || route.route_short_name || 'Unnamed Route'}
                        </h6>
                        <p className="card-text">
                        <small className="text-muted">
                            Route Type: {getRouteTypeName(route.route_type)}
                        </small>
                        </p>
                        {route.agency && (
                        <p className="card-text">
                            <small className="text-muted">
                            Agency: {route.agency.agency_name}
                            </small>
                        </p>
                        )}
                    </div>
                    </div>
                </div>
                ))}
            </div>
            ) : (
            <p><strong>No transit routes found within 1km.</strong></p>
            )}
        </>
    );
}

export default TransitRoutes;