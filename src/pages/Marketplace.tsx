import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ShoppingBag, Filter, IndianRupee, Star, Search } from 'lucide-react';

type Product = {
  id: number;
  name: string;
  price: number;
  rating: number;
  category: string;
  seller: string;
  image?: string;
  description: string;
};

const sampleProducts: Product[] = [
  { id: 1, name: 'Handwoven Prayer Flag (Lungta)', price: 499, rating: 4.7, category: 'Handicraft', seller: 'Tashi Crafts, Gangtok', description: 'Traditional prayer flags hand-printed with auspicious symbols.' },
  { id: 2, name: 'Thangka Art (Miniature)', price: 2499, rating: 4.8, category: 'Art', seller: 'Lachen Art Studio', description: 'Hand-painted thangka on cotton canvas (miniature collection).' },
  { id: 3, name: 'Organic Sikkim Tea (150g)', price: 349, rating: 4.6, category: 'Food', seller: 'Temi Tea Estate', description: 'Single-origin tea from Sikkim with delicate aroma.' },
  { id: 4, name: 'Bamboo Craft Basket', price: 799, rating: 4.5, category: 'Handicraft', seller: 'Ravangla Women Co-op', description: 'Eco-friendly bamboo basket made by local artisans.' },
  { id: 5, name: 'Traditional Woolen Cap', price: 699, rating: 4.4, category: 'Apparel', seller: 'North Sikkim Weavers', description: 'Warm, hand-knit cap inspired by Himalayan patterns.' },
];

const categories = ['All', 'Handicraft', 'Art', 'Food', 'Apparel'];

const Marketplace = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState<'popular' | 'priceAsc' | 'priceDesc'>('popular');

  const filtered = sampleProducts
    .filter(p => (category === 'All' || p.category === category))
    .filter(p => (query ? p.name.toLowerCase().includes(query.toLowerCase()) : true))
    .sort((a, b) => {
      if (sort === 'priceAsc') return a.price - b.price;
      if (sort === 'priceDesc') return b.price - a.price;
      return b.rating - a.rating;
    });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
            <ShoppingBag className="h-7 w-7 text-primary" />
            Sikkim Local Marketplace
          </h1>
          <p className="text-muted-foreground">Discover authentic traditional products crafted by local artisans</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Browse Products
            </CardTitle>
            <CardDescription>Sample UI — integrate backend or vendor onboarding next</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="pl-9" />
              </div>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v: any) => setSort(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="priceAsc">Price: Low to High</SelectItem>
                  <SelectItem value="priceDesc">Price: High to Low</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              {filtered.map(product => (
                <Card key={product.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{product.name}</CardTitle>
                    <CardDescription className="line-clamp-2">{product.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-sm">
                        <IndianRupee className="h-4 w-4" /> {product.price}
                      </div>
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="h-4 w-4 text-yellow-500" /> {product.rating}
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{product.seller}</span>
                      <Badge variant="secondary">{product.category}</Badge>
                    </div>
                    <Button className="w-full mt-2" variant="default">Add to Cart</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default Marketplace;


