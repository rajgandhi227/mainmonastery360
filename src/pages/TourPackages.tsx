import React, { useMemo, useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, Clock, IndianRupee, MapPin, Filter, Sparkles } from 'lucide-react';

type Package = {
  id: number;
  title: string;
  days: number;
  price: number; // per person approx
  highlights: string[];
  style: 'Relaxed' | 'Adventure' | 'Cultural' | 'Photography';
};

const packages: Package[] = [
  {
    id: 1,
    title: 'Gangtok & Rumtek Monastery (3D/2N)',
    days: 3,
    price: 7499,
    highlights: ['Rumtek Monastery', 'MG Road Walk', 'Tashi View Point'],
    style: 'Cultural',
  },
  {
    id: 2,
    title: 'West Sikkim: Pelling & Pemayangtse (5D/4N)',
    days: 5,
    price: 13999,
    highlights: ['Pemayangtse', 'Skywalk', 'Rabdentse Ruins'],
    style: 'Photography',
  },
  {
    id: 3,
    title: 'North Sikkim Landscapes (6D/5N)',
    days: 6,
    price: 19999,
    highlights: ['Lachen', 'Lachung', 'Yumthang Valley'],
    style: 'Adventure',
  },
  {
    id: 4,
    title: 'Spiritual Circuit (7D/6N)',
    days: 7,
    price: 22999,
    highlights: ['Rumtek', 'Tashiding', 'Phodong', 'Enchey'],
    style: 'Relaxed',
  },
];

const TourPackages = () => {
  const [search, setSearch] = useState('');
  const [style, setStyle] = useState<'All' | Package['style']>('All');
  const [maxDays, setMaxDays] = useState<number | null>(null);

  const items = useMemo(() => {
    return packages
      .filter(p => (style === 'All' ? true : p.style === style))
      .filter(p => (maxDays ? p.days <= maxDays : true))
      .filter(p => (search ? p.title.toLowerCase().includes(search.toLowerCase()) : true));
  }, [search, style, maxDays]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
            <Sparkles className="h-7 w-7 text-primary" />
            Tour Packages
          </h1>
          <p className="text-muted-foreground">Handpicked monastery-focused itineraries with indicative pricing</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Find your package
            </CardTitle>
            <CardDescription>Filter by style, duration, or search by title</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <Input placeholder="Search packages" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Select value={style} onValueChange={(v: any) => setStyle(v)}>
              <SelectTrigger>
                <SelectValue placeholder="Style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All</SelectItem>
                <SelectItem value="Relaxed">Relaxed</SelectItem>
                <SelectItem value="Adventure">Adventure</SelectItem>
                <SelectItem value="Cultural">Cultural</SelectItem>
                <SelectItem value="Photography">Photography</SelectItem>
              </SelectContent>
            </Select>
            <Input type="number" min={1} max={14} placeholder="Max days" value={maxDays ?? ''} onChange={(e) => setMaxDays(e.target.value ? Number(e.target.value) : null)} />
            <Button variant="outline" onClick={() => { setSearch(''); setStyle('All'); setMaxDays(null); }}>Reset</Button>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(p => (
            <Card key={p.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{p.title}</CardTitle>
                <CardDescription className="flex items-center gap-4 text-sm">
                  <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {p.days} days</span>
                  <span className="flex items-center gap-1"><IndianRupee className="h-4 w-4" /> {p.price}</span>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-1">
                  {p.highlights.map((h, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">{h}</Badge>
                  ))}
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" /> Style: {p.style}
                </div>
                <Button className="w-full mt-1">View Details</Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TourPackages;


