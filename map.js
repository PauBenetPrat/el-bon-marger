// Map Module — Leaflet integration
// Shows: all barraques (numbered markers), GPX route, and live user position
// Supports thumbnail view and fullscreen view

(function () {
  "use strict";

  // Two map instances: one for go_to screen, one for question screen
  // They share the same data but are independent Leaflet maps
  let maps = {
    goTo: null,
    question: null,
    fullscreen: null,
  };
  let userMarkers = {};
  let userAccuracyCircles = {};
  let watchId = null;
  let barracaMarkersList = { goTo: [], question: [], fullscreen: [] };
  let routeLines = {};
  let isInitialized = { goTo: false, question: false };
  let currentView = "goTo"; // Track which screen we're on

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

  // Get current route's data
  function getCurrentBarraques() {
    return window.barraques || [];
  }

  function getCurrentGpxFile() {
    if (window.currentRoute && window.currentRoute.gpxFile) {
      return window.currentRoute.gpxFile;
    }
    // Expose currentRoute from app.js
    return "ruta-barraques-pedra-seca-2026.gpx";
  }

  // Initialize a map instance for a specific container
  function initMapForContainer(containerId, mapKey) {
    if (maps[mapKey]) return maps[mapKey];

    const container = document.getElementById(containerId);
    if (!container) return null;

    const map = L.map(containerId, {
      zoomControl: true,
      attributionControl: false, // Hide attribution in thumbnail
    });

    // OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap",
    }).addTo(map);

    // Add barraca markers
    const currentBarraques = getCurrentBarraques();
    barracaMarkersList[mapKey] = [];
    currentBarraques.forEach((barraca, index) => {
      const marker = L.marker([barraca.lat, barraca.lng], {
        icon: createBarracaIcon(index),
      }).bindPopup(`<strong>${barraca.name}</strong><br>${barraca.id}`);
      marker.addTo(map);
      barracaMarkersList[mapKey].push(marker);
    });

    // Draw route (will be replaced by GPX when loaded)
    const routeCoords = currentBarraques.map((b) => [b.lat, b.lng]);
    routeLines[mapKey] = L.polyline(routeCoords, {
      color: "#2d5016",
      weight: mapKey === "fullscreen" ? 4 : 2,
      opacity: 0.7,
      dashArray: mapKey === "fullscreen" ? null : "4, 4",
    }).addTo(map);

    // Fit map to show all barraques
    if (barracaMarkersList[mapKey].length > 0) {
      const group = L.featureGroup(barracaMarkersList[mapKey]);
      map.fitBounds(group.getBounds().pad(0.1));
    }

    // Load GPX route for this route
    loadGpxRouteForMap(map, mapKey);

    maps[mapKey] = map;
    return map;
  }

  // Initialize map for current screen
  function initMap() {
    const containerId = currentView === "goTo" ? "map-container-go-to" : "map-container-question";
    const mapKey = currentView;
    
    if (!isInitialized[mapKey]) {
      initMapForContainer(containerId, mapKey);
      isInitialized[mapKey] = true;
      startLocationTracking();
    }
    
    // Refresh map size
    if (maps[mapKey]) {
      setTimeout(() => maps[mapKey].invalidateSize(), 100);
    }
  }

  // Load GPX route for a specific map
  function loadGpxRouteForMap(map, mapKey) {
    const gpxFile = getCurrentGpxFile();
    fetch(gpxFile)
      .then((response) => response.text())
      .then((gpxText) => {
        const parser = new DOMParser();
        const gpxDoc = parser.parseFromString(gpxText, "application/xml");
        
        const trackPoints = gpxDoc.querySelectorAll("trkpt");
        const coords = [];
        
        trackPoints.forEach((pt) => {
          const lat = parseFloat(pt.getAttribute("lat"));
          const lng = parseFloat(pt.getAttribute("lon"));
          if (!isNaN(lat) && !isNaN(lng)) {
            coords.push([lat, lng]);
          }
        });
        
        if (coords.length > 0 && routeLines[mapKey]) {
          map.removeLayer(routeLines[mapKey]);
          
          routeLines[mapKey] = L.polyline(coords, {
            color: "#2d5016",
            weight: mapKey === "fullscreen" ? 4 : 2,
            opacity: 0.8,
            lineJoin: "round",
          }).addTo(map);
        }
      })
      .catch((error) => {
        console.warn(`Could not load GPX for ${mapKey}:`, error);
      });
  }

  // Start GPS tracking (updates all active maps)
  function startLocationTracking() {
    if (!navigator.geolocation) {
      console.warn("Geolocation not supported");
      return;
    }

    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
    }

    watchId = navigator.geolocation.watchPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        const accuracy = position.coords.accuracy;

        // Update user marker on all maps
        Object.keys(maps).forEach((key) => {
          if (maps[key]) {
            updateUserMarker(key, lat, lng, accuracy);
          }
        });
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

  // Update user marker on a specific map
  function updateUserMarker(mapKey, lat, lng, accuracy) {
    const map = maps[mapKey];
    if (!map) return;

    if (userMarkers[mapKey]) {
      userMarkers[mapKey].setLatLng([lat, lng]);
      userAccuracyCircles[mapKey].setLatLng([lat, lng]);
      userAccuracyCircles[mapKey].setRadius(accuracy);
    } else {
      userMarkers[mapKey] = L.marker([lat, lng], { icon: userIcon })
        .bindPopup("📍 Tu ets aquí")
        .addTo(map);

      userAccuracyCircles[mapKey] = L.circle([lat, lng], {
        radius: accuracy,
        color: "#4285f4",
        fillColor: "#4285f4",
        fillOpacity: 0.15,
        weight: 1,
      }).addTo(map);

      // Center map on user first time (only fullscreen)
      if (mapKey === "fullscreen") {
        map.setView([lat, lng], 16);
      }
    }
  }

  // Highlight current target barraca
  function highlightCurrentBarraca(index) {
    Object.keys(barracaMarkersList).forEach((mapKey) => {
      barracaMarkersList[mapKey].forEach((marker, i) => {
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
    });
  }

  // Center map on user position
  function centerOnUser(mapKey) {
    const map = maps[mapKey];
    if (map && userMarkers[mapKey]) {
      map.setView(userMarkers[mapKey].getLatLng(), 17);
    }
  }

  // Set current view (called from app.js)
  function setCurrentView(view) {
    currentView = view;
  }

  // Open fullscreen map
  function openFullscreen() {
    if (!maps.fullscreen) {
      initMapForContainer("map-container", "fullscreen");
    }
    
    // Copy current view state to fullscreen
    const sourceMap = maps[currentView];
    if (sourceMap) {
      maps.fullscreen.setView(sourceMap.getCenter(), sourceMap.getZoom());
    }
    
    setTimeout(() => {
      if (maps.fullscreen) {
        maps.fullscreen.invalidateSize();
      }
    }, 100);
  }

  // Close fullscreen map
  function closeFullscreen() {
    // Nothing to do, just switch back to thumbnail view
  }

  // Invalidate map size (call when showing map)
  function refreshMap() {
    const mapKey = currentView;
    if (maps[mapKey]) {
      setTimeout(() => maps[mapKey].invalidateSize(), 100);
    }
  }

  // Reset all map instances (call when switching routes)
  function resetAll() {
    // Remove all map instances
    Object.keys(maps).forEach((key) => {
      if (maps[key]) {
        maps[key].remove();
        maps[key] = null;
      }
    });

    // Reset tracking
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }

    // Reset state
    userMarkers = {};
    userAccuracyCircles = {};
    barracaMarkersList = { goTo: [], question: [], fullscreen: [] };
    routeLines = {};
    isInitialized = { goTo: false, question: false };
  }

  // Public API
  window.GameMap = {
    init: initMap,
    highlightCurrent: highlightCurrentBarraca,
    centerOnUser: centerOnUser,
    refresh: refreshMap,
    setCurrentView: setCurrentView,
    openFullscreen: openFullscreen,
    closeFullscreen: closeFullscreen,
    resetAll: resetAll,
  };
})();
