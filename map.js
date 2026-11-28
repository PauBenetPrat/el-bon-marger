// Map Module — Leaflet integration
// Shows: all barraques (numbered markers), simplified route, and live user position

(function () {
  "use strict";

  let map = null;
  let userMarker = null;
  let userAccuracyCircle = null;
  let watchId = null;
  let barracaMarkers = [];
  let routeLine = null;
  let isInitialized = false;

  // Custom icon for barraques (numbered)
  function createBarracaIcon(index) {
    return L.divIcon({
      className: "barraca-marker",
      html: `<div class="barraca-marker-inner">${index + 1}</div>`,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
    });
  }

  // Custom icon for user position
  const userIcon = L.divIcon({
    className: "user-marker",
    html: '<div class="user-marker-inner"></div>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  // Initialize the map (called once when map screen opens)
  function initMap() {
    if (isInitialized) return;

    map = L.map("map-container", {
      zoomControl: true,
      attributionControl: true,
    });

    // OpenStreetMap tiles (requires internet)
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);

    // Add barraca markers
    barraques.forEach((barraca, index) => {
      const marker = L.marker([barraca.lat, barraca.lng], {
        icon: createBarracaIcon(index),
      }).bindPopup(`<strong>${barraca.name}</strong><br>${barraca.id}`);
      marker.addTo(map);
      barracaMarkers.push(marker);
    });

    // Draw simplified route (connects barraques in order)
    const routeCoords = barraques.map((b) => [b.lat, b.lng]);
    routeLine = L.polyline(routeCoords, {
      color: "#2d5016",
      weight: 3,
      opacity: 0.7,
      dashArray: "8, 8",
    }).addTo(map);

    // Fit map to show all barraques
    const group = L.featureGroup(barracaMarkers);
    map.fitBounds(group.getBounds().pad(0.1));

    // Load real GPX route from Wikiloc
    loadGpxRoute();

    // Start tracking user position
    startLocationTracking();

    isInitialized = true;
  }

  // Start GPS tracking
  function startLocationTracking() {
    if (!navigator.geolocation) {
      console.warn("Geolocation not supported");
      return;
    }

    // Clear any existing watch
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
    }

    watchId = navigator.geolocation.watchPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = position.coords.accuracy;

        updateUserMarker(lat, lng, accuracy);
      },
      (error) => {
        console.warn("Geolocation error:", error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  }

  // Update user marker on map
  function updateUserMarker(lat, lng, accuracy) {
    if (!map) return;

    if (userMarker) {
      userMarker.setLatLng([lat, lng]);
      userAccuracyCircle.setLatLng([lat, lng]);
      userAccuracyCircle.setRadius(accuracy);
    } else {
      userMarker = L.marker([lat, lng], { icon: userIcon })
        .bindPopup("📍 Tu ets aquí")
        .addTo(map);

      userAccuracyCircle = L.circle([lat, lng], {
        radius: accuracy,
        color: "#4285f4",
        fillColor: "#4285f4",
        fillOpacity: 0.15,
        weight: 1,
      }).addTo(map);

      // Center map on user first time
      map.setView([lat, lng], 16);
    }
  }

  // Highlight current target barraca
  function highlightCurrentBarraca(index) {
    barracaMarkers.forEach((marker, i) => {
      const el = marker.getElement();
      if (!el) return;
      const inner = el.querySelector(".barraca-marker-inner");
      if (!inner) return;

      if (i === index) {
        inner.classList.add("current");
      } else {
        inner.classList.remove("current");
      }
    });
  }

  // Center map on user position
  function centerOnUser() {
    if (userMarker) {
      map.setView(userMarker.getLatLng(), 17);
    }
  }

  // Invalidate map size (call when showing map after display:none)
  function refreshMap() {
    if (map) {
      setTimeout(() => map.invalidateSize(), 100);
    }
  }

  // Load and parse GPX route from Wikiloc
  function loadGpxRoute() {
    fetch("ruta-barraques-pedra-seca-2026.gpx")
      .then((response) => response.text())
      .then((gpxText) => {
        const parser = new DOMParser();
        const gpxDoc = parser.parseFromString(gpxText, "application/xml");
        
        // Extract all track points
        const trackPoints = gpxDoc.querySelectorAll("trkpt");
        const coords = [];
        
        trackPoints.forEach((pt) => {
          const lat = parseFloat(pt.getAttribute("lat"));
          const lng = parseFloat(pt.getAttribute("lon"));
          if (!isNaN(lat) && !isNaN(lng)) {
            coords.push([lat, lng]);
          }
        });
        
        if (coords.length > 0) {
          // Remove simplified route if exists
          if (routeLine) {
            map.removeLayer(routeLine);
          }
          
          // Draw real GPX route
          routeLine = L.polyline(coords, {
            color: "#2d5016",
            weight: 4,
            opacity: 0.8,
            lineJoin: "round",
          }).addTo(map);
          
          console.log(`GPX route loaded: ${coords.length} points`);
        }
      })
      .catch((error) => {
        console.warn("Could not load GPX route, using simplified route:", error);
      });
  }

  // Public API
  window.GameMap = {
    init: initMap,
    highlightCurrent: highlightCurrentBarraca,
    centerOnUser: centerOnUser,
    refresh: refreshMap,
  };
})();
