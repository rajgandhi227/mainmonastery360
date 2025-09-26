import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { 
  MapPin, 
  Clock, 
  DollarSign, 
  Users, 
  Calendar, 
  Plane, 
  Car, 
  Camera,
  Mountain,
  Sparkles,
  Loader2,
  Download,
  Share2
} from 'lucide-react';
import { openAIService, TripPlanRequest, TripPlanResponse } from '@/services/openaiService';

const AITripPlanner = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [tripPlan, setTripPlan] = useState<TripPlanResponse | null>(null);
  const [formData, setFormData] = useState<TripPlanRequest>({
    duration: '',
    interests: [],
    budget: '',
    travelStyle: '',
    specialRequirements: ''
  });
  const { toast } = useToast();

  const interestOptions = [
    'Monasteries & Temples',
    'Nature & Trekking',
    'Photography',
    'Cultural Experiences',
    'Adventure Sports',
    'Local Cuisine',
    'Shopping',
    'Wildlife',
    'History & Heritage',
    'Spiritual Journey'
  ];

  const budgetOptions = [
    'Budget (₹5,000-10,000)',
    'Mid-range (₹10,000-25,000)',
    'Luxury (₹25,000+)',
    'Flexible'
  ];

  const travelStyleOptions = [
    'Relaxed & Leisurely',
    'Active & Adventurous',
    'Cultural Immersion',
    'Photography Focus',
    'Spiritual Retreat',
    'Family Friendly',
    'Solo Travel',
    'Group Travel'
  ];

  const handleInterestToggle = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const generateTripPlan = async () => {
    if (!formData.duration || !formData.budget || !formData.travelStyle || formData.interests.length === 0) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields to generate your trip plan.",
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    setIsGenerating(true);
    try {
      const plan = await openAIService.generateTripPlan(formData);
      setTripPlan(plan);
      toast({
        title: "Trip Plan Generated!",
        description: "Your personalized Sikkim itinerary is ready.",
        duration: 3000,
      });
    } catch (error) {
      console.error('Error generating trip plan:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate trip plan. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const resetForm = () => {
    setFormData({
      duration: '',
      interests: [],
      budget: '',
      travelStyle: '',
      specialRequirements: ''
    });
    setTripPlan(null);
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Sparkles className="h-8 w-8 text-primary" />
          AI Trip Planner
        </h1>
        <p className="text-muted-foreground">
          Get a personalized itinerary for your Sikkim adventure powered by AI
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trip Planning Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Plan Your Trip
            </CardTitle>
            <CardDescription>
              Tell us about your preferences and we'll create the perfect itinerary
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Duration */}
            <div className="space-y-2">
              <Label htmlFor="duration">Trip Duration *</Label>
              <Select value={formData.duration} onValueChange={(value) => setFormData(prev => ({ ...prev, duration: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-2 days">1-2 days</SelectItem>
                  <SelectItem value="3-4 days">3-4 days</SelectItem>
                  <SelectItem value="5-7 days">5-7 days</SelectItem>
                  <SelectItem value="1-2 weeks">1-2 weeks</SelectItem>
                  <SelectItem value="2+ weeks">2+ weeks</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Budget */}
            <div className="space-y-2">
              <Label htmlFor="budget">Budget Range *</Label>
              <Select value={formData.budget} onValueChange={(value) => setFormData(prev => ({ ...prev, budget: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select budget" />
                </SelectTrigger>
                <SelectContent>
                  {budgetOptions.map((option) => (
                    <SelectItem key={option} value={option}>{option}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Travel Style */}
            <div className="space-y-2">
              <Label htmlFor="travelStyle">Travel Style *</Label>
              <Select value={formData.travelStyle} onValueChange={(value) => setFormData(prev => ({ ...prev, travelStyle: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select travel style" />
                </SelectTrigger>
                <SelectContent>
                  {travelStyleOptions.map((option) => (
                    <SelectItem key={option} value={option}>{option}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Interests */}
            <div className="space-y-2">
              <Label>Interests * (Select all that apply)</Label>
              <div className="grid grid-cols-2 gap-2">
                {interestOptions.map((interest) => (
                  <Button
                    key={interest}
                    variant={formData.interests.includes(interest) ? "default" : "outline"}
                    size="sm"
                    onClick={() => handleInterestToggle(interest)}
                    className="justify-start text-xs"
                  >
                    {interest}
                  </Button>
                ))}
              </div>
            </div>

            {/* Special Requirements */}
            <div className="space-y-2">
              <Label htmlFor="specialRequirements">Special Requirements</Label>
              <Textarea
                id="specialRequirements"
                placeholder="Any special needs, dietary restrictions, accessibility requirements, etc."
                value={formData.specialRequirements}
                onChange={(e) => setFormData(prev => ({ ...prev, specialRequirements: e.target.value }))}
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={generateTripPlan} 
                disabled={isGenerating}
                className="flex-1"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Generating Plan...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    Generate Trip Plan
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={resetForm}>
                Reset
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Trip Plan Results */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Your Itinerary
            </CardTitle>
            <CardDescription>
              {tripPlan ? "Your personalized Sikkim itinerary" : "Your trip plan will appear here"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {tripPlan ? (
              <ScrollArea className="h-[500px]">
                <div className="space-y-4">
                  {/* Trip Summary */}
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <h3 className="font-semibold flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Trip Summary
                    </h3>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Total Cost:</span>
                        <p className="text-muted-foreground">{tripPlan.summary.totalCost}</p>
                      </div>
                      <div>
                        <span className="font-medium">Best Time:</span>
                        <p className="text-muted-foreground">{tripPlan.summary.bestTimeToVisit}</p>
                      </div>
                    </div>
                  </div>

                  {/* Daily Itinerary */}
                  <div className="space-y-4">
                    {tripPlan.itinerary.map((day, index) => (
                      <Card key={index} className="border-l-4 border-l-primary">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-lg flex items-center gap-2">
                            <Calendar className="h-4 w-4" />
                            {day.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {day.duration}
                            </div>
                            <div className="flex items-center gap-1">
                              <DollarSign className="h-3 w-3" />
                              {day.cost}
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Activities:</h4>
                            <ul className="space-y-1">
                              {day.activities.map((activity, actIndex) => (
                                <li key={actIndex} className="flex items-start gap-2 text-sm">
                                  <span className="w-1 h-1 bg-primary rounded-full mt-2 flex-shrink-0"></span>
                                  {activity}
                                </li>
                              ))}
                            </ul>
                          </div>

                          {day.tips.length > 0 && (
                            <div>
                              <h4 className="font-medium mb-2">Tips:</h4>
                              <div className="flex flex-wrap gap-1">
                                {day.tips.map((tip, tipIndex) => (
                                  <Badge key={tipIndex} variant="secondary" className="text-xs">
                                    {tip}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {/* Essential Items & Notes */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg dark:bg-blue-900/20">
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Mountain className="h-4 w-4" />
                        Essential Items
                      </h4>
                      <ul className="space-y-1 text-sm">
                        {tripPlan.summary.essentialItems.map((item, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="w-1 h-1 bg-blue-500 rounded-full mt-2 flex-shrink-0"></span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-amber-50 p-4 rounded-lg dark:bg-amber-900/20">
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Sparkles className="h-4 w-4" />
                        Important Notes
                      </h4>
                      <ul className="space-y-1 text-sm">
                        {tripPlan.summary.importantNotes.map((note, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="w-1 h-1 bg-amber-500 rounded-full mt-2 flex-shrink-0"></span>
                            {note}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-4">
                    <Button variant="outline" className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Download PDF
                    </Button>
                    <Button variant="outline" className="flex-1">
                      <Share2 className="h-4 w-4 mr-2" />
                      Share Plan
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Fill out the form to generate your personalized trip plan</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AITripPlanner;
