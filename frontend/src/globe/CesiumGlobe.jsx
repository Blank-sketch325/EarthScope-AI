import React, { useEffect, useRef } from 'react';
import { Plus, Minus } from 'lucide-react';
import { satelliteLayers, weatherLayers } from './layers';

// Inline debounce helper
function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

// Check if Cesium viewer is initialized and not destroyed
const isViewerActive = (viewer) => viewer && !viewer.isDestroyed();

// Camera bounds lookup in degrees
function getCameraViewBounds(viewer, Cesium) {
  if (!isViewerActive(viewer)) return { minLat: -60, maxLat: 75, minLng: -180, maxLng: 180 };

  const camera = viewer.camera;
  const scene = viewer.scene;
  const globe = scene.globe;
  
  const canvas = viewer.canvas;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  
  const points = [
    new Cesium.Cartesian2(0, 0),
    new Cesium.Cartesian2(width, 0),
    new Cesium.Cartesian2(0, height),
    new Cesium.Cartesian2(width, height),
    new Cesium.Cartesian2(width / 2, height / 2)
  ];
  
  let minLat = 90;
  let maxLat = -90;
  let minLng = 180;
  let maxLng = -180;
  let validCount = 0;
  
  points.forEach(pt => {
    const ray = camera.getPickRay(pt);
    const cartesian = globe.pick(ray, scene);
    if (cartesian) {
      const cartographic = Cesium.Cartographic.fromCartesian(cartesian);
      const lat = Cesium.Math.toDegrees(cartographic.latitude);
      const lng = Cesium.Math.toDegrees(cartographic.longitude);
      
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
      validCount++;
    }
  });
  
  if (validCount < 5) {
    const cameraRect = camera.computeViewRectangle();
    if (cameraRect) {
      return {
        minLat: Cesium.Math.toDegrees(cameraRect.south),
        maxLat: Cesium.Math.toDegrees(cameraRect.north),
        minLng: Cesium.Math.toDegrees(cameraRect.west),
        maxLng: Cesium.Math.toDegrees(cameraRect.east)
      };
    }
  }
  
  if (validCount === 0) {
    return { minLat: -60, maxLat: 75, minLng: -180, maxLng: 180 };
  }
  
  return { minLat, maxLat, minLng, maxLng };
}

