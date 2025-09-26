import React from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Quote } from 'lucide-react';

type Thought = {
  quote: string;
  attribution: string; // e.g., "Travel writer", "Monk from Rumtek", etc.
  context?: string;
};

const thoughts: Thought[] = [
  {
    quote: 'In Sikkim, mountains don\'t just frame the view — they shape the spirit.',
    attribution: 'Travel writer',
  },
  {
    quote: 'The monasteries here are living classrooms of compassion and discipline.',
    attribution: 'Senior monk',
  },
  {
    quote: 'Silence in Sikkim isn\'t empty; it is full of snow, prayer, and sky.',
    attribution: 'Poet',
  },
  {
    quote: 'Sikkim teaches gentle travel — to tread softly and look deeply.',
    attribution: 'Nature guide',
  },
  {
    quote: 'Every prayer flag in the wind is a reminder to be kind.',
    attribution: 'Visitor\'s reflection',
  },
];

const FamousThoughts = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
            <Quote className="h-7 w-7 text-primary" />
            Thoughts about Sikkim
          </h1>
          <p className="text-muted-foreground">Curated reflections inspired by Sikkim\'s mountains, monasteries, and culture</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {thoughts.map((t, i) => (
            <Card key={i} className="border-l-4 border-l-primary/60">
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{t.attribution}</CardTitle>
              </CardHeader>
              <CardContent>
                <blockquote className="text-lg leading-relaxed">“{t.quote}”</blockquote>
                {t.context && <p className="text-xs text-muted-foreground mt-2">{t.context}</p>}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default FamousThoughts;


