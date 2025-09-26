// Mappls Maps Configuration Example
// Copy this file to mappls.ts and add your actual API credentials

export const MAPPLS_CONFIG = {
  // Your Mappls API Key - Get this from https://developer.mappls.com/
  apiKey: "YOUR_MAPPLS_API_KEY_HERE",
  
  // Your Mappls Authentication Token - Get this from https://developer.mappls.com/
  authToken: "YOUR_MAPPLS_AUTH_TOKEN_HERE", // You'll need to provide this
  
  // Optional: Your custom Map ID (if you have one)
  mapId: "YOUR_MAP_ID_HERE",
  
  // Map configuration
  defaultCenter: [88.5, 27.5] as [number, number], // Sikkim center coordinates
  defaultZoom: 8,
  
  // Map styles available
  mapStyles: {
    STANDARD: 'standard',
    SATELLITE: 'satellite',
    TERRAIN: 'terrain',
    HYBRID: 'hybrid'
  },
  
  // Travel modes for routing
  travelModes: {
    DRIVING: 'driving',
    WALKING: 'walking',
    TRANSIT: 'transit'
  }
};

// Validation function to check if API keys are configured
export const validateMapplsConfig = (): boolean => {
  return (
    MAPPLS_CONFIG.apiKey !== "YOUR_MAPPLS_API_KEY_HERE" &&
    MAPPLS_CONFIG.authToken !== "YOUR_MAPPLS_AUTH_TOKEN_HERE" &&
    MAPPLS_CONFIG.apiKey.length > 0 &&
    MAPPLS_CONFIG.authToken.length > 0
  );
};

// Get API credentials with validation
export const getMapplsCredentials = () => {
  if (!validateMapplsConfig()) {
    throw new Error('Mappls API credentials not configured. Please update src/config/mappls.ts with your actual API keys.');
  }
  
  return {
    apiKey: MAPPLS_CONFIG.apiKey,
    authToken: MAPPLS_CONFIG.authToken,
    mapId: MAPPLS_CONFIG.mapId !== "YOUR_MAP_ID_HERE" ? MAPPLS_CONFIG.mapId : undefined
  };
};