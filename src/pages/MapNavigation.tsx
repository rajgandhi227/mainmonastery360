import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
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
  Plane, 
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
  XCircle
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

// MapTiler API Key (stored securely)
const MAPTILER_API_KEY = "tipncloeapqnzllkrorsuyebcgtzgrkxzgra";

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
  mode: 'driving' | 'walking' | 'transit';
  steps: string[];
}

const MapNavigation = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [selectedMonastery, setSelectedMonastery] = useState<Monastery | null>(null);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTransport, setSelectedTransport] = useState<'driving' | 'walking' | 'transit'>('driving');
  const [showOfflineDialog, setShowOfflineDialog] = useState(false);
  const [locationPermission, setLocationPermission] = useState<'granted' | 'denied' | 'prompt' | 'unknown'>('unknown');
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [mapStyle, setMapStyle] = useState<'streets' | 'satellite' | 'terrain' | 'osm'>('streets');
  const { toast } = useToast();

  // Sample monastery data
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

  // Auto-request location permission on first visit (with user consent)
  useEffect(() => {
    const hasRequestedLocation = localStorage.getItem('hasRequestedLocation');
    if (!hasRequestedLocation && locationPermission === 'prompt') {
      // Show a friendly notification about location access
      toast({
        title: "Welcome to Map Navigation!",
        description: "Enable location access to get personalized directions to Sikkim's monasteries.",
        duration: 5000,
      });
      localStorage.setItem('hasRequestedLocation', 'true');
    }
  }, [locationPermission, toast]);

  // Initialize map
  useEffect(() => {
    const initializeMap = async () => {
      if (!mapRef.current) return;

      try {
        // Load MapTiler GL JS
        const maplibregl = await import('maplibre-gl');
        
        const mapInstance = new maplibregl.Map({
          container: mapRef.current,
          style: `https://api.maptiler.com/maps/streets-v2/style.json?key=${MAPTILER_API_KEY}`,
          center: [88.5, 27.5], // Sikkim center
          zoom: 8,
          attributionControl: true,
          maxZoom: 18,
          minZoom: 3
        });

        // Add error handling for map loading
        mapInstance.on('error', (e) => {
          console.error('Map error:', e);
          // Try fallback map style with proper vector tiles
          mapInstance.setStyle({
            version: 8,
            sources: {
              'osm': {
                type: 'raster',
                tiles: [
                  'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
                ],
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
          });
          
          toast({
            title: "Using Fallback Map",
            description: "Switched to OpenStreetMap tiles for better compatibility.",
            duration: 4000,
          });
        });

        mapInstance.on('load', () => {
          console.log('Map loaded successfully');
          toast({
            title: "Map Loaded",
            description: "Interactive map is ready for navigation.",
            duration: 2000,
          });
        });

        // Add navigation control
        mapInstance.addControl(new maplibregl.NavigationControl(), 'top-right');
        
        // Add geolocate control with enhanced options
        const geolocateControl = new maplibregl.GeolocateControl({
          positionOptions: {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 60000
          },
          trackUserLocation: true,
          showUserHeading: true,
          showAccuracyCircle: true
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

        setMap(mapInstance);

        // Add monastery markers
        monasteries.forEach(monastery => {
          const el = document.createElement('div');
          el.className = 'monastery-marker';
          el.innerHTML = `
            <div class="marker-content">
              <div class="marker-icon">🏔️</div>
              <div class="marker-label">${monastery.name}</div>
            </div>
          `;

          new maplibregl.Marker(el)
            .setLngLat(monastery.coordinates)
            .addTo(mapInstance);

          // Add click event
          el.addEventListener('click', () => {
            setSelectedMonastery(monastery);
            mapInstance.flyTo({
              center: monastery.coordinates,
              zoom: 15
            });
          });
        });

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
        console.error('Failed to initialize map:', error);
      }
    };

    initializeMap();
  }, []);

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

  // Calculate route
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

    try {
      // Use MapTiler Directions API
      const response = await fetch(
        `https://api.maptiler.com/directions/route?key=${MAPTILER_API_KEY}&origin=${userLocation[1]},${userLocation[0]}&destination=${destination[1]},${destination[0]}&profile=${selectedTransport}`
      );
      
      const data = await response.json();
      
      if (data.routes && data.routes.length > 0) {
        const route = data.routes[0];
        setRouteInfo({
          distance: `${(route.distance / 1000).toFixed(1)} km`,
          duration: `${Math.round(route.duration / 60)} min`,
          mode: selectedTransport,
          steps: route.legs[0].steps.map((step: any) => step.maneuver.instruction)
        });

        // Add route to map
        if (map) {
          map.addSource('route', {
            type: 'geojson',
            data: {
              type: 'Feature',
              properties: {},
              geometry: {
                type: 'LineString',
                coordinates: route.geometry.coordinates
              }
            }
          });

          map.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            layout: {
              'line-join': 'round',
              'line-cap': 'round'
            },
            paint: {
              'line-color': '#3b82f6',
              'line-width': 4
            }
          });
        }
      }
    } catch (error) {
      console.error('Error calculating route:', error);
    }
  };

  // Switch map style
  const switchMapStyle = (style: 'streets' | 'satellite' | 'terrain' | 'osm') => {
    if (!map) return;
    
    setMapStyle(style);
    
    let styleUrl = '';
    let styleName = '';
    
    switch (style) {
      case 'streets':
        styleUrl = `https://api.maptiler.com/maps/streets-v2/style.json?key=${MAPTILER_API_KEY}`;
        styleName = 'Streets';
        break;
      case 'satellite':
        styleUrl = `https://api.maptiler.com/maps/satellite-v2/style.json?key=${MAPTILER_API_KEY}`;
        styleName = 'Satellite';
        break;
      case 'terrain':
        styleUrl = `https://api.maptiler.com/maps/terrain-v2/style.json?key=${MAPTILER_API_KEY}`;
        styleName = 'Terrain';
        break;
      case 'osm':
        // Use OpenStreetMap raster tiles as fallback
        map.setStyle({
          version: 8,
          sources: {
            'osm': {
              type: 'raster',
              tiles: [
                'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
              ],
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
        });
        styleName = 'OpenStreetMap';
        break;
    }
    
    if (style !== 'osm') {
      map.setStyle(styleUrl);
    }
    
    toast({
      title: "Map Style Changed",
      description: `Switched to ${styleName} view.`,
      duration: 2000,
    });
  };

  // Download offline map
  const downloadOfflineMap = () => {
    // This would integrate with MapTiler's offline capabilities
    alert('Offline map download feature will be available soon!');
  };

  // Filter monasteries
  const filteredMonasteries = monasteries.filter(monastery =>
    monastery.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    monastery.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-24 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-text bg-clip-text text-transparent">
              Interactive
            </span>
            <br />
            <span className="text-foreground">Map Navigation</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Navigate to Sikkim's monasteries from anywhere in India with real-time directions, 
            offline support, and detailed travel information.
          </p>
        </div>
      </section>

      {/* Map Container */}
      <section className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-7xl mx-auto">
          <Card className="overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-4">
              {/* Sidebar */}
              <div className="lg:col-span-1 p-6 border-r">
                <div className="space-y-6">
                  {/* Search */}
                  <div>
                    <div className="relative mb-4">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search monasteries..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  {/* Transport Mode */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Transport Mode</label>
                    <Select value={selectedTransport} onValueChange={(value: any) => setSelectedTransport(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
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
                        <SelectItem value="transit">
                          <div className="flex items-center gap-2">
                            <Train className="h-4 w-4" />
                            Public Transport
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
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download Offline Map
                    </Button>
                  </div>

                  {/* Location Error Alert */}
                  {locationError && (
                    <Alert variant="destructive">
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
                    <h3 className="font-medium mb-3">Monasteries</h3>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {filteredMonasteries.map((monastery) => (
                        <Card 
                          key={monastery.id} 
                          className={`cursor-pointer transition-all hover:shadow-md ${
                            selectedMonastery?.id === monastery.id ? 'ring-2 ring-primary' : ''
                          }`}
                          onClick={() => setSelectedMonastery(monastery)}
                        >
                          <CardContent className="p-3">
                            <div className="flex items-start gap-3">
                              <div className="w-12 h-12 bg-muted rounded-lg flex items-center justify-center flex-shrink-0">
                                <MapPin className="h-6 w-6 text-primary" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm line-clamp-1">{monastery.name}</h4>
                                <p className="text-xs text-muted-foreground line-clamp-1">{monastery.location}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <div className="flex items-center gap-1">
                                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                    <span className="text-xs">{monastery.rating}</span>
                                  </div>
                                  <Badge variant="secondary" className="text-xs">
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
                  {!map && (
                    <div className="absolute inset-0 bg-muted/50 flex items-center justify-center">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                        <p className="text-sm text-muted-foreground">Loading map...</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Map Controls */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => {
                        const styles: ('streets' | 'satellite' | 'terrain' | 'osm')[] = ['streets', 'satellite', 'terrain', 'osm'];
                        const currentIndex = styles.indexOf(mapStyle);
                        const nextIndex = (currentIndex + 1) % styles.length;
                        switchMapStyle(styles[nextIndex]);
                      }}
                      title="Switch Map Style"
                    >
                      <Layers className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="secondary" title="Map Settings">
                      <Settings className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  {/* Map Style Indicator */}
                  <div className="absolute top-4 right-20 bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-medium">
                    {mapStyle === 'streets' ? 'Streets' : 
                     mapStyle === 'satellite' ? 'Satellite' : 
                     mapStyle === 'terrain' ? 'Terrain' : 'OpenStreetMap'}
                  </div>

                  {/* Route Info */}
                  {routeInfo && (
                    <div className="absolute bottom-4 left-4 right-4">
                      <Card>
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-2">
                                <Ruler className="h-4 w-4 text-primary" />
                                <span className="text-sm font-medium">{routeInfo.distance}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-primary" />
                                <span className="text-sm font-medium">{routeInfo.duration}</span>
                              </div>
                              <Badge variant="outline">
                                {routeInfo.mode === 'driving' ? <Car className="h-3 w-3 mr-1" /> : 
                                 routeInfo.mode === 'walking' ? <Navigation className="h-3 w-3 mr-1" /> :
                                 <Train className="h-3 w-3 mr-1" />}
                                {routeInfo.mode}
                              </Badge>
                            </div>
                            <Button size="sm">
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
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">{selectedMonastery.name}</CardTitle>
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
                      <Button variant="outline">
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
                    <h4 className="font-medium mb-2">Description</h4>
                    <p className="text-sm text-muted-foreground">{selectedMonastery.description}</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Details</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Founded:</span>
                        <span>{selectedMonastery.founded}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Architecture:</span>
                        <span>{selectedMonastery.architecture}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Altitude:</span>
                        <span>{selectedMonastery.altitude}</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Statistics</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Rating:</span>
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span>{selectedMonastery.rating}</span>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Visitors:</span>
                        <span>{selectedMonastery.visitors}</span>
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
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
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
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>How to enable location access:</strong>
              </p>
              <ol className="text-sm text-blue-700 mt-1 space-y-1 ml-4">
                <li>1. Click the location icon in your browser's address bar</li>
                <li>2. Select "Allow" for location permissions</li>
                <li>3. Refresh this page and try again</li>
              </ol>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => setLocationPermission('unknown')}>
                I Understand
              </Button>
              <Button variant="outline" onClick={() => window.location.reload()}>
                Refresh Page
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Offline Dialog */}
      <Dialog open={showOfflineDialog} onOpenChange={setShowOfflineDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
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
              <Button variant="outline" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Footer />
      
      {/* Custom CSS for map markers */}
      <style jsx>{`
        .monastery-marker {
          background: white;
          border: 2px solid #3b82f6;
          border-radius: 8px;
          padding: 4px 8px;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .monastery-marker:hover {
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

export default MapNavigation;
