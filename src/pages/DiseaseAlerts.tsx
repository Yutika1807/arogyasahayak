import { useState, useMemo } from "react";
import Layout from "@/components/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, TrendingUp, AlertTriangle, Info, Activity } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Mock data for disease alerts
const mockDiseaseAlerts = [
  {
    id: "1",
    disease: "Dengue Fever",
    location: { lat: 28.6139, lng: 77.2090, area: "Delhi NCR" },
    cases: 245,
    severity: "high" as const,
    date: new Date().toISOString(),
    trend: "increasing",
    description: "Rising cases reported in South Delhi areas",
    affectedAreas: ["Saket", "Vasant Kunj", "Greater Kailash"],
  },
  {
    id: "2",
    disease: "Seasonal Flu",
    location: { lat: 19.0760, lng: 72.8777, area: "Mumbai" },
    cases: 89,
    severity: "medium" as const,
    date: new Date().toISOString(),
    trend: "stable",
    description: "Moderate flu activity in western suburbs",
    affectedAreas: ["Andheri", "Bandra", "Juhu"],
  },
  {
    id: "3",
    disease: "Malaria",
    location: { lat: 13.0827, lng: 80.2707, area: "Chennai" },
    cases: 67,
    severity: "medium" as const,
    date: new Date().toISOString(),
    trend: "decreasing",
    description: "Cases declining after monsoon control measures",
    affectedAreas: ["T. Nagar", "Mylapore", "Adyar"],
  },
  {
    id: "4",
    disease: "Typhoid",
    location: { lat: 22.5726, lng: 88.3639, area: "Kolkata" },
    cases: 34,
    severity: "low" as const,
    date: new Date().toISOString(),
    trend: "stable",
    description: "Isolated cases in northern districts",
    affectedAreas: ["Salt Lake", "New Town", "Rajarhat"],
  },
  {
    id: "5",
    disease: "Chikungunya",
    location: { lat: 12.9716, lng: 77.5946, area: "Bangalore" },
    cases: 156,
    severity: "high" as const,
    date: new Date().toISOString(),
    trend: "increasing",
    description: "Sharp increase in cases post-monsoon",
    affectedAreas: ["Whitefield", "Electronic City", "Marathahalli"],
  },
  {
    id: "6",
    disease: "COVID-19",
    location: { lat: 25.5941, lng: 85.1376, area: "Patna" },
    cases: 12,
    severity: "low" as const,
    date: new Date().toISOString(),
    trend: "decreasing",
    description: "Minimal cases, mostly mild symptoms",
    affectedAreas: ["Boring Road", "Kankarbagh", "Patliputra"],
  },
];

export default function DiseaseAlerts() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAlert, setSelectedAlert] = useState<typeof mockDiseaseAlerts[0] | null>(null);

  const filteredAlerts = useMemo(() => {
    return mockDiseaseAlerts.filter(
      (alert) =>
        alert.disease.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.location.area.toLowerCase().includes(searchQuery.toLowerCase()) ||
        alert.affectedAreas.some(area => 
          area.toLowerCase().includes(searchQuery.toLowerCase())
        )
    );
  }, [searchQuery]);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "destructive";
      case "medium":
        return "secondary";
      case "low":
        return "outline";
      default:
        return "default";
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "increasing":
        return <TrendingUp className="h-4 w-4 text-destructive" />;
      case "decreasing":
        return <TrendingUp className="h-4 w-4 text-green-600 rotate-180" />;
      default:
        return <Activity className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const totalCases = filteredAlerts.reduce((sum, alert) => sum + alert.cases, 0);
  const highSeverityCount = filteredAlerts.filter(a => a.severity === "high").length;

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Disease Alerts</h1>
          <p className="text-muted-foreground">
            Real-time disease outbreak monitoring and alerts
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by disease, location, or area..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Statistics Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredAlerts.length}</div>
              <p className="text-xs text-muted-foreground">Across India</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Cases</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalCases}</div>
              <p className="text-xs text-muted-foreground">Reported today</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">High Severity</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{highSeverityCount}</div>
              <p className="text-xs text-muted-foreground">Immediate attention</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Last Updated</CardTitle>
              <Info className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </div>
              <p className="text-xs text-muted-foreground">Live monitoring</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="map" className="space-y-4">
          <TabsList>
            <TabsTrigger value="map">Map View</TabsTrigger>
            <TabsTrigger value="list">List View</TabsTrigger>
          </TabsList>

          <TabsContent value="map" className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-3">
              {/* Map Placeholder */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Disease Outbreak Map</CardTitle>
                  <CardDescription>
                    Interactive map showing disease hotspots
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="relative h-[500px] bg-muted rounded-lg flex items-center justify-center">
                    <div className="text-center space-y-4">
                      <MapPin className="h-16 w-16 text-muted-foreground mx-auto" />
                      <div className="space-y-2">
                        <p className="text-lg font-medium">Interactive Map View</p>
                        <p className="text-sm text-muted-foreground max-w-sm">
                          To enable real-time map visualization, connect with Google Maps or Mapbox API
                        </p>
                      </div>
                      <Alert className="max-w-md">
                        <Info className="h-4 w-4" />
                        <AlertDescription>
                          Map integration can be enabled in Settings → API Configuration
                        </AlertDescription>
                      </Alert>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Alert Details Sidebar */}
              <Card>
                <CardHeader>
                  <CardTitle>Alert Details</CardTitle>
                  <CardDescription>
                    {selectedAlert ? "Selected outbreak information" : "Click on an alert to view details"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {selectedAlert ? (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-semibold">{selectedAlert.disease}</h4>
                        <p className="text-sm text-muted-foreground">{selectedAlert.location.area}</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Severity</span>
                          <Badge variant={getSeverityColor(selectedAlert.severity)}>
                            {selectedAlert.severity}
                          </Badge>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Cases</span>
                          <span className="font-medium">{selectedAlert.cases}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Trend</span>
                          <div className="flex items-center gap-1">
                            {getTrendIcon(selectedAlert.trend)}
                            <span className="text-sm capitalize">{selectedAlert.trend}</span>
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-1">Description</p>
                        <p className="text-sm text-muted-foreground">{selectedAlert.description}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium mb-2">Affected Areas</p>
                        <div className="flex flex-wrap gap-1">
                          {selectedAlert.affectedAreas.map((area) => (
                            <Badge key={area} variant="outline" className="text-xs">
                              {area}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Info className="h-8 w-8 mx-auto mb-2" />
                      <p className="text-sm">Select an alert from the list to view details</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="list" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Disease Alerts List</CardTitle>
                <CardDescription>
                  All active disease outbreaks and health alerts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px]">
                  <div className="space-y-4">
                    {filteredAlerts.map((alert) => (
                      <Card
                        key={alert.id}
                        className="cursor-pointer hover:bg-accent transition-colors"
                        onClick={() => setSelectedAlert(alert)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-2">
                                <h4 className="font-semibold">{alert.disease}</h4>
                                <Badge variant={getSeverityColor(alert.severity)}>
                                  {alert.severity}
                                </Badge>
                                {getTrendIcon(alert.trend)}
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <MapPin className="h-3 w-3" />
                                <span>{alert.location.area}</span>
                                <span>•</span>
                                <span>{alert.cases} cases</span>
                              </div>
                              <p className="text-sm text-muted-foreground">{alert.description}</p>
                              <div className="flex flex-wrap gap-1">
                                {alert.affectedAreas.map((area) => (
                                  <Badge key={area} variant="outline" className="text-xs">
                                    {area}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(alert.date).toLocaleDateString('en-IN')}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}