import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Bell, CloudSun, CloudRain, Wind, Thermometer, AlertTriangle } from 'lucide-react';

const WeatherAlerts = () => {
  const sampleForecast = [
    { day: 'Today', temp: '18°C', condition: 'Partly Cloudy', wind: '8 km/h', rain: '20%' },
    { day: 'Tomorrow', temp: '17°C', condition: 'Light Rain', wind: '12 km/h', rain: '60%' },
    { day: 'Fri', temp: '16°C', condition: 'Cloudy', wind: '10 km/h', rain: '30%' },
  ];

  const sampleAlerts = [
    { level: 'Advisory', title: 'Road block near Rumtek', detail: 'Maintenance work from 10:00–15:00. Expect delays.' },
    { level: 'Watch', title: 'Rain expected in North Sikkim', detail: 'Carry rain gear; landslide-prone zones to be avoided.' },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
            <CloudSun className="h-7 w-7 text-primary" />
            Weather & Alerts
          </h1>
          <p className="text-muted-foreground">Current conditions, short forecast, and important travel alerts for Sikkim</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Thermometer className="h-5 w-5" />
                3‑Day Forecast (Sample)
              </CardTitle>
              <CardDescription>Hook this to a weather API later (e.g., OpenWeather)</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {sampleForecast.map((f, idx) => (
                <Card key={idx} className="border-dashed">
                  <CardHeader className="pb-2"><CardTitle className="text-lg">{f.day}</CardTitle></CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <CloudSun className="h-4 w-4" />
                      {f.condition}
                    </div>
                    <div className="flex items-center gap-2">
                      <Thermometer className="h-4 w-4" />
                      {f.temp}
                    </div>
                    <div className="flex items-center gap-2">
                      <Wind className="h-4 w-4" />
                      {f.wind}
                    </div>
                    <div className="flex items-center gap-2">
                      <CloudRain className="h-4 w-4" />
                      {f.rain} chance
                    </div>
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Travel Alerts (Sample)
              </CardTitle>
              <CardDescription>Real-time alerts and advisories for tourists</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {sampleAlerts.map((a, i) => (
                <Alert key={i}>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{a.title}</span>
                      <Badge variant={a.level === 'Watch' ? 'destructive' : 'secondary'}>{a.level}</Badge>
                    </div>
                    <p className="text-xs mt-1 text-muted-foreground">{a.detail}</p>
                  </AlertDescription>
                </Alert>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default WeatherAlerts;


