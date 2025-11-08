// OpenRouteService API configuration
const ORS_API_KEY = '5b3ce3597851110001cf62480795a080c07c434ab2c8b064df11a863';

let markers = [];
let routingControl = null;

function initializeRouting(map) {
    // Click handler for the map
    map.on('click', function(e) {
        addMarker(e.latlng, map);
    });
}

function addMarker(latlng, map) {
    if (markers.length >= 2) {
        // Clear existing markers and route
        clearRoute();
    }

    const marker = L.marker(latlng).addTo(map);
    markers.push(marker);

    if (markers.length === 2) {
        calculateRoute(map);
    }
}

function clearRoute() {
    // Remove markers
    markers.forEach(marker => marker.remove());
    markers = [];

    // Remove existing route if any
    if (routingControl) {
        routingControl.remove();
        routingControl = null;
    }
}

async function calculateRoute(map) {
    const start = markers[0].getLatLng();
    const end = markers[1].getLatLng();

    try {
        const url = `https://api.openrouteservice.org/v2/directions/driving-car/geojson`;
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Accept': 'application/json, application/geo+json, application/gpx+xml, img/png; charset=utf-8',
                'Authorization': ORS_API_KEY,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                coordinates: [
                    [start.lng, start.lat],
                    [end.lng, end.lat]
                ]
            })
        });

        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        const data = await response.json();

        // Remove existing route if any
        if (routingControl) {
            routingControl.remove();
        }

        // Add the new route to the map
        routingControl = L.geoJSON(data, {
            style: {
                color: '#0073FF',
                weight: 6,
                opacity: 0.7
            }
        }).addTo(map);

        // Fit the map to show the entire route
        map.fitBounds(routingControl.getBounds());

    } catch (error) {
        console.error('Error calculating route:', error);
        alert('Failed to calculate route. Please try again.');
    }
}
