# Mappls Maps Integration Setup Guide

This guide will help you set up Mappls Maps (MapMyIndia) in your React application.

## Prerequisites

1. **Mappls Developer Account**: Sign up at [https://developer.mappls.com/](https://developer.mappls.com/)
2. **API Key & Auth Token**: Get your credentials from the Mappls Developer Console

## Installation

The Mappls Web Maps SDK has already been installed:

```bash
npm install mappls-web-maps
```

## Configuration

### Step 1: Get Your API Credentials

1. Go to [Mappls Developer Console](https://developer.mappls.com/)
2. Sign in to your account
3. Create a new project or select an existing one
4. Navigate to the "API Keys" section
5. Copy your:
   - **API Key**
   - **Authentication Token**
   - **Map ID** (optional, if you have a custom map)

### Step 2: Configure Your Credentials

Your API key is already configured: `tipncloeapqnzllkrorsuyebcgtzgrkxzgra`

You just need to provide your **Authentication Token**:

1. **Option 1: Use the Authentication Dialog (Recommended)**
   - Visit the Mappls Map page: `http://localhost:8081/mappls-map`
   - Click the key icon (🔑) in the map controls
   - Enter your authentication token in the dialog

2. **Option 2: Update Configuration File**
   - Open `src/config/secure-mappls.ts`
   - Replace `YOUR_MAPPLS_AUTH_TOKEN_HERE` with your actual auth token:

```typescript
const MAPPLS_CREDENTIALS = {
  apiKey: "tipncloeapqnzllkrorsuyebcgtzgrkxzgra", // Already configured
  authToken: "YOUR_ACTUAL_AUTH_TOKEN_HERE", // Replace this
  mapId: "YOUR_MAP_ID_HERE" // Optional
};
```

### Step 3: Test the Integration

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to the Mappls Map page:
   ```
   http://localhost:8081/mappls-map
   ```

3. You should see the Mappls map centered on Sikkim, India with monastery markers.

## Features

### ✅ Implemented Features

- **Interactive Map**: Full Mappls Maps integration with zoom controls
- **Monastery Markers**: Pre-configured markers for Sikkim monasteries
- **Location Services**: Get user's current location with permission handling
- **Route Calculation**: Calculate routes between user location and monasteries
- **Transport Modes**: Support for driving and walking directions
- **Dark Theme**: Tailwind CSS compatible dark theme
- **Responsive Design**: Works on desktop and mobile devices
- **Error Handling**: Comprehensive error handling and user feedback

### 🏔️ Monastery Locations

The map includes markers for these Sikkim monasteries:

1. **Rumtek Monastery** (East Sikkim)
2. **Pemayangtse Monastery** (West Sikkim)
3. **Tashiding Monastery** (West Sikkim)
4. **Enchey Monastery** (Gangtok)
5. **Phodong Monastery** (North Sikkim)
6. **Lachung Monastery** (North Sikkim)

### 🎨 Map Styles

The component supports multiple map styles:
- **Standard**: Default street map view
- **Satellite**: Aerial imagery
- **Terrain**: Topographical features
- **Hybrid**: Combination of satellite and street data

### 🧭 Navigation Features

- **Zoom Controls**: Built-in zoom in/out controls
- **Geolocation**: Get user's current location
- **Route Drawing**: Visual route display between locations
- **Transport Modes**: Driving and walking directions
- **Real-time Updates**: Live location tracking

## API Usage

### Basic Map Initialization

```typescript
import { getMapplsCredentials } from '@/config/mappls';

const credentials = getMapplsCredentials();
const map = new mappls.Map({
  container: 'map-container',
  center: [88.5, 27.5], // Sikkim coordinates
  zoom: 8,
  apiKey: credentials.apiKey,
  authToken: credentials.authToken
});
```

### Adding Markers

```typescript
const marker = new mappls.Marker({
  position: [88.6122, 27.2756], // Rumtek Monastery
  map: map
});
```

### Route Calculation

```typescript
const directionsService = new mappls.DirectionsService();
const directionsRenderer = new mappls.DirectionsRenderer({
  map: map
});

directionsService.route({
  origin: userLocation,
  destination: monasteryLocation,
  travelMode: mappls.TravelMode.DRIVING
}, (result, status) => {
  if (status === mappls.DirectionsStatus.OK) {
    directionsRenderer.setDirections(result);
  }
});
```

## Troubleshooting

### Common Issues

1. **"API Configuration Required" Error**
   - Make sure you've updated `src/config/mappls.ts` with your actual API credentials
   - Verify your API key and auth token are correct

2. **Map Not Loading**
   - Check your internet connection
   - Verify your API credentials are valid
   - Check browser console for error messages

3. **Location Permission Denied**
   - Enable location permissions in your browser
   - Make sure you're accessing the site over HTTPS (required for geolocation)

4. **Routes Not Calculating**
   - Ensure location access is granted
   - Check that both origin and destination coordinates are valid

### Browser Compatibility

- **Chrome**: Full support
- **Firefox**: Full support
- **Safari**: Full support
- **Edge**: Full support
- **Mobile Browsers**: Full support

## Security Notes

- Never commit your actual API credentials to version control
- Use environment variables for production deployments
- Regularly rotate your API keys for security

## Support

For Mappls Maps specific issues:
- [Mappls Developer Documentation](https://developer.mappls.com/documentation/)
- [Mappls Support](https://developer.mappls.com/support/)

For this implementation:
- Check the component code in `src/pages/MapplsMapNavigation.tsx`
- Review the configuration in `src/config/mappls.ts`

## Next Steps

1. **Customize Map Styles**: Modify the map appearance in the configuration
2. **Add More Locations**: Extend the monastery data with additional locations
3. **Implement Offline Maps**: Add offline map download functionality
4. **Add Custom Markers**: Create custom marker designs for different monastery types
5. **Integrate with Backend**: Connect with your backend API for dynamic data
