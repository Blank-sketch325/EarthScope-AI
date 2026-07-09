/**
 * Layer Configuration Service for Cesium Globe
 */

export const satelliteLayers = [
  {
    id: 'trueColor',
    label: 'True Color (Satellite)',
    type: 'imagery',
    createProvider: (Cesium) => new Cesium.MapboxStyleImageryProvider({
      styleId: 'satellite-v9',
      username: 'mapbox',
      accessToken: import.meta.env.VITE_MAPBOX_ACCESS_TOKEN,
      scaleFactor: true
    })
  },
  {
    id: 'blueMarble',
    label: 'Blue Marble',
    type: 'imagery',
    createProvider: (Cesium) => new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?',
      layer: 'BlueMarble_ShadedRelief_Bathymetry',
      style: 'default',
      tileMatrixSetID: '500m',
      format: 'image/jpeg',
      tilingScheme: new Cesium.GeographicTilingScheme(),
      maximumLevel: 8
    })
  },
  {
    id: 'nightLights',
    label: 'Night Lights',
    type: 'imagery',
    createProvider: (Cesium) => new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?',
      layer: 'VIIRS_CityLights_2012',
      style: 'default',
      tileMatrixSetID: '500m',
      format: 'image/jpeg',
      tilingScheme: new Cesium.GeographicTilingScheme(),
      maximumLevel: 8
    })
  },
  {
    id: 'street',
    label: 'Street Map',
    type: 'imagery',
    createProvider: (Cesium) => new Cesium.MapboxStyleImageryProvider({
      styleId: 'streets-v11',
      username: 'mapbox',
      accessToken: import.meta.env.VITE_MAPBOX_ACCESS_TOKEN,
      scaleFactor: true
    })
  },
  {
    id: 'hybrid',
    label: 'Hybrid Map',
    type: 'imagery',
    createProvider: (Cesium) => new Cesium.MapboxStyleImageryProvider({
      styleId: 'satellite-streets-v11',
      username: 'mapbox',
      accessToken: import.meta.env.VITE_MAPBOX_ACCESS_TOKEN,
      scaleFactor: true
    })
  },
  {
    id: 'terrain',
    label: '3D Terrain',
    type: 'terrain'
  }
];

export const weatherLayers = [
  {
    id: 'temperature',
    label: 'Temperature (AIRS)',
    layerName: 'AIRS_L3_Retrieved_Temperature_500hPa_Daily_Day',
    format: 'image/png',
    tileMatrixSet: '2km',
    createProvider: (Cesium) => new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?',
      layer: 'AIRS_L3_Retrieved_Temperature_500hPa_Daily_Day',
      style: 'default',
      tileMatrixSetID: '2km',
      format: 'image/png',
      tilingScheme: new Cesium.GeographicTilingScheme(),
      maximumLevel: 6
    })
  },
  {
    id: 'wind',
    label: 'Wind Speed (MERRA2)',
    createProvider: (Cesium) => new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?',
      layer: 'MERRA2_Wind_Speed_at_10m_Daily_Mean',
      style: 'default',
      tileMatrixSetID: '2km',
      format: 'image/png',
      tilingScheme: new Cesium.GeographicTilingScheme(),
      maximumLevel: 6
    })
  },
  {
    id: 'rain',
    label: 'Precipitation Rate (IMERG)',
    createProvider: (Cesium) => new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?',
      layer: 'IMERG_Precipitation_Rate',
      style: 'default',
      tileMatrixSetID: '2km',
      format: 'image/png',
      tilingScheme: new Cesium.GeographicTilingScheme(),
      maximumLevel: 6
    })
  },
  {
    id: 'clouds',
    label: 'Cloud Fraction (MODIS)',
    createProvider: (Cesium) => new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?',
      layer: 'MODIS_Terra_Cloud_Fraction_Day',
      style: 'default',
      tileMatrixSetID: '2km',
      format: 'image/png',
      tilingScheme: new Cesium.GeographicTilingScheme(),
      maximumLevel: 6
    })
  },
  {
    id: 'humidity',
    label: 'Relative Humidity (AIRS)',
    createProvider: (Cesium) => new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?',
      layer: 'AIRS_L3_Retrieved_Relative_Humidity_500hPa_Daily_Day',
      style: 'default',
      tileMatrixSetID: '2km',
      format: 'image/png',
      tilingScheme: new Cesium.GeographicTilingScheme(),
      maximumLevel: 6
    })
  },
  {
    id: 'pressure',
    label: 'Sea Level Pressure (MERRA2)',
    createProvider: (Cesium) => new Cesium.WebMapTileServiceImageryProvider({
      url: 'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/wmts.cgi?',
      layer: 'MERRA2_Sea_Level_Pressure_Daily_Mean',
      style: 'default',
      tileMatrixSetID: '2km',
      format: 'image/png',
      tilingScheme: new Cesium.GeographicTilingScheme(),
      maximumLevel: 6
    })
  }
];
