import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, Bell, MapPin, Apple, Building2, Shield, 
  MessageSquare, FolderOpen, Calendar, Activity,
  CheckCircle2, AlertCircle, Pill, Heart, TrendingUp,
  Brain, Stethoscope, Clock, ArrowRight, Sparkles
} from 'lucide-react';
import { getCurrentUser } from '@/utils/auth';
import { getStorageItem } from '@/utils/storage';
import { Medicine } from '@/types';
import { format } from 'date-fns';

export default function Dashboard() {
  const user = getCurrentUser();
  const [todaysMeds, setTodaysMeds] = useState<Medicine[]>([]);
  const [completedMeds, setCompletedMeds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const medicines = getStorageItem<Medicine[]>('med_flow_medicines') || [];
    const today = format(new Date(), 'yyyy-MM-dd');
    
    const activeMeds = medicines.filter(med => {
      const startDate = new Date(med.startDate);
      const endDate = med.endDate ? new Date(med.endDate) : new Date();
      const todayDate = new Date(today);
      
      return todayDate >= startDate && todayDate <= endDate;
    });
    
    setTodaysMeds(activeMeds);
    
    // Load completed meds for today
    const completed = new Set<string>();
    activeMeds.forEach(med => {
      if (med.completed?.includes(today)) {
        completed.add(med.id);
      }
    });
    setCompletedMeds(completed);
  }, []);

  const toggleMedicine = (medId: string) => {
    const newCompleted = new Set(completedMeds);
    
    if (completedMeds.has(medId)) {
      newCompleted.delete(medId);
    } else {
      newCompleted.add(medId);
    }
    
    setCompletedMeds(newCompleted);
    
    // Update storage
    const medicines = getStorageItem<Medicine[]>('med_flow_medicines') || [];
    const today = format(new Date(), 'yyyy-MM-dd');
    
    const updatedMeds = medicines.map(med => {
      if (med.id === medId) {
        const completed = med.completed || [];
        if (newCompleted.has(medId)) {
          if (!completed.includes(today)) {
            completed.push(today);
          }
        } else {
          const index = completed.indexOf(today);
          if (index > -1) {
            completed.splice(index, 1);
          }
        }
        return { ...med, completed };
      }
      return med;
    });
    
    localStorage.setItem('med_flow_medicines', JSON.stringify(updatedMeds));
  };

  const features = [
    { 
      path: '/patient-history', 
      label: 'Patient History', 
      icon: FolderOpen, 
      gradient: 'from-blue-500 to-blue-600',
      description: 'Complete medical records'
    },
    { 
      path: '/prescription-reader', 
      label: 'Prescription Reader', 
      icon: FileText, 
      gradient: 'from-purple-500 to-purple-600',
      description: 'Scan & translate prescriptions'
    },
    { 
      path: '/medicine-reminders', 
      label: 'Medicine Reminders', 
      icon: Bell, 
      gradient: 'from-orange-500 to-orange-600',
      description: 'Never miss a dose'
    },
    { 
      path: '/insurance-schemes', 
      label: 'Government Schemes', 
      icon: Shield, 
      gradient: 'from-teal-500 to-teal-600',
      description: 'Health benefits & policies'
    },
    { 
      path: '/disease-alerts', 
      label: 'Disease Alerts', 
      icon: MapPin, 
      gradient: 'from-red-500 to-red-600',
      description: 'Local health warnings'
    },
    { 
      path: '/diet-plan', 
      label: 'Diet Plan', 
      icon: Apple, 
      gradient: 'from-green-500 to-green-600',
      description: 'Personalized nutrition'
    },
    { 
      path: '/hospitals', 
      label: 'Hospitals', 
      icon: Building2, 
      gradient: 'from-indigo-500 to-indigo-600',
      description: 'Find nearby hospitals'
    }
  ];

  const aiSuggestion = "Based on your profile: Stay hydrated with at least 8 glasses of water today. Take a 15-minute walk after lunch. Remember to take your medications on time!";

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="mb-10 relative">
          <div className="absolute inset-0 bg-gradient-primary opacity-5 rounded-3xl" />
          <div className="relative p-8 lg:p-12">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-2 w-2 rounded-full bg-success animate-pulse" />
              <span className="text-sm text-muted-foreground">Active now</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold mb-3 bg-gradient-primary bg-clip-text text-transparent">
              Welcome back, {user?.fullName?.split(' ')[0]}!
            </h1>
            <p className="text-lg text-muted-foreground mb-6">
              {format(new Date(), 'EEEE, MMMM d, yyyy')} • Your health dashboard
            </p>
            
            {/* Quick Stats Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-card/50 backdrop-blur rounded-xl p-4 border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary-light flex items-center justify-center">
                    <Heart className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Blood Group</p>
                    <p className="text-xl font-bold text-foreground">{user?.bloodGroup || 'Not Set'}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-card/50 backdrop-blur rounded-xl p-4 border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-success/20 flex items-center justify-center">
                    <Pill className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Today's Meds</p>
                    <p className="text-xl font-bold text-foreground">{todaysMeds.length} doses</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-card/50 backdrop-blur rounded-xl p-4 border border-border/50">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-warning/20 flex items-center justify-center">
                    <Clock className="h-5 w-5 text-warning" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Pending</p>
                    <p className="text-xl font-bold text-foreground">
                      {todaysMeds.filter(m => !completedMeds.has(m.id)).length} tasks
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* AI Assistant Card */}
        <Link to="/chatbot" className="block mb-8">
          <Card className="overflow-hidden border-0 shadow-float hover:shadow-xl transition-all duration-500 hover:-translate-y-1 group bg-gradient-hero">
            <CardContent className="p-8 lg:p-10">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-primary-foreground/20 text-primary-foreground border-0">
                      <Sparkles className="h-3 w-3 mr-1" />
                      AI Powered
                    </Badge>
                  </div>
                  <h2 className="text-3xl font-bold mb-3 text-primary-foreground">
                    Your AI Health Assistant
                  </h2>
                  <p className="text-lg text-primary-foreground/90 mb-6 max-w-2xl">
                    Get instant health advice, check symptoms, and learn about government schemes. Available 24/7 in your language.
                  </p>
                  <Button variant="secondary" size="lg" className="group/btn">
                    Chat Now
                    <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </div>
                <div className="hidden lg:block">
                  <div className="relative">
                    <div className="absolute inset-0 bg-primary-foreground/20 rounded-full blur-3xl" />
                    <Brain className="h-32 w-32 text-primary-foreground/80 relative" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </Link>

        {/* Today's Health Roadmap */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <Card className="lg:col-span-2 shadow-card hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Today's Health Roadmap
              </CardTitle>
              <CardDescription>Your personalized daily health plan</CardDescription>
            </CardHeader>
            <CardContent>
              {/* AI Health Tip */}
              <div className="mb-6 p-5 bg-gradient-card-hover rounded-xl border border-primary/20">
                <div className="flex items-start gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary-light flex items-center justify-center flex-shrink-0">
                    <Stethoscope className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold mb-2 text-foreground">AI Health Insight</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">{aiSuggestion}</p>
                  </div>
                </div>
              </div>

              {/* Medications */}
              <div>
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Pill className="h-4 w-4 text-primary" />
                  Today's Medications
                </h3>
                {todaysMeds.length === 0 ? (
                  <div className="text-center py-8 bg-muted/30 rounded-xl border-2 border-dashed border-border">
                    <Pill className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
                    <p className="text-muted-foreground">No medications scheduled for today</p>
                    <Link to="/medicine-reminders">
                      <Button variant="outline" className="mt-4">
                        Add Medication
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {todaysMeds.map((med) => (
                      <div 
                        key={med.id} 
                        className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                          completedMeds.has(med.id) 
                            ? 'bg-success/5 border-success/20' 
                            : 'bg-card hover:bg-card-hover border-border'
                        }`}
                      >
                        <Checkbox
                          checked={completedMeds.has(med.id)}
                          onCheckedChange={() => toggleMedicine(med.id)}
                          className="h-5 w-5"
                        />
                        <div className="flex-1">
                          <p className={`font-medium ${completedMeds.has(med.id) ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                            {med.name}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {med.dose} • {med.times.join(', ')}
                          </p>
                        </div>
                        {completedMeds.has(med.id) && (
                          <CheckCircle2 className="h-5 w-5 text-success" />
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Health Score Card */}
          <Card className="shadow-card hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Health Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-6">
                <div className="relative inline-flex items-center justify-center">
                  <svg className="h-32 w-32 transform -rotate-90">
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      className="text-muted"
                    />
                    <circle
                      cx="64"
                      cy="64"
                      r="56"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 56}`}
                      strokeDashoffset={`${2 * Math.PI * 56 * (1 - 0.75)}`}
                      className="text-primary transition-all duration-1000"
                    />
                  </svg>
                  <span className="absolute text-3xl font-bold text-foreground">75%</span>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">Good health status</p>
              </div>
              
              <div className="space-y-3 mt-6">
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-muted-foreground">Medications</span>
                  <Badge variant="outline" className="bg-success/10 text-success border-success/20">On Track</Badge>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-muted-foreground">Activity</span>
                  <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20">Moderate</Badge>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-sm text-muted-foreground">Check-ups</span>
                  <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">Due Soon</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Services Grid */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-foreground">Healthcare Services</h2>
            <Badge variant="outline" className="text-xs">
              {features.length} services available
            </Badge>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.path} to={feature.path}>
                  <Card className="h-full hover:shadow-float transition-all duration-300 hover:-translate-y-1 cursor-pointer group border-border/50 hover:border-primary/30">
                    <CardContent className="p-6">
                      <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-4 shadow-button group-hover:shadow-lg transition-shadow`}>
                        <Icon className="h-7 w-7 text-white" />
                      </div>
                      <h3 className="font-semibold mb-2 text-foreground group-hover:text-primary transition-colors">
                        {feature.label}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {feature.description}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </Layout>
  );
}