function CesiumGlobe({ 
  events, 
  hotspots, 
  activeSatellite = 'trueColor', 
  activeWeather = {}, 
  activeDisasters = {},
  wildfireRiskEnabled = false,
  wildfireRiskOpacity = 0.6,
  onCellClick,
  onViewportChange,
  refreshTrigger = 0
}) {
  const containerRef = useRef(null);
  const viewerRef = useRef(null);
  const weatherLayersRef = useRef({});
  const gridEntitiesRef = useRef([]);

  // Initialize Cesium Viewer
  useEffect(() => {
    if (typeof window === 'undefined' || !window.Cesium) {
      console.error('CesiumJS CDN is not loaded.');
      return;
    }

    window.Cesium.Ion.defaultAccessToken = import.meta.env.VITE_CESIUM_ACCESS_TOKEN;

    const initialConfig = satelliteLayers.find(l => l.id === 'trueColor');
    const initialProvider = initialConfig.createProvider(window.Cesium);

    const viewer = new window.Cesium.Viewer(containerRef.current, {
      animation: false,
      timeline: false,
      baseLayerPicker: false,
      geocoder: false,
      homeButton: false,
      infoBox: false, 
      sceneModePicker: false,
      selectionIndicator: false,
      navigationHelpButton: false,
      scene3DOnly: true,
      useBrowserRecommendedResolution: false,
      baseLayer: new window.Cesium.ImageryLayer(initialProvider),
    });

    viewerRef.current = viewer;
    viewer.scene.skyAtmosphere.show = true;
    viewer.scene.globe.enableLighting = true;

    // Emit initial viewport bounds after a short delay for the globe to settle
    setTimeout(() => {
      if (isViewerActive(viewer) && onViewportChange) {
        const bounds = getCameraViewBounds(viewer, window.Cesium);
        onViewportChange(bounds);
      }
    }, 1500);

    return () => {
      if (viewerRef.current && !viewerRef.current.isDestroyed()) {
        viewerRef.current.destroy();
      }
      viewerRef.current = null;
    };
  }, []);

  // Emit viewport bounds on camera move for server-side event filtering
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!isViewerActive(viewer) || !window.Cesium || !onViewportChange) return;
    const Cesium = window.Cesium;

    const handleViewportChange = debounce(() => {
      if (!isViewerActive(viewer)) return;
      const bounds = getCameraViewBounds(viewer, Cesium);
      onViewportChange(bounds);
    }, 400);

    viewer.camera.moveEnd.addEventListener(handleViewportChange);
    return () => {
      if (isViewerActive(viewer)) {
        viewer.camera.moveEnd.removeEventListener(handleViewportChange);
      }
    };
  }, [onViewportChange]);

  // Handle Satellite Base Layer & Terrain updates
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!isViewerActive(viewer) || !window.Cesium) return;
    const Cesium = window.Cesium;

    const satelliteConfig = satelliteLayers.find(l => l.id === activeSatellite);
    if (!satelliteConfig) return;

    if (activeSatellite === 'terrain') {
      Cesium.createWorldTerrainAsync().then(terrain => {
        if (isViewerActive(viewer)) {
          viewer.terrainProvider = terrain;
        }
      });
      const trueColorConfig = satelliteLayers.find(l => l.id === 'trueColor');
      const trueColorProvider = trueColorConfig.createProvider(Cesium);
      if (viewer.imageryLayers.length > 0) {
        viewer.imageryLayers.remove(viewer.imageryLayers.get(0));
      }
      viewer.imageryLayers.addImageryProvider(trueColorProvider, 0);
    } else {
      viewer.terrainProvider = new Cesium.EllipsoidTerrainProvider();
      const newProvider = satelliteConfig.createProvider(Cesium);
      if (viewer.imageryLayers.length > 0) {
        viewer.imageryLayers.remove(viewer.imageryLayers.get(0));
      }
      viewer.imageryLayers.addImageryProvider(newProvider, 0);
    }
  }, [activeSatellite]);

  // Handle Weather Layers updates
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!isViewerActive(viewer) || !window.Cesium) return;
    const Cesium = window.Cesium;

    Object.keys(weatherLayersRef.current).forEach(id => {
      if (!activeWeather[id]) {
        viewer.imageryLayers.remove(weatherLayersRef.current[id]);
        delete weatherLayersRef.current[id];
      }
    });

    Object.keys(activeWeather).forEach(id => {
      if (activeWeather[id] && !weatherLayersRef.current[id]) {
        const config = weatherLayers.find(l => l.id === id);
        if (config) {
          const provider = config.createProvider(Cesium);
          const layer = viewer.imageryLayers.addImageryProvider(provider);
          layer.alpha = 0.65;
          weatherLayersRef.current[id] = layer;
        }
      }
    });
  }, [activeWeather]);

  // Update entity markers
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!isViewerActive(viewer) || !window.Cesium) return;
    const Cesium = window.Cesium;

    // Filter and keep grid entities while clearing disaster entities
    const gridIds = new Set(gridEntitiesRef.current.map(e => e.id));
    const entitiesToRemove = [];
    
    for (let i = 0; i < viewer.entities.values.length; i++) {
      const ent = viewer.entities.values[i];
      if (!gridIds.has(ent.id)) {
        entitiesToRemove.push(ent);
      }
    }
    
    entitiesToRemove.forEach(ent => {
      if (isViewerActive(viewer)) {
        viewer.entities.remove(ent);
      }
    });

    if (events) {
      events.forEach((event) => {
        if (!event.location || event.location.length !== 2) return;
        const [lat, lng] = event.location;

        let disasterType = event.category?.toLowerCase();
        if (disasterType === 'storm') {
          disasterType = 'cyclone';
        }
        if (activeDisasters && activeDisasters[disasterType] === false) {
          return;
        }

        let color = Cesium.Color.CYAN;
        if (event.category === 'wildfire') {
          color = Cesium.Color.RED;
        } else if (event.category === 'volcano') {
          color = Cesium.Color.GOLD;
        } else if (event.category === 'flood') {
          color = Cesium.Color.BLUE;
        }

        if (isViewerActive(viewer)) {
          viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(lng, lat),
            point: {
              pixelSize: 10,
              color: color,
              outlineColor: Cesium.Color.WHITE,
              outlineWidth: 2,
            },
            label: {
              text: event.title.split(' - ')[0],
              font: '11px Orbitron, sans-serif',
              fillColor: Cesium.Color.WHITE,
              outlineColor: Cesium.Color.BLACK,
              outlineWidth: 1,
              style: Cesium.LabelStyle.FILL_AND_OUTLINE,
              verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
              pixelOffset: new Cesium.Cartesian2(0, -12),
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0.0, 6000000.0),
            }
          });
        }
      });
    }

    if (hotspots) {
      hotspots.forEach((spot) => {
        if (!spot.location || spot.location.length !== 2) return;
        const [lat, lng] = spot.location;

        if (activeDisasters && activeDisasters['wildfire'] === false) {
          return;
        }

        if (isViewerActive(viewer)) {
          viewer.entities.add({
            position: Cesium.Cartesian3.fromDegrees(lng, lat),
            point: {
              pixelSize: 5,
              color: Cesium.Color.RED,
              outlineColor: Cesium.Color.ORANGE,
              outlineWidth: 1,
              distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0.0, 5000000.0),
            }
          });
        }
      });
    }
  }, [events, hotspots, activeDisasters]);

  // Handle Dynamic AI Prediction Risk Grid Rendering
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!isViewerActive(viewer) || !window.Cesium) return;
    const Cesium = window.Cesium;

    const clearRiskGrid = () => {
      if (!isViewerActive(viewer)) return;
      gridEntitiesRef.current.forEach(entity => {
        viewer.entities.remove(entity);
      });
      gridEntitiesRef.current = [];
    };

    if (!wildfireRiskEnabled) {
      clearRiskGrid();
      return;
    }

    const fetchAndRenderRiskGrid = async (bounds) => {
      if (!isViewerActive(viewer)) return;
      const query = new URLSearchParams({
        hazard: 'wildfire',
        minLat: bounds.minLat.toString(),
        maxLat: bounds.maxLat.toString(),
        minLng: bounds.minLng.toString(),
        maxLng: bounds.maxLng.toString(),
        resolution: '0.25' 
      });

      try {
        const response = await fetch(`http://localhost:5000/api/risk/grid?${query.toString()}`);
        if (!response.ok) throw new Error('Failed to fetch risk grid');
        const gridCells = await response.json();

        // Safety check after async fetch completes
        if (!isViewerActive(viewer)) return;

        // Clear existing grid first
        clearRiskGrid();

        gridCells.forEach((cell, idx) => {
          if (!isViewerActive(viewer)) return;

          const halfRes = cell.resolution / 2;
          const west = cell.longitude - halfRes;
          const south = cell.latitude - halfRes;
          const east = cell.longitude + halfRes;
          const north = cell.latitude + halfRes;

          let baseColor = Cesium.Color.GREEN;
          if (cell.risk === 'Moderate') baseColor = Cesium.Color.YELLOW;
          else if (cell.risk === 'High') baseColor = Cesium.Color.ORANGE;
          else if (cell.risk === 'Extreme') baseColor = Cesium.Color.RED;

          const cellEntity = viewer.entities.add({
            id: `risk_cell_${idx}_${Date.now()}`,
            rectangle: {
              coordinates: Cesium.Rectangle.fromDegrees(west, south, east, north),
              material: baseColor.withAlpha(cell.confidence * wildfireRiskOpacity),
              outline: true,
              outlineColor: Cesium.Color.BLACK.withAlpha(0.2),
              outlineWidth: 1
            },
            properties: {
              type: 'risk_cell',
              latitude: cell.latitude,
              longitude: cell.longitude,
              probability: cell.probability,
              risk: cell.risk,
              confidence: cell.confidence,
              explanation: cell.explanation,
              featureImportance: cell.feature_importance,
              lastUpdate: cell.lastUpdate
            }
          });

          gridEntitiesRef.current.push(cellEntity);
        });

      } catch (err) {
        console.error('[Cesium Globe] Grid fetch or render failure:', err);
      }
    };

    const handleCameraChange = debounce(async () => {
      if (!isViewerActive(viewer)) return;
      const bounds = getCameraViewBounds(viewer, Cesium);
      await fetchAndRenderRiskGrid(bounds);
    }, 600);

    viewer.camera.moveEnd.addEventListener(handleCameraChange);
    
    // Initial fetch
    const initialBounds = getCameraViewBounds(viewer, Cesium);
    fetchAndRenderRiskGrid(initialBounds);

    return () => {
      if (isViewerActive(viewer)) {
        viewer.camera.moveEnd.removeEventListener(handleCameraChange);
      }
      clearRiskGrid();
    };
  }, [wildfireRiskEnabled, wildfireRiskOpacity, refreshTrigger]);

  // Click Handler for Selection
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!isViewerActive(viewer) || !window.Cesium) return;
    const Cesium = window.Cesium;

    const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
    
    handler.setInputAction((click) => {
      if (!isViewerActive(viewer)) return;
      const picked = viewer.scene.pick(click.position);
      if (Cesium.defined(picked) && picked.id && picked.id.properties) {
        const props = picked.id.properties;
        if (props.type && props.type.getValue() === 'risk_cell') {
          const cellData = {
            latitude: props.latitude.getValue(),
            longitude: props.longitude.getValue(),
            probability: props.probability.getValue(),
            risk: props.risk.getValue(),
            confidence: props.confidence.getValue(),
            explanation: props.explanation.getValue(),
            featureImportance: props.featureImportance.getValue(),
            lastUpdate: props.lastUpdate.getValue(),
          };
          if (onCellClick) {
            onCellClick(cellData);
          }
        }
      }
    }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

    return () => {
      handler.destroy();
    };
  }, [onCellClick]);

  const handleZoomIn = () => {
    const viewer = viewerRef.current;
    if (isViewerActive(viewer) && window.Cesium) {
      const cameraHeight = viewer.camera.positionCartographic.height;
      viewer.camera.zoomIn(cameraHeight * 0.3);
    }
  };

  const handleZoomOut = () => {
    const viewer = viewerRef.current;
    if (isViewerActive(viewer) && window.Cesium) {
      const cameraHeight = viewer.camera.positionCartographic.height;
      viewer.camera.zoomOut(cameraHeight * 0.3);
    }
  };

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div 
        ref={containerRef} 
        style={{ width: '100%', height: '100%', borderRadius: '8px', overflow: 'hidden' }} 
      />
      
      <div style={styles.controls}>
        <button className="nasa-btn" onClick={handleZoomIn} style={styles.btn} title="Zoom In">
          <Plus size={16} className="glow-cyan" />
        </button>
        <button className="nasa-btn" onClick={handleZoomOut} style={styles.btn} title="Zoom Out">
          <Minus size={16} className="glow-cyan" />
        </button>
      </div>
    </div>
  );
}

const styles = {
  controls: {
    position: 'absolute',
    top: '20px',
    right: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    zIndex: 100,
  },
  btn: {
    padding: '8px',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(9, 13, 22, 0.85)',
    border: '1px solid rgba(0, 242, 254, 0.4)',
    borderRadius: '4px',
  },
};

export default CesiumGlobe;
