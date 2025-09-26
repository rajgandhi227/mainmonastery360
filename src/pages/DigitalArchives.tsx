import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  Archive, 
  Search, 
  Filter, 
  Download, 
  Play, 
  Image, 
  FileText, 
  Music, 
  Video, 
  MapPin, 
  Calendar,
  Tag,
  Eye,
  ZoomIn,
  ExternalLink,
  Grid3X3,
  List,
  SortAsc,
  SortDesc
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { api } from "@/lib/api";

interface ArchiveItem {
  id: number;
  title: string;
  description: string;
  type: 'image' | 'video' | 'document' | 'audio';
  file_url: string;
  monastery_name: string;
  tags: string[];
  created_at: string;
  metadata?: {
    year?: string;
    location?: string;
    coordinates?: { lat: number; lng: number };
    resolution?: string;
    duration?: string;
    size?: string;
  };
}

const DigitalArchives = () => {
  const [archives, setArchives] = useState<ArchiveItem[]>([]);
  const [filteredArchives, setFilteredArchives] = useState<ArchiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string>("all");
  const [selectedMonastery, setSelectedMonastery] = useState<string>("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("newest");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedItem, setSelectedItem] = useState<ArchiveItem | null>(null);
  const [monasteries, setMonasteries] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);

  // Sample data - replace with API calls
  const sampleArchives: ArchiveItem[] = [
    {
      id: 1,
      title: "Rumtek Monastery Golden Stupa",
      description: "High-resolution image of the magnificent golden stupa at Rumtek Monastery, showcasing intricate Tibetan architecture.",
      type: "image",
      file_url: "/api/placeholder/800/600",
      monastery_name: "Rumtek Monastery",
      tags: ["architecture", "stupa", "golden", "tibetan"],
      created_at: "2024-01-15",
      metadata: {
        year: "2024",
        location: "East Sikkim",
        coordinates: { lat: 27.2756, lng: 88.6122 },
        resolution: "4K",
        size: "2.3 MB"
      }
    },
    {
      id: 2,
      title: "Losar Festival Ceremony",
      description: "Video recording of the traditional Losar (Tibetan New Year) celebration at Rumtek Monastery.",
      type: "video",
      file_url: "/api/placeholder/800/600",
      monastery_name: "Rumtek Monastery",
      tags: ["festival", "ceremony", "losar", "celebration"],
      created_at: "2024-01-10",
      metadata: {
        year: "2024",
        location: "East Sikkim",
        duration: "15:30",
        size: "45.2 MB"
      }
    },
    {
      id: 3,
      title: "Pemayangtse Monastery Manuscript",
      description: "Digitized historical manuscript from Pemayangtse Monastery containing ancient Buddhist teachings.",
      type: "document",
      file_url: "/api/placeholder/800/600",
      monastery_name: "Pemayangtse Monastery",
      tags: ["manuscript", "buddhist", "historical", "scripture"],
      created_at: "2024-01-08",
      metadata: {
        year: "1705",
        location: "West Sikkim",
        size: "1.8 MB"
      }
    },
    {
      id: 4,
      title: "Traditional Buddhist Chanting",
      description: "Audio recording of monks performing traditional Buddhist chants at Tashiding Monastery.",
      type: "audio",
      file_url: "/api/placeholder/800/600",
      monastery_name: "Tashiding Monastery",
      tags: ["chanting", "monks", "buddhist", "traditional"],
      created_at: "2024-01-05",
      metadata: {
        year: "2024",
        location: "West Sikkim",
        duration: "8:45",
        size: "12.1 MB"
      }
    },
    {
      id: 5,
      title: "Enchey Monastery Mural Art",
      description: "Detailed photograph of ancient mural paintings depicting Buddhist deities and stories.",
      type: "image",
      file_url: "/api/placeholder/800/600",
      monastery_name: "Enchey Monastery",
      tags: ["mural", "art", "buddhist", "deities"],
      created_at: "2024-01-03",
      metadata: {
        year: "2024",
        location: "Gangtok",
        coordinates: { lat: 27.3331, lng: 88.6122 },
        resolution: "4K",
        size: "3.1 MB"
      }
    },
    {
      id: 6,
      title: "360° Virtual Tour - Rumtek",
      description: "Immersive 360-degree virtual tour of Rumtek Monastery's main prayer hall and surrounding areas.",
      type: "video",
      file_url: "/api/placeholder/800/600",
      monastery_name: "Rumtek Monastery",
      tags: ["virtual tour", "360", "prayer hall", "immersive"],
      created_at: "2024-01-01",
      metadata: {
        year: "2024",
        location: "East Sikkim",
        duration: "25:15",
        size: "128.5 MB"
      }
    }
  ];

  useEffect(() => {
    // Simulate API call
    const loadArchives = async () => {
      setLoading(true);
      try {
        // Replace with actual API call
        // const response = await api.getArchives();
        // setArchives(response.data);
        
        // Using sample data for now
        setArchives(sampleArchives);
        
        // Extract unique monasteries and tags
        const uniqueMonasteries = [...new Set(sampleArchives.map(item => item.monastery_name))];
        const uniqueTags = [...new Set(sampleArchives.flatMap(item => item.tags))];
        
        setMonasteries(uniqueMonasteries);
        setTags(uniqueTags);
      } catch (error) {
        console.error('Failed to load archives:', error);
      } finally {
        setLoading(false);
      }
    };

    loadArchives();
  }, []);

  useEffect(() => {
    let filtered = archives;

    // Apply filters
    if (searchQuery) {
      filtered = filtered.filter(item =>
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    if (selectedType !== "all") {
      filtered = filtered.filter(item => item.type === selectedType);
    }

    if (selectedMonastery !== "all") {
      filtered = filtered.filter(item => item.monastery_name === selectedMonastery);
    }

    if (selectedTag !== "all") {
      filtered = filtered.filter(item => item.tags.includes(selectedTag));
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        case "oldest":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case "title":
          return a.title.localeCompare(b.title);
        case "monastery":
          return a.monastery_name.localeCompare(b.monastery_name);
        default:
          return 0;
      }
    });

    setFilteredArchives(filtered);
  }, [archives, searchQuery, selectedType, selectedMonastery, selectedTag, sortBy]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "image": return <Image className="h-4 w-4" />;
      case "video": return <Video className="h-4 w-4" />;
      case "document": return <FileText className="h-4 w-4" />;
      case "audio": return <Music className="h-4 w-4" />;
      default: return <Archive className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "image": return "bg-blue-500/10 text-blue-600 border-blue-200";
      case "video": return "bg-red-500/10 text-red-600 border-red-200";
      case "document": return "bg-green-500/10 text-green-600 border-green-200";
      case "audio": return "bg-purple-500/10 text-purple-600 border-purple-200";
      default: return "bg-gray-500/10 text-gray-600 border-gray-200";
    }
  };

  const formatFileSize = (size?: string) => {
    if (!size) return "";
    return size;
  };

  const formatDuration = (duration?: string) => {
    if (!duration) return "";
    return duration;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-24 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            <span className="bg-gradient-text bg-clip-text text-transparent">
              Digital
            </span>
            <br />
            <span className="text-foreground">Archives</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Explore the rich cultural heritage of Sikkim's monasteries through our comprehensive 
            digital archive of images, videos, documents, and audio recordings.
          </p>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="px-4 sm:px-6 lg:px-8 pb-8">
        <div className="max-w-7xl mx-auto">
          <Card className="p-6">
            <div className="flex flex-col lg:flex-row gap-4 mb-6">
              {/* Search */}
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search archives..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap gap-4">
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="image">Images</SelectItem>
                    <SelectItem value="video">Videos</SelectItem>
                    <SelectItem value="document">Documents</SelectItem>
                    <SelectItem value="audio">Audio</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={selectedMonastery} onValueChange={setSelectedMonastery}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Monastery" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Monasteries</SelectItem>
                    {monasteries.map(monastery => (
                      <SelectItem key={monastery} value={monastery}>{monastery}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedTag} onValueChange={setSelectedTag}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Tag" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Tags</SelectItem>
                    {tags.map(tag => (
                      <SelectItem key={tag} value={tag}>{tag}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="oldest">Oldest</SelectItem>
                    <SelectItem value="title">Title</SelectItem>
                    <SelectItem value="monastery">Monastery</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* View Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === "grid" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>

              <div className="text-sm text-muted-foreground">
                {filteredArchives.length} items found
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Archives Grid/List */}
      <section className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading archives...</p>
            </div>
          ) : filteredArchives.length === 0 ? (
            <div className="text-center py-12">
              <Archive className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium mb-2">No archives found</h3>
              <p className="text-muted-foreground">Try adjusting your search criteria</p>
            </div>
          ) : (
            <div className={viewMode === "grid" 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
              : "space-y-4"
            }>
              {filteredArchives.map((item) => (
                <Card key={item.id} className="group hover:shadow-lg transition-all duration-300">
                  {viewMode === "grid" ? (
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2">
                          {getTypeIcon(item.type)}
                          <Badge className={getTypeColor(item.type)}>
                            {item.type}
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedItem(item)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>

                      <CardHeader className="px-0 pt-0">
                        <CardTitle className="text-lg line-clamp-2">{item.title}</CardTitle>
                        <CardDescription className="line-clamp-2">
                          {item.description}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="px-0">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
                          <MapPin className="h-4 w-4" />
                          {item.monastery_name}
                        </div>

                        <div className="flex flex-wrap gap-1 mb-4">
                          {item.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {item.tags.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{item.tags.length - 3}
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>{new Date(item.created_at).toLocaleDateString()}</span>
                          {item.metadata?.size && (
                            <span>{formatFileSize(item.metadata.size)}</span>
                          )}
                        </div>
                      </CardContent>
                    </div>
                  ) : (
                    <div className="p-4">
                      <div className="flex items-center gap-4">
                        <div className="flex-shrink-0">
                          <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                            {getTypeIcon(item.type)}
                          </div>
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h3 className="font-medium line-clamp-1">{item.title}</h3>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {item.description}
                              </p>
                              <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3" />
                                  {item.monastery_name}
                                </span>
                                <span>{new Date(item.created_at).toLocaleDateString()}</span>
                                {item.metadata?.size && (
                                  <span>{formatFileSize(item.metadata.size)}</span>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              <Badge className={getTypeColor(item.type)}>
                                {item.type}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setSelectedItem(item)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Archive Detail Modal */}
      <Dialog open={!!selectedItem} onOpenChange={() => setSelectedItem(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedItem && getTypeIcon(selectedItem.type)}
              {selectedItem?.title}
            </DialogTitle>
          </DialogHeader>
          
          {selectedItem && (
            <div className="space-y-6">
              {/* Media Preview */}
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                {selectedItem.type === "image" && (
                  <div className="text-center">
                    <Image className="h-16 w-16 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Image Preview</p>
                    <p className="text-xs text-muted-foreground">
                      {selectedItem.metadata?.resolution} • {formatFileSize(selectedItem.metadata?.size)}
                    </p>
                  </div>
                )}
                {selectedItem.type === "video" && (
                  <div className="text-center">
                    <Video className="h-16 w-16 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Video Preview</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDuration(selectedItem.metadata?.duration)} • {formatFileSize(selectedItem.metadata?.size)}
                    </p>
                  </div>
                )}
                {selectedItem.type === "audio" && (
                  <div className="text-center">
                    <Music className="h-16 w-16 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Audio Preview</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDuration(selectedItem.metadata?.duration)} • {formatFileSize(selectedItem.metadata?.size)}
                    </p>
                  </div>
                )}
                {selectedItem.type === "document" && (
                  <div className="text-center">
                    <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">Document Preview</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(selectedItem.metadata?.size)}
                    </p>
                  </div>
                )}
              </div>

              {/* Details */}
              <div className="space-y-4">
                <div>
                  <h4 className="font-medium mb-2">Description</h4>
                  <p className="text-sm text-muted-foreground">{selectedItem.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Monastery</h4>
                    <p className="text-sm text-muted-foreground">{selectedItem.monastery_name}</p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Type</h4>
                    <Badge className={getTypeColor(selectedItem.type)}>
                      {selectedItem.type}
                    </Badge>
                  </div>
                </div>

                {selectedItem.metadata && (
                  <div>
                    <h4 className="font-medium mb-2">Metadata</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {selectedItem.metadata.year && (
                        <div>
                          <span className="text-muted-foreground">Year:</span> {selectedItem.metadata.year}
                        </div>
                      )}
                      {selectedItem.metadata.location && (
                        <div>
                          <span className="text-muted-foreground">Location:</span> {selectedItem.metadata.location}
                        </div>
                      )}
                      {selectedItem.metadata.resolution && (
                        <div>
                          <span className="text-muted-foreground">Resolution:</span> {selectedItem.metadata.resolution}
                        </div>
                      )}
                      {selectedItem.metadata.duration && (
                        <div>
                          <span className="text-muted-foreground">Duration:</span> {selectedItem.metadata.duration}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <h4 className="font-medium mb-2">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.tags.map((tag) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t">
                <Button className="flex-1">
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Full Size
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default DigitalArchives;