import React, { useMemo, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, IndianRupee, MapPin, Star, Filter, Home } from 'lucide-react';

type Homestay = {
  id: number;
  name: string;
  location: string;
  price: number; // per night
  rating: number;
  features: string[];
};

const stays: Homestay[] = [
  { id: 1, name: 'Rumtek Hills Homestay', location: 'Rumtek, East Sikkim', price: 1499, rating: 4.7, features: ['Breakfast', 'Mountain View', 'Wi‑Fi'] },
  { id: 2, name: 'Pelling View Cottage', location: 'Pelling, West Sikkim', price: 1899, rating: 4.6, features: ['Near Pemayangtse', 'Parking', 'Wi‑Fi'] },
  { id: 3, name: 'Gangtok Central Homestay', location: 'MG Road, Gangtok', price: 1299, rating: 4.4, features: ['Walkable', 'Heater', 'Wi‑Fi'] },
  { id: 4, name: 'Lachen Village Stay', location: 'Lachen, North Sikkim', price: 2199, rating: 4.5, features: ['Meals', 'Local Guide', 'Solar'] },
];

const Homestays = () => {
  const [search, setSearch] = useState('');
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [minRating, setMinRating] = useState<number | null>(null);

  const items = useMemo(() => {
    return stays
      .filter(s => (search ? s.name.toLowerCase().includes(search.toLowerCase()) || s.location.toLowerCase().includes(search.toLowerCase()) : true))
      .filter(s => (maxPrice ? s.price <= maxPrice : true))
      .filter(s => (minRating ? s.rating >= minRating : true));
  }, [search, maxPrice, minRating]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
            <Home className="h-7 w-7 text-primary" />
            Homestay Booking
          </h1>
          <p className="text-muted-foreground">Stay with local families near Sikkim's monasteries</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Find a homestay
            </CardTitle>
            <CardDescription>Filter by location, budget, and rating</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <Input placeholder="Search location or name" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Input type="number" min={500} placeholder="Max price (₹)" value={maxPrice ?? ''} onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : null)} />
            <Select value={(minRating ?? '0').toString()} onValueChange={(v: any) => setMinRating(Number(v) || null)}>
              <SelectTrigger>
                <SelectValue placeholder="Min rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Any rating</SelectItem>
                <SelectItem value="4">4.0+</SelectItem>
                <SelectItem value="4.5">4.5+</SelectItem>
              </SelectContent>
            </Select>
            <Input type="date" />
            <Input type="date" />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(s => (
            <Card key={s.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{s.name}</CardTitle>
                <CardDescription className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {s.location}</span>
                  <span className="flex items-center gap-1"><IndianRupee className="h-4 w-4" /> {s.price} / night</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-1 text-sm">
                  <Star className="h-4 w-4 text-yellow-500" /> {s.rating}
                </div>
                <div className="flex flex-wrap gap-1">
                  {s.features.map((f, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">{f}</Badge>
                  ))}
                </div>
                <Button className="w-full mt-1">Request Booking</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Homestays;


