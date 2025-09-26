import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, MapPin, Clock, Users, Camera, Heart } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Calendar } from "@/components/ui/calendar";
import tashidingMonastery from "@/assets/tashiding-monastery.png";
import sonamLhosarFestival from "@/assets/sonam-lhosar-festival.png";
import losarFestival from "@/assets/losar-festival.png";
import sagaDawaEvent from "@/assets/saga-dawa-event.png";
import kagyedDanceFestival from "@/assets/kagyed-dance-festival.png";
import losoongFestival from "@/assets/losoong-festival.png";

const Events = () => {
  const [selectedEvent, setSelectedEvent] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const calculateDaysToGo = (eventDate: string) => {
    const today = new Date();
    const event = new Date(eventDate);
    const diffTime = event.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const events = [
    {
      id: 1,
      name: "Sonam Lhosar (Tamang New Year)",
      monastery: "Rumtek, Phodong Monasteries",
      date: "2025-12-31",
      time: "06:00 AM - 08:00 PM",
      description: "Tamang New Year celebration with ritual prayers, cultural dances (Damphu), and traditional festivities at monasteries.",
      category: "Festival",
      duration: "2 days",
      participants: "400+",
      bookingRequired: false,
      featured: true,
      image: sonamLhosarFestival
    },
    {
      id: 2,
      name: "Losar (Tibetan New Year)",
      monastery: "Rumtek, Phodong Monasteries",
      date: "2025-12-24",
      time: "06:00 AM - 08:00 PM",
      description: "Grand Tibetan New Year celebrations with prayer rituals, masked dances, and monastery visits. The most significant festival.",
      category: "Festival",
      duration: "3 days",
      participants: "500+",
      bookingRequired: true,
      featured: true,
      image: losarFestival
    },
    {
      id: 3,
      name: "Bumchu Festival",
      monastery: "Tashiding Monastery",
      date: "2025-12-14",
      time: "10:00 AM - 04:00 PM",
      description: "Sacred festival involving opening of holy water vase. Water level interpreted as omen for the coming year.",
      category: "Religious",
      duration: "1 day",
      participants: "300+",
      bookingRequired: true,
      featured: false,
      image: tashidingMonastery
    },
    {
      id: 4,
      name: "Saga Dawa",
      monastery: "Monasteries across Sikkim",
      date: "2025-11-28",
      time: "05:00 AM - 09:00 PM",
      description: "Holiest month in Tibetan Buddhism marking Buddha's birth, enlightenment, and parinirvana. Ceremonies and merit-making activities.",
      category: "Religious",
      duration: "1 month",
      participants: "1000+",
      bookingRequired: false,
      featured: true,
      image: sagaDawaEvent
    },
    {
      id: 5,
      name: "Drukpa Tshe-zi",
      monastery: "Buddhist communities statewide",
      date: "2025-07-28",
      time: "08:00 AM - 06:00 PM",
      description: "Celebrated by Drukpa sect with special prayers and ceremonies. Marked as a public holiday in Sikkim.",
      category: "Religious",
      duration: "1 day",
      participants: "250+",
      bookingRequired: false,
      featured: false,
      image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400"
    },
    {
      id: 6,
      name: "Pang Lhabsol",
      monastery: "Rumtek, Ralang Monasteries",
      date: "2025-09-07",
      time: "09:00 AM - 05:00 PM",
      description: "Festival honoring Mount Kanchenjunga as guardian deity. Features ritual sword dances (Pangtoed Chham) and offerings.",
      category: "Cultural",
      duration: "1 day",
      participants: "400+",
      bookingRequired: true,
      featured: false,
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400"
    },
    {
      id: 7,
      name: "Kagyed Dance Festival",
      monastery: "Rumtek, Phodong, Tsuklakhang",
      date: "2025-12-18",
      time: "10:00 AM - 06:00 PM",
      description: "Monks perform sacred Kagyed (Chaam) dances with elaborate masks and costumes as part of year-end ritual cycle.",
      category: "Cultural",
      duration: "2 days",
      participants: "300+",
      bookingRequired: true,
      featured: false,
      image: kagyedDanceFestival
    },
    {
      id: 8,
      name: "Losoong (Sikkimese New Year)",
      monastery: "Rumtek, Tsuklakhang, Phodong",
      date: "2025-12-20",
      time: "08:00 AM - 08:00 PM",
      description: "End of harvest celebration with masked dances (Chaam), community feasts, traditional sports, and rituals.",
      category: "Festival",
      duration: "5 days",
      participants: "600+",
      bookingRequired: false,
      featured: false,
      image: losoongFestival
    },
    // 2026 Events
    {
      id: 9,
      name: "Sonam Lhosar 2026",
      monastery: "Rumtek, Phodong Monasteries",
      date: "2026-01-19",
      time: "06:00 AM - 08:00 PM",
      description: "Tamang New Year celebration with ritual prayers, cultural dances (Damphu), and traditional festivities.",
      category: "Festival",
      duration: "2 days",
      participants: "400+",
      bookingRequired: false,
      featured: false,
      image: sonamLhosarFestival
    },
    {
      id: 10,
      name: "Losar 2026 (Tibetan New Year)",
      monastery: "Rumtek, Phodong Monasteries",
      date: "2026-02-18",
      time: "06:00 AM - 08:00 PM",
      description: "Grand Tibetan New Year celebrations with prayer rituals, masked dances, and monastery visits.",
      category: "Festival",
      duration: "3 days",
      participants: "500+",
      bookingRequired: true,
      featured: false,
      image: losarFestival
    },
    {
      id: 11,
      name: "Bumchu Festival 2026",
      monastery: "Tashiding Monastery",
      date: "2026-03-03",
      time: "10:00 AM - 04:00 PM",
      description: "Sacred festival involving opening of holy water vase. Water level interpreted as omen for the coming year.",
      category: "Religious",
      duration: "1 day",
      participants: "300+",
      bookingRequired: true,
      featured: false,
      image: tashidingMonastery
    },
    {
      id: 12,
      name: "Saga Dawa 2026",
      monastery: "Monasteries across Sikkim",
      date: "2026-05-31",
      time: "05:00 AM - 09:00 PM",
      description: "Holiest month in Tibetan Buddhism marking Buddha's birth, enlightenment, and parinirvana.",
      category: "Religious",
      duration: "1 month",
      participants: "1000+",
      bookingRequired: false,
      featured: false,
      image: sagaDawaEvent
    }
  ];

  const upcomingEvents = events.filter(event => new Date(event.date) >= new Date());
  
  const eventDates = useMemo(() => {
    return events.map((e) => new Date(e.date + "T00:00:00"));
  }, [events]);

  const eventsByISODate = useMemo(() => {
    const map = new Map<string, typeof events>();
    for (const e of events) {
      const key = new Date(e.date + "T00:00:00").toISOString().slice(0,10);
      const list = map.get(key) ?? [];
      list.push(e);
      map.set(key, list);
    }
    return map;
  }, [events]);

  const selectedISO = selectedDate ? new Date(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate()).toISOString().slice(0,10) : undefined;
  const eventsForSelectedDate = selectedISO ? (eventsByISODate.get(selectedISO) ?? []) : [];
  const featuredEvents = events.filter(event => event.featured);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Festival': return 'bg-purple-500/10 text-purple-600 border-purple-200';
      case 'Religious': return 'bg-blue-500/10 text-blue-600 border-blue-200';
      case 'Cultural': return 'bg-green-500/10 text-green-600 border-green-200';
      case 'Retreat': return 'bg-orange-500/10 text-orange-600 border-orange-200';
      default: return 'bg-gray-500/10 text-gray-600 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-text bg-clip-text text-transparent">
              Events &
            </span>
            <br />
            <span className="text-foreground">Festivals</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Join sacred celebrations, cultural festivals, and spiritual retreats at Sikkim's monasteries. 
            Experience ancient traditions and connect with the local Buddhist community.
          </p>
        </div>
      </section>

      {/* Calendar View */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6 sm:mb-8 text-center">Events Calendar</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
            <Card className="lg:col-span-2 p-2 sm:p-4">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                showOutsideDays
                modifiers={{ hasEvent: eventDates }}
                modifiersClassNames={{ hasEvent: "relative after:content-[''] after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:rounded-full after:bg-primary" }}
                className="rounded-2xl border w-full"
              />
            </Card>
            <div className="space-y-3 sm:space-y-4">
              <Card className="p-4 sm:p-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-base sm:text-lg">{selectedDate ? selectedDate.toLocaleDateString() : "Select a date"}</CardTitle>
                  <CardDescription className="text-sm">Events happening on this day</CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                  {eventsForSelectedDate.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No events on this date.</p>
                  ) : (
                    <div className="space-y-2 sm:space-y-3">
                      {eventsForSelectedDate.map((event) => (
                        <Card key={event.id} className="border-muted/60">
                          <CardHeader className="pb-2 p-3 sm:p-4">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <Badge variant="secondary" className="text-xs">{event.category}</Badge>
                              <span className="text-xs text-muted-foreground">{event.time}</span>
                            </div>
                            <CardTitle className="text-sm sm:text-base mt-2">{event.name}</CardTitle>
                            <CardDescription className="flex items-center gap-1 text-xs">
                              <MapPin className="h-3 w-3" />
                              {event.monastery}
                            </CardDescription>
                          </CardHeader>
                          <CardContent className="pt-0 p-3 sm:p-4">
                            <p className="text-xs sm:text-sm text-muted-foreground mb-3 line-clamp-2">{event.description}</p>
                            <div className="flex gap-2">
                              <Button size="sm" className="flex-1 text-xs">
                                {event.bookingRequired ? 'RSVP' : 'Add to Calendar'}
                              </Button>
                              <Button size="sm" variant="outline" className="text-xs">Details</Button>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card className="p-4 sm:p-6">
                <CardHeader className="px-0 pt-0">
                  <CardTitle className="text-base sm:text-lg">Upcoming Highlights</CardTitle>
                </CardHeader>
                <CardContent className="px-0">
                  <div className="space-y-2 sm:space-y-3">
                    {featuredEvents.slice(0,3).map((event) => (
                      <div key={event.id} className="flex items-start gap-2 sm:gap-3">
                        <span className="text-xs sm:text-sm w-20 sm:w-24 text-muted-foreground flex-shrink-0">{new Date(event.date).toLocaleDateString()}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium truncate">{event.name}</p>
                          <p className="text-xs text-muted-foreground truncate">{event.monastery}</p>
                        </div>
                        <Badge className={`${getCategoryColor(event.category)} text-xs flex-shrink-0`}>{event.category}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="px-4 sm:px-6 lg:px-8 pb-12">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Featured Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredEvents.map((event) => (
              <Card key={event.id} className="group hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden">
                <div className="relative overflow-hidden">
                  <img
                    src={event.image}
                    alt={event.name}
                    className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <Badge className={getCategoryColor(event.category)}>
                      {event.category}
                    </Badge>
                    <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm">
                      Featured
                    </Badge>
                  </div>
                  <div className="absolute bottom-4 left-4 text-white">
                    <h3 className="text-2xl font-bold mb-2">{event.name}</h3>
                    <p className="flex items-center gap-2 text-sm">
                      <MapPin className="h-4 w-4" />
                      {event.monastery}
                    </p>
                  </div>
                </div>
                <CardContent className="p-6">
                  <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center gap-1">
                      <CalendarIcon className="h-4 w-4" />
                      {new Date(event.date).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {event.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {event.participants}
                    </span>
                    {calculateDaysToGo(event.date) > 0 && (
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                        {calculateDaysToGo(event.date)} days to go
                      </span>
                    )}
                  </div>
                  <p className="text-muted-foreground mb-4">{event.description}</p>
                  <div className="flex gap-2">
                    <Button className="flex-1">
                      <Heart className="h-4 w-4 mr-2" />
                      {event.bookingRequired ? 'RSVP Required' : 'Join Event'}
                    </Button>
                    <Button variant="outline">
                      <Camera className="h-4 w-4 mr-2" />
                      Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* All Events */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold mb-8 text-center">Upcoming Events</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingEvents.map((event) => (
              <Card key={event.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden">
                <div className="relative overflow-hidden">
                  <img
                    src={event.image}
                    alt={event.name}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                  <div className="absolute top-4 left-4">
                    <Badge className={getCategoryColor(event.category)}>
                      {event.category}
                    </Badge>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle className="line-clamp-1">{event.name}</CardTitle>
                  <CardDescription className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {event.monastery}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="h-4 w-4" />
                      {new Date(event.date).toLocaleDateString()}
                      {calculateDaysToGo(event.date) > 0 && (
                        <span className="ml-2 px-2 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium">
                          {calculateDaysToGo(event.date)} days to go
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      {event.time}
                    </div>
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      {event.participants} expected
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                    {event.description}
                  </p>
                  <Button className="w-full group">
                    {event.bookingRequired ? (
                      <>
                        <Heart className="h-4 w-4 mr-2 transition-transform group-hover:scale-110" />
                        RSVP Now
                      </>
                    ) : (
                      <>
                        <CalendarIcon className="h-4 w-4 mr-2 transition-transform group-hover:scale-110" />
                        Add to Calendar
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-4xl mx-auto text-center bg-card rounded-2xl border p-8">
          <CalendarIcon className="h-16 w-16 mx-auto text-primary mb-6" />
          <h2 className="text-3xl font-bold mb-4">Never Miss an Event</h2>
          <p className="text-muted-foreground mb-8">
            Subscribe to our cultural calendar and get notifications about upcoming festivals, 
            retreats, and special ceremonies at Sikkim's monasteries.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
            <Button className="flex-1">
              <CalendarIcon className="h-4 w-4 mr-2" />
              Subscribe to Calendar
            </Button>
            <Button variant="outline" className="flex-1">
              Download App
            </Button>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Events;