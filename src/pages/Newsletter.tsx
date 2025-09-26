import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Mail, Newspaper, Bell } from 'lucide-react';

const Newsletter = () => {
  const [email, setEmail] = useState('');
  const [topics, setTopics] = useState<string[]>(['Daily Brief']);
  const { toast } = useToast();

  const allTopics = ['Daily Brief', 'Events & Festivals', 'Travel Alerts', 'Monastery Features', 'Deals & Packages'];

  const toggleTopic = (t: string) => {
    setTopics(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);
  };

  const subscribe = () => {
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast({ title: 'Invalid email', description: 'Please enter a valid email address.', variant: 'destructive' });
      return;
    }
    toast({ title: 'Subscribed!', description: `You will receive: ${topics.join(', ')}` });
    setEmail('');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
            <Newspaper className="h-7 w-7 text-primary" />
            Tourist Newsletter
          </h1>
          <p className="text-muted-foreground">Get daily news, alerts, events, and curated stories about Sikkim</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Subscribe
            </CardTitle>
            <CardDescription>No spam. Unsubscribe anytime.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>

            <div className="space-y-2">
              <Label>Select topics</Label>
              <div className="flex flex-wrap gap-2">
                {allTopics.map(t => (
                  <Badge key={t} variant={topics.includes(t) ? 'default' : 'secondary'} onClick={() => toggleTopic(t)} className="cursor-pointer select-none">
                    {t}
                  </Badge>
                ))}
              </div>
            </div>

            <Button onClick={subscribe} className="w-full">Subscribe</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Why subscribe?
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>• Daily tourist brief with weather and road conditions</p>
            <p>• Festival and event reminders</p>
            <p>• Monastery highlights and cultural insights</p>
            <p>• Deals on tour packages and homestays</p>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
};

export default Newsletter;


