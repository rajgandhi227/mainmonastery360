import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, IndianRupee, MessageSquare, MapPin } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type Review = {
  id: number;
  name: string;
  location: string;
  rating: number;
  expenses: string; // summary cost like "₹12k for 4 days"
  tips: string[];
  comment: string;
};

const initialReviews: Review[] = [
  {
    id: 1,
    name: 'A traveller',
    location: 'Gangtok & Rumtek',
    rating: 5,
    expenses: '₹12k (4 days, budget)',
    tips: ['Use shared cabs', 'Carry warm layers', 'Start early for monasteries'],
    comment: 'Beautiful monasteries and kind people. Food is simple and tasty.'
  },
  {
    id: 2,
    name: 'Backpacker',
    location: 'Pelling & Pemayangtse',
    rating: 4,
    expenses: '₹18k (5 days, mid-range)',
    tips: ['Book homestays in advance', 'Respect monastery rules'],
    comment: 'Views of Kanchenjunga were unforgettable. Roads can be slow; plan buffer time.'
  }
];

const TouristReviews = () => {
  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [form, setForm] = useState({ name: '', location: '', rating: 5, expenses: '', comment: '' });
  const { toast } = useToast();

  const submit = () => {
    if (!form.name || !form.location || !form.expenses || !form.comment) {
      toast({ title: 'Missing fields', description: 'Please fill all fields.', variant: 'destructive' });
      return;
    }
    const newReview: Review = {
      id: Date.now(),
      name: form.name,
      location: form.location,
      rating: Number(form.rating),
      expenses: form.expenses,
      tips: [],
      comment: form.comment
    };
    setReviews([newReview, ...reviews]);
    toast({ title: 'Thank you!', description: 'Your review has been added (local only).' });
    setForm({ name: '', location: '', rating: 5, expenses: '', comment: '' });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
            <MessageSquare className="h-7 w-7 text-primary" />
            Tourist Reviews & Expenses
          </h1>
          <p className="text-muted-foreground">Real experiences, indicative costs, and practical tips for Sikkim</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Share Your Experience</CardTitle>
              <CardDescription>Frontend-only form; backend can be added later</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <Input placeholder="Visited places (e.g., Gangtok, Rumtek)" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              <div className="grid grid-cols-2 gap-3">
                <Input type="number" min={1} max={5} placeholder="Rating (1-5)" value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })} />
                <Input placeholder="Expenses summary e.g., ₹15k (5 days)" value={form.expenses} onChange={(e) => setForm({ ...form, expenses: e.target.value })} />
              </div>
              <Textarea rows={4} placeholder="Write your review and tips" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
              <Button onClick={submit} className="w-full">Submit Review</Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-1">
            <CardHeader>
              <CardTitle>Recent Reviews</CardTitle>
              <CardDescription>Community voices about routes, stays, food, and budget</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {reviews.map((r) => (
                <Card key={r.id} className="border-l-4 border-l-primary/60">
                  <CardContent className="pt-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">{r.name}</div>
                      <div className="flex items-center gap-1 text-sm">
                        <Star className="h-4 w-4 text-yellow-500" /> {r.rating}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3" /> {r.location}
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <IndianRupee className="h-4 w-4" /> {r.expenses}
                    </div>
                    <div className="text-sm">{r.comment}</div>
                    {r.tips.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {r.tips.map((t, i) => <Badge key={i} variant="secondary" className="text-xs">{t}</Badge>)}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default TouristReviews;


