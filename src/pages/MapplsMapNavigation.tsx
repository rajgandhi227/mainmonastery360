import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { 
  MapPin, 
  Navigation, 
  Route, 
  Download, 
  Wifi, 
  WifiOff, 
  Car, 
  Train, 
  Clock, 
  Ruler, 
  Search,
  Star,
  Camera,
  Info,
  Compass,
  Layers,
  Settings,
  Map,
  AlertCircle,
  CheckCircle,
  XCircle,
  MapIcon,
  Key
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { MAPPLS_CONFIG, validateMapplsConfig, getMapplsCredentials } from "@/config/secure-mappls";

interface Monastery {
  id: number;
  name: string;
  location: string;
  coordinates: [number, number]; // [lng, lat]
  description: string;
  image: string;
  rating: number;
  visitors: string;
  founded: string;
  architecture: string;
  altitude: string;
  virtualTour: boolean;
}

interface RouteInfo {
  distance: string;
  duration: string;
  mode: 'driving' | 'walking';
  steps: string[];
}

const MapplsMapNavigation = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [selectedMonastery, setSelectedMonastery] = useState<Monastery | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTransport, setSelectedTransport] = useState<'driving' | 'walking'>('driving');
  const [showOfflineDialog, setShowOfflineDialog] = useState(false);
  const [locationPermission, setLocationPermission] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [isFallbackMap, setIsFallbackMap] = useState(false);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const { toast } = useToast();

  // Sample monastery data for Sikkim
  const monasteries: Monastery[] = [
    {
      id: 1,
      name: "Rumtek Monastery",
      location: "East Sikkim",
      coordinates: [88.6122, 27.2756],
      description: "The largest monastery in Sikkim and seat of the Karmapa",
      image: "/api/placeholder/400/300",
      rating: 4.8,
      visitors: "2.3k",
      founded: "1740s",
      architecture: "Tibetan",
      altitude: "1,550m",
      virtualTour: true
    },
    {
      id: 2,
      name: "Pemayangtse Monastery",
      location: "West Sikkim",
      coordinates: [88.2000, 27.3000],
      description: "Perfect Sublime Lotus monastery, one of the oldest in Sikkim",
      image: "/api/placeholder/400/300",
      rating: 4.6,
      visitors: "1.8k",
      founded: "1705",
      architecture: "Nyingma",
      altitude: "2,085m",
      virtualTour: true
    },
    {
      id: 3,
      name: "Tashiding Monastery",
      location: "West Sikkim",
      coordinates: [88.1500, 27.2500],
      description: "Sacred monastery on a hilltop between Rangit and Rathong rivers",
      image: "/api/placeholder/400/300",
      rating: 4.7,
      visitors: "1.5k",
      founded: "1641",
      architecture: "Nyingma",
      altitude: "1,465m",
      virtualTour: false
    },
    {
      id: 4,
      name: "Enchey Monastery",
      location: "Gangtok",
      coordinates: [88.6122, 27.3331],
      description: "Beautiful monastery with stunning views of Kanchenjunga",
      image: "/api/placeholder/400/300",
      rating: 4.5,
      visitors: "1.2k",
      founded: "1909",
      architecture: "Gelug",
      altitude: "1,575m",
      virtualTour: true
    },
    {
      id: 5,
      name: "Phodong Monastery",
      location: "North Sikkim",
      coordinates: [88.5500, 27.4000],
      description: "One of the six major monasteries of Sikkim",
      image: "/api/placeholder/400/300",
      rating: 4.4,
      visitors: "1.0k",
      founded: "1740",
      architecture: "Kagyu",
      altitude: "1,400m",
      virtualTour: false
    },
    {
      id: 6,
      name: "Lachung Monastery",
      location: "North Sikkim",
      coordinates: [88.7500, 27.7000],
      description: "Monastery in the beautiful Lachung valley",
      image: "/api/placeholder/400/300",
      rating: 4.3,
      visitors: "800",
      founded: "1880",
      architecture: "Nyingma",
      altitude: "2,700m",
      virtualTour: false
    }
  ];

  // Check location permission on component mount
  useEffect(() => {
    const checkLocationPermission = async () => {
      if ('permissions' in navigator) {
        try {
          const permission = await navigator.permissions.query({ name: 'geolocation' as PermissionName });
          setLocationPermission(permission.state);
          
          permission.onchange = () => {
            setLocationPermission(permission.state);
          };
        } catch (error) {
          console.log('Permission API not supported');
          setLocationPermission('unknown');
        }
      } else {
        setLocationPermission('unknown');
      }
    };

    checkLocationPermission();
  }, []);

  // Initialize Mappls Map
  useEffect(() => {
    const initializeMapplsMap = async () => {
      if (!mapRef.current) return;

      try {
        // Check if API key is configured (static key flow)
        if (!validateMapplsConfig()) {
          toast({
            title: "Map Key Missing",
            description: "Mappls API key is not configured.",
            variant: "destructive",
            duration: 5000,
          });
          return;
        }

        const credentials = getMapplsCredentials();

        // Load Mappls Web Maps SDK
        const mappls = await import('mappls-web-maps');
        
        // Initialize Mappls Map
        const mapInstance = new mappls.Map({
          container: mapRef.current,
          center: MAPPLS_CONFIG.defaultCenter,
          zoom: MAPPLS_CONFIG.defaultZoom,
          mapType: mappls.MapType.MAP_INDIA,
          mapStyle: mappls.MapStyle.STANDARD,
          apiKey: credentials.apiKey,
          mapId: credentials.mapId
        });

        // Add map event listeners
        mapInstance.on('load', () => {
          console.log('Mappls Map loaded successfully');
          setMapLoaded(true);
          setMap(mapInstance);
          
          toast({
            title: "Mappls Map Loaded",
            description: "Interactive map is ready for navigation.",
            duration: 2000,
          });

          // Add monastery markers
          addMonasteryMarkers(mapInstance);
        });

        mapInstance.on('error', (e: any) => {
          console.error('Mappls Map error:', e);
          toast({
            title: "Map Loading Error",
            description: "Failed to load Mappls map. Please check your API credentials.",
            variant: "destructive",
            duration: 5000,
          });
          // Attempt fallback map if Mappls errors after init
          initializeFallbackOsmMap();
        });

        // Add navigation controls
        mapInstance.addControl(new mappls.NavigationControl(), 'top-right');
        
        // Add geolocate control
        const geolocateControl = new mappls.GeolocateControl({
          positionOptions: {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
          },
          trackUserLocation: true,
          showUserHeading: true
        });

        // Handle geolocate events
        geolocateControl.on('geolocate', (e: any) => {
          const { longitude, latitude } = e.coords;
          setUserLocation([longitude, latitude]);
          setLocationError(null);
          toast({
            title: "Location Found",
            description: "Your current location has been detected successfully.",
            duration: 3000,
          });
        });

        geolocateControl.on('error', (e: any) => {
          console.error('Geolocate error:', e);
          setLocationError('Failed to get your location. Please check your browser settings.');
          toast({
            title: "Location Error",
            description: "Unable to access your location. Please check your browser permissions.",
            variant: "destructive",
            duration: 5000,
          });
        });

        mapInstance.addControl(geolocateControl, 'top-right');

        // Handle online/offline status
        const handleOnlineStatus = () => {
          setIsOnline(navigator.onLine);
          if (!navigator.onLine) {
            setShowOfflineDialog(true);
          }
        };

        window.addEventListener('online', handleOnlineStatus);
        window.addEventListener('offline', handleOnlineStatus);

        return () => {
          window.removeEventListener('online', handleOnlineStatus);
          window.removeEventListener('offline', handleOnlineStatus);
        };

      } catch (error) {
        console.error('Failed to initialize Mappls map:', error);
        toast({
          title: "Map Initialization Failed",
          description: "Failed to load Mappls Maps SDK. Please check your internet connection.",
          variant: "destructive",
          duration: 5000,
        });
        // Load fallback map when SDK import or init fails
        initializeFallbackOsmMap();
      }
    };

    initializeMapplsMap();
  }, [toast]);

  // Fallback: Initialize MapLibre with OpenStreetMap raster tiles
  const initializeFallbackOsmMap = async () => {
    try {
      if (!mapRef.current) return;
      const maplibregl = await import('maplibre-gl');
      const mapInstance = new maplibregl.Map({
        container: mapRef.current,
        style: {
          version: 8,
          sources: {
            osm: {
              type: 'raster',
              tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors'
            }
          },
          layers: [
            {
              id: 'osm-tiles',
              type: 'raster',
              source: 'osm',
              minzoom: 0,
              maxzoom: 19
            }
          ]
        },
        center: MAPPLS_CONFIG.defaultCenter,
        zoom: MAPPLS_CONFIG.defaultZoom,
        attributionControl: true,
        maxZoom: 18,
        minZoom: 3
      });

      mapInstance.on('load', () => {
        setIsFallbackMap(true);
        setMapLoaded(true);
        setMap(mapInstance as unknown as any);
        toast({
          title: "Using Fallback Map",
          description: "Switched to OpenStreetMap tiles for compatibility.",
          duration: 4000,
        });
      });

      mapInstance.addControl(new maplibregl.NavigationControl(), 'top-right');
    } catch (fallbackError) {
      console.error('Failed to initialize fallback OSM map:', fallbackError);
    }
  };

  // Add monastery markers to the map
  const addMonasteryMarkers = (mapInstance: any) => {
    monasteries.forEach(monastery => {
      // Create custom marker element
      const markerElement = document.createElement('div');
      markerElement.className = 'mappls-monastery-marker';
      markerElement.innerHTML = `
        <div class="marker-content">
          <div class="marker-icon">🏔️</div>
          <div class="marker-label">${monastery.name}</div>
        </div>
      `;

      // Create Mappls marker
      const marker = new (window as any).mappls.Marker({
        element: markerElement,
        position: monastery.coordinates,
        map: mapInstance
      });

      // Add click event
      markerElement.addEventListener('click', () => {
        setSelectedMonastery(monastery);
        mapInstance.flyTo({
          center: monastery.coordinates,
          zoom: 15
        });
      });
    });
  };

  // Get user location with enhanced error handling
  const getUserLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      toast({
        title: "Location Not Supported",
        description: "Your browser doesn't support location services.",
        variant: "destructive",
        duration: 5000,
      });
      return;
    }

    setIsRequestingLocation(true);
    setLocationError(null);

    const options = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 60000
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        setUserLocation([longitude, latitude]);
        setLocationError(null);
        setIsRequestingLocation(false);
        
        if (map) {
          map.flyTo({
            center: [longitude, latitude],
            zoom: 14
          });
        }

        toast({
          title: "Location Found",
          description: `Your location detected with ${Math.round(accuracy)}m accuracy.`,
          duration: 3000,
        });
      },
      (error) => {
        setIsRequestingLocation(false);
        let errorMessage = '';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location access denied. Please enable location permissions in your browser settings.';
            setLocationPermission('denied');
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable. Please check your device settings.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out. Please try again.';
            break;
          default:
            errorMessage = 'An unknown error occurred while retrieving location.';
            break;
        }
        
        setLocationError(errorMessage);
        toast({
          title: "Location Error",
          description: errorMessage,
          variant: "destructive",
          duration: 5000,
        });
      },
      options
    );
  };

  // Calculate route using Mappls Directions API
  const calculateRoute = async (destination: [number, number]) => {
    if (!userLocation) {
      toast({
        title: "Location Required",
        description: "Please enable location access to calculate route to this monastery.",
        variant: "destructive",
        duration: 4000,
      });
      return;
    }

    if (!map) {
      toast({
        title: "Map Not Ready",
        description: "Map is still loading. Please wait and try again.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    try {
      // Use Mappls Directions API
      const mappls = await import('mappls-web-maps');
      
      const directionsService = new mappls.DirectionsService();
      const directionsRenderer = new mappls.DirectionsRenderer({
        map: map,
        suppressMarkers: false
      });

      const request = {
        origin: userLocation,
        destination: destination,
        travelMode: selectedTransport === 'driving' ? mappls.TravelMode.DRIVING : mappls.TravelMode.WALKING,
        unitSystem: mappls.UnitSystem.METRIC
      };

      directionsService.route(request, (result: any, status: any) => {
        if (status === mappls.DirectionsStatus.OK) {
          directionsRenderer.setDirections(result);
          
          const route = result.routes[0];
          const leg = route.legs[0];
          
          setRouteInfo({
            distance: leg.distance.text,
            duration: leg.duration.text,
            mode: selectedTransport,
            steps: leg.steps.map((step: any) => step.instructions)
          });

          toast({
            title: "Route Calculated",
            description: `Route found: ${leg.distance.text} in ${leg.duration.text}`,
            duration: 3000,
          });
        } else {
          toast({
            title: "Route Error",
            description: "Unable to calculate route. Please try again.",
            variant: "destructive",
            duration: 4000,
          });
        }
      });

    } catch (error) {
      console.error('Error calculating route:', error);
      toast({
        title: "Route Calculation Failed",
        description: "Failed to calculate route. Please check your connection.",
        variant: "destructive",
        duration: 4000,
      });
    }
  };

  // Download offline map
  const downloadOfflineMap = () => {
    toast({
      title: "Offline Maps",
      description: "Offline map download feature will be available soon!",
      duration: 3000,
    });
  };

  // Handle successful authentication
  const handleAuthSuccess = () => {
    toast({
      title: "Authentication Successful",
      description: "Mappls credentials configured. Initializing map...",
      duration: 3000,
    });
    
    // Re-initialize the map with new credentials
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  // Filter monasteries
  const filteredMonasteries = monasteries.filter(monastery =>
    monastery.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    monastery.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background dark:bg-gray-900">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-24 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-text bg-clip-text text-transparent">
              Mappls
            </span>
            <br />
            <span className="text-foreground">Map Navigation</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Navigate to Sikkim's monasteries using Mappls Maps with real-time directions, 
            offline support, and detailed travel information.
          </p>
        </div>
      </section>

      {/* Map Container */}
      <section className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-7xl mx-auto">
          <Card className="overflow-hidden dark:bg-gray-800 dark:border-gray-700">
            <div className="grid grid-cols-1 lg:grid-cols-4">
              {/* Sidebar */}
              <div className="lg:col-span-1 p-6 border-r dark:border-gray-700">
                <div className="space-y-6">
                  {/* Search */}
                  <div>
                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search monasteries..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 dark:bg-gray-700 dark:border-gray-600"
                      />
                    </div>
                  </div>

                  {/* Transport Mode */}
                  <div>
                    <label className="text-sm font-medium mb-2 block text-foreground">Transport Mode</label>
                    <Select value={selectedTransport} onValueChange={(value: any) => setSelectedTransport(value)}>
                      <SelectTrigger className="dark:bg-gray-700 dark:border-gray-600">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="dark:bg-gray-700 dark:border-gray-600">
                        <SelectItem value="driving">
                          <div className="flex items-center gap-2">
                            <Car className="h-4 w-4" />
                            Driving
                          </div>
                        </SelectItem>
                        <SelectItem value="walking">
                          <div className="flex items-center gap-2">
                            <Navigation className="h-4 w-4" />
                            Walking
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Location Controls */}
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Button 
                        onClick={getUserLocation} 
                        className="w-full"
                        disabled={!isOnline || isRequestingLocation}
                      >
                        {isRequestingLocation ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Getting Location...
                          </>
                        ) : (
                          <>
                            <Compass className="h-4 w-4 mr-2" />
                            Get My Location
                          </>
                        )}
                      </Button>
                      
                      {/* Location Permission Status */}
                      <div className="flex items-center gap-2 text-xs">
                        {locationPermission === 'granted' && (
                          <>
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            <span className="text-green-600">Location access granted</span>
                          </>
                        )}
                        {locationPermission === 'denied' && (
                          <>
                            <XCircle className="h-3 w-3 text-red-500" />
                            <span className="text-red-600">Location access denied</span>
                          </>
                        )}
                        {locationPermission === 'prompt' && (
                          <>
                            <AlertCircle className="h-3 w-3 text-yellow-500" />
                            <span className="text-yellow-600">Location permission needed</span>
                          </>
                        )}
                        {userLocation && (
                          <>
                            <Map className="h-3 w-3 text-blue-500" />
                            <span className="text-blue-600">Location detected</span>
                          </>
                        )}
                      </div>
                    </div>
                    
                    <Button 
                      onClick={downloadOfflineMap} 
                      variant="outline" 
                      className="w-full dark:border-gray-600 dark:hover:bg-gray-700"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download Offline Map
                    </Button>
                  </div>

                  {/* Location Error Alert */}
                  {locationError && (
                    <Alert variant="destructive" className="dark:bg-red-900/20 dark:border-red-800">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-xs">
                        {locationError}
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* Connection Status */}
                  <div className="flex items-center gap-2 text-sm">
                    {isOnline ? (
                      <>
                        <Wifi className="h-4 w-4 text-green-500" />
                        <span className="text-green-600">Online</span>
                      </>
                    ) : (
                      <>
                        <WifiOff className="h-4 w-4 text-red-500" />
                        <span className="text-red-600">Offline</span>
                      </>
                    )}
                  </div>

                  {/* Monastery List */}
                  <div>
                    <h3 className="font-medium mb-3 text-foreground">Monasteries</h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {filteredMonasteries.map((monastery) => (
                        <Card 
                          key={monastery.id} 
                          className={`cursor-pointer transition-all hover:shadow-md dark:bg-gray-700 dark:border-gray-600 ${
                            selectedMonastery?.id === monastery.id ? 'ring-2 ring-primary' : ''
                          }`}
                          onClick={() => setSelectedMonastery(monastery)}
                        >
                          <CardContent className="p-3">
                            <div className="flex items-start gap-3">
                              <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center flex-shrink-0 dark:bg-gray-600">
                                <MapPin className="h-6 w-6 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm line-clamp-1 text-foreground">{monastery.name}</h4>
                                <p className="text-xs text-muted-foreground line-clamp-1">{monastery.location}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <div className="flex items-center gap-1">
                                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                    <span className="text-xs">{monastery.rating}</span>
                                  </div>
                                  <Badge variant="secondary" className="text-xs dark:bg-gray-600">
                                    {monastery.architecture}
                                  </Badge>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Map */}
              <div className="lg:col-span-3">
                <div className="h-96 lg:h-[600px] relative">
                  <div ref={mapRef} className="w-full h-full" />
                  
                  {/* Map Loading Overlay */}
                  {!mapLoaded && (
                    <div className="absolute inset-0 bg-muted/50 flex items-center justify-center dark:bg-gray-800/50">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                        <p className="text-sm text-muted-foreground">Loading Mappls Map...</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Map Controls */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    <Button size="sm" variant="secondary" className="dark:bg-gray-700 dark:border-gray-600">
                      <Layers className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {/* Map Style Indicator */}
                  <div className="absolute top-4 right-20 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium dark:bg-gray-800/90 dark:text-white">
                    {isFallbackMap ? 'Fallback OSM' : 'Mappls Maps'}
                  </div>

                  {/* Route Info */}
                  {routeInfo && (
                    <div className="absolute bottom-4 left-4 right-4">
                      <Card className="dark:bg-gray-800 dark:border-gray-700">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                <Ruler className="h-4 w-4 text-primary" />
                                <span className="text-sm font-medium text-foreground">{routeInfo.distance}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-primary" />
                                <span className="text-sm font-medium text-foreground">{routeInfo.duration}</span>
                              </div>
                              <Badge variant="outline" className="dark:border-gray-600">
                                {routeInfo.mode === 'driving' ? <Car className="h-3 w-3 mr-1" /> : <Navigation className="h-3 w-3 mr-1" />}
                                {routeInfo.mode}
                              </Badge>
                            </div>
                            <Button size="sm" className="dark:bg-primary dark:hover:bg-primary/90">
                              <Navigation className="h-4 w-4 mr-2" />
                              Start Navigation
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Selected Monastery Details */}
      {selectedMonastery && (
        <section className="px-4 sm:px-6 lg:px-8 pb-8">
          <div className="max-w-7xl mx-auto">
            <Card className="dark:bg-gray-800 dark:border-gray-700">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl text-foreground">{selectedMonastery.name}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-2">
                      <MapPin className="h-4 w-4" />
                      {selectedMonastery.location}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      onClick={() => calculateRoute(selectedMonastery.coordinates)}
                      disabled={!userLocation}
                    >
                      <Route className="h-4 w-4 mr-2" />
                      Get Directions
                    </Button>
                    {selectedMonastery.virtualTour && (
                      <Button variant="outline" className="dark:border-gray-600 dark:hover:bg-gray-700">
                        <Camera className="h-4 w-4 mr-2" />
                        Virtual Tour
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-medium mb-2 text-foreground">Description</h4>
                    <p className="text-sm text-muted-foreground">{selectedMonastery.description}</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2 text-foreground">Details</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Founded:</span>
                        <span className="text-foreground">{selectedMonastery.founded}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Architecture:</span>
                        <span className="text-foreground">{selectedMonastery.architecture}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Altitude:</span>
                        <span className="text-foreground">{selectedMonastery.altitude}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2 text-foreground">Statistics</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Rating:</span>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-foreground">{selectedMonastery.rating}</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Visitors:</span>
                        <span className="text-foreground">{selectedMonastery.visitors}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}

      {/* Location Permission Dialog */}
      <Dialog open={locationPermission === 'denied'} onOpenChange={() => setLocationPermission('unknown')}>
        <DialogContent className="dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <XCircle className="h-5 w-5 text-red-500" />
              Location Access Required
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              To provide you with accurate directions and navigation to Sikkim's monasteries, 
              we need access to your location. This helps us:
            </p>
            <ul className="text-sm text-muted-foreground space-y-1 ml-4">
              <li>• Calculate the best route from your current location</li>
              <li>• Show your position on the map</li>
              <li>• Provide real-time navigation assistance</li>
              <li>• Find nearby monasteries and attractions</li>
            </ul>
            <div className="bg-blue-50 p-3 rounded-lg dark:bg-blue-900/20">
              <p className="text-sm text-blue-800 dark:text-blue-200">
                <strong>How to enable location access:</strong>
              </p>
              <ol className="text-sm text-blue-700 dark:text-blue-300 mt-1 space-y-1 ml-4">
                <li>1. Click the location icon in your browser's address bar</li>
                <li>2. Select "Allow" for location permissions</li>
                <li>3. Refresh this page and try again</li>
              </ol>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setLocationPermission('unknown')}>
                I Understand
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()} className="dark:border-gray-600 dark:hover:bg-gray-700">
                Refresh Page
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Offline Dialog */}
      <Dialog open={showOfflineDialog} onOpenChange={setShowOfflineDialog}>
        <DialogContent className="dark:bg-gray-800 dark:border-gray-700">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-foreground">
              <WifiOff className="h-5 w-5 text-red-500" />
              Offline Mode
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              You're currently offline. Some features may be limited, but you can still view 
              downloaded maps and basic monastery information.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => setShowOfflineDialog(false)}>
                Continue Offline
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()} className="dark:border-gray-600 dark:hover:bg-gray-700">
                Try Again
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Authentication Dialog removed: using static API key */}

      <Footer />
      
      {/* Custom CSS for Mappls markers */}
      <style jsx>{`
        .mappls-monastery-marker {
          background: white;
          border: 2px solid #3b82f6;
          border-radius: 8px;
          padding: 4px 8px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .mappls-monastery-marker:hover {
          transform: scale(1.05);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        }
        
        .marker-content {
          display: flex;
          align-items: center;
          gap: 4px;
        }
        
        .marker-icon {
          font-size: 16px;
        }
        
        .marker-label {
          font-size: 12px;
          font-weight: 600;
          color: #1e40af;
          white-space: nowrap;
        }
      `}</style>
    </div>
  );
};

export default MapplsMapNavigation;
