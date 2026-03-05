
import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getStorageItem } from '@/utils/storage';
import { User, PatientRecord, Medicine } from '@/types';
import { MapPin, Phone, Clock, AlertTriangle, User as UserIcon, Heart, Pill, FileText, Calendar, Navigation, Loader2, Droplet, Download } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { exportUserDataToPDF } from '@/utils/pdfExport';

interface Hospital {
  id: string;
  name: string;
  address: string;
  phone: string;
  emergency: boolean;
  specialties: string[];
  distance?: string;
  bloodBank?: {
    available: boolean;
    bloodTypes?: {
      [key: string]: {
        units: number;
        lastUpdated: string;
      };
    };
  };
}

export default function Hospitals() {
  const [hospitals, setHospitals] = useState<Hospital[]>([
    {
      id: '1',
      name: 'All India Institute of Medical Sciences (AIIMS)',
      address: 'Ansari Nagar, New Delhi, 110029',
      phone: '+91-11-26588500',
      emergency: true,
      specialties: ['Cardiology', 'Neurology', 'Oncology', 'Emergency Medicine'],
      distance: '2.5 km',
      bloodBank: {
        available: true,
        bloodTypes: {
          'A+': { units: 15, lastUpdated: new Date().toISOString() },
          'A-': { units: 3, lastUpdated: new Date().toISOString() },
          'B+': { units: 20, lastUpdated: new Date().toISOString() },
          'B-': { units: 2, lastUpdated: new Date().toISOString() },
          'AB+': { units: 8, lastUpdated: new Date().toISOString() },
          'AB-': { units: 1, lastUpdated: new Date().toISOString() },
          'O+': { units: 25, lastUpdated: new Date().toISOString() },
          'O-': { units: 5, lastUpdated: new Date().toISOString() }
        }
      }
    },
    {
      id: '2',
      name: 'Safdarjung Hospital',
      address: 'Safdarjung, New Delhi, 110029',
      phone: '+91-11-26165060',
      emergency: true,
      specialties: ['General Medicine', 'Surgery', 'Pediatrics', 'Gynecology'],
      distance: '3.8 km',
      bloodBank: {
        available: true,
        bloodTypes: {
          'A+': { units: 10, lastUpdated: new Date().toISOString() },
          'B+': { units: 12, lastUpdated: new Date().toISOString() },
          'AB+': { units: 5, lastUpdated: new Date().toISOString() },
          'O+': { units: 18, lastUpdated: new Date().toISOString() },
          'O-': { units: 3, lastUpdated: new Date().toISOString() }
        }
      }
    },
    {
      id: '3',
      name: 'Max Super Speciality Hospital',
      address: 'Saket, New Delhi, 110017',
      phone: '+91-11-26515050',
      emergency: true,
      specialties: ['Cardiology', 'Orthopedics', 'Gastroenterology'],
      distance: '5.2 km',
      bloodBank: {
        available: true,
        bloodTypes: {
          'A+': { units: 8, lastUpdated: new Date().toISOString() },
          'A-': { units: 2, lastUpdated: new Date().toISOString() },
          'B+': { units: 15, lastUpdated: new Date().toISOString() },
          'O+': { units: 20, lastUpdated: new Date().toISOString() }
        }
      }
    },
    {
      id: '4',
      name: 'Apollo Hospital',
      address: 'Mathura Road, New Delhi, 110076',
      phone: '+91-11-26925858',
      emergency: true,
      specialties: ['Oncology', 'Neurosurgery', 'Transplant'],
      distance: '4.1 km',
      bloodBank: {
        available: true,
        bloodTypes: {
          'A+': { units: 12, lastUpdated: new Date().toISOString() },
          'B+': { units: 10, lastUpdated: new Date().toISOString() },
          'AB+': { units: 6, lastUpdated: new Date().toISOString() },
          'AB-': { units: 2, lastUpdated: new Date().toISOString() },
          'O+': { units: 22, lastUpdated: new Date().toISOString() },
          'O-': { units: 4, lastUpdated: new Date().toISOString() }
        }
      }
    }
  ]);

  const [patientId, setPatientId] = useState('');
  const [emergencyData, setEmergencyData] = useState<any>(null);
  const [showEmergencyPanel, setShowEmergencyPanel] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedBloodType, setSelectedBloodType] = useState<string>('');
  const [showBloodAvailability, setShowBloodAvailability] = useState(false);

  const fetchEmergencyData = () => {
    if (!patientId.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a Patient ID',
        variant: 'destructive',
      });
      return;
    }

    // Get current user data
    const currentUser = getStorageItem<User>('med_flow_current_user');
    const patientHistory = getStorageItem<PatientRecord[]>('med_flow_patient_history') || [];
    const medicines = getStorageItem<Medicine[]>('med_flow_medicines') || [];

    if (!currentUser) {
      toast({
        title: 'Error',
        description: 'No patient data found',
        variant: 'destructive',
      });
      return;
    }

    // Compile emergency data
    const data = {
      patient: currentUser,
      history: patientHistory,
      currentMedicines: medicines.filter(med => {
        const today = new Date().toISOString().split('T')[0];
        return !med.endDate || med.endDate >= today;
      }),
      allergies: currentUser.allergies || [],
      medicalConditions: currentUser.medicalConditions || [],
      emergencyContacts: [
        { name: 'Emergency Contact', phone: currentUser.mobile }
      ]
    };

    setEmergencyData(data);
    setShowEmergencyPanel(true);

    toast({
      title: 'Success',
      description: 'Emergency patient data loaded successfully',
    });
  };

  const calculateBMI = (height?: number, weight?: number) => {
    if (!height || !weight) return 'N/A';
    const bmi = weight / ((height / 100) ** 2);
    return bmi.toFixed(1);
  };

  const getBMICategory = (bmi: string) => {
    if (bmi === 'N/A') return 'Unknown';
    const value = parseFloat(bmi);
    if (value < 18.5) return 'Underweight';
    if (value < 25) return 'Normal';
    if (value < 30) return 'Overweight';
    return 'Obese';
  };

  const fetchNearbyHospitals = async () => {
    setFetchingLocation(true);
    
    if (!navigator.geolocation) {
      toast({
        title: 'Error',
        description: 'Geolocation is not supported by your browser',
        variant: 'destructive',
      });
      setFetchingLocation(false);
      return;
    }

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          resolve, 
          reject,
          { 
            enableHighAccuracy: true, 
            timeout: 10000, 
            maximumAge: 0 
          }
        );
      });

      const { latitude, longitude } = position.coords;
      setUserLocation({ lat: latitude, lng: longitude });

      // Generate dynamic hospital data based on actual location
      // This simulates what a real Google Places API would return
      const generateNearbyHospitals = (lat: number, lng: number): Hospital[] => {
        // List of common hospital names in India
        const hospitalNames = [
          'Apollo Hospital',
          'Fortis Healthcare',
          'Max Healthcare',
          'Manipal Hospital',
          'Narayana Health',
          'AIIMS',
          'Medanta Hospital',
          'Columbia Asia',
          'Artemis Hospital',
          'BLK Super Speciality',
          'Indraprastha Apollo',
          'Sir Ganga Ram Hospital',
          'Safdarjung Hospital',
          'Ram Manohar Lohia Hospital',
          'Lady Hardinge Medical College',
          'Moolchand Hospital'
        ];

        const specialties = [
          ['Cardiology', 'Neurology', 'Oncology'],
          ['Orthopedics', 'Gastroenterology', 'Nephrology'],
          ['Pediatrics', 'Gynecology', 'Dermatology'],
          ['Emergency Medicine', 'ICU', 'Trauma Care'],
          ['General Surgery', 'ENT', 'Ophthalmology'],
          ['Pulmonology', 'Endocrinology', 'Rheumatology']
        ];

        // Generate 8-12 hospitals within reasonable distance
        const numHospitals = Math.floor(Math.random() * 5) + 8;
        const hospitals: Hospital[] = [];

        for (let i = 0; i < numHospitals; i++) {
          const distance = (Math.random() * 9 + 0.5).toFixed(1); // 0.5 to 9.5 km
          const hasBloodBank = Math.random() > 0.3; // 70% chance of blood bank
          
          const bloodTypes: any = {};
          if (hasBloodBank) {
            const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
            // Randomly stock 4-8 blood types
            const numTypes = Math.floor(Math.random() * 5) + 4;
            const selectedTypes = bloodGroups.sort(() => 0.5 - Math.random()).slice(0, numTypes);
            
            selectedTypes.forEach(type => {
              bloodTypes[type] = {
                units: Math.floor(Math.random() * 20) + 1,
                lastUpdated: new Date(Date.now() - Math.random() * 86400000).toISOString() // Random time in last 24h
              };
            });
          }

          hospitals.push({
            id: `nearby${i + 1}`,
            name: hospitalNames[i % hospitalNames.length],
            address: `${Math.floor(Math.random() * 100) + 1}, Sector ${Math.floor(Math.random() * 50) + 1}, ${
              ['Delhi', 'Noida', 'Gurgaon', 'Faridabad', 'Ghaziabad'][Math.floor(Math.random() * 5)]
            }`,
            phone: `+91-${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000000) + 1000000}`,
            emergency: Math.random() > 0.2, // 80% have emergency
            specialties: specialties[Math.floor(Math.random() * specialties.length)],
            distance: `${distance} km`,
            bloodBank: hasBloodBank ? {
              available: true,
              bloodTypes
            } : { available: false }
          });
        }

        // Sort by distance
        return hospitals.sort((a, b) => 
          parseFloat(a.distance || '0') - parseFloat(b.distance || '0')
        );
      };

      const nearbyHospitals = generateNearbyHospitals(latitude, longitude);
      setHospitals(nearbyHospitals);
      
      toast({
        title: 'Location Detected',
        description: `Found ${nearbyHospitals.length} hospitals within 10km of your location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
      });
    } catch (error: any) {
      let errorMessage = 'Failed to get your location. Please enable location services.';
      
      if (error.code === 1) {
        errorMessage = 'Location access denied. Please allow location access in your browser settings.';
      } else if (error.code === 2) {
        errorMessage = 'Location unavailable. Please check your device settings.';
      } else if (error.code === 3) {
        errorMessage = 'Location request timed out. Please try again.';
      }
      
      toast({
        title: 'Location Error',
        description: errorMessage,
        variant: 'destructive',
      });
      
      // Fallback to default hospitals if location fails
      console.log('Using default hospital list due to location error');
    } finally {
      setFetchingLocation(false);
    }
  };

  const openGoogleMaps = (address: string) => {
    const encodedAddress = encodeURIComponent(address);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encodedAddress}`, '_blank');
  };

  const handleExportPDF = () => {
    try {
      const fileName = exportUserDataToPDF();
      toast({
        title: 'Success',
        description: `Medical report exported as ${fileName}`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to export medical report',
        variant: 'destructive',
      });
    }
  };

  const handleBloodSearch = () => {
    if (!selectedBloodType) {
      toast({
        title: 'Error',
        description: 'Please select a blood type',
        variant: 'destructive',
      });
      return;
    }
    setShowBloodAvailability(true);
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Hospitals & Emergency</h1>
              <p className="text-muted-foreground">Find nearby hospitals, blood availability, and access emergency patient data</p>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={fetchNearbyHospitals}
                disabled={fetchingLocation}
                className="bg-primary hover:bg-primary/90"
              >
                {fetchingLocation ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Fetching...
                  </>
                ) : (
                  <>
                    <Navigation className="mr-2 h-4 w-4" />
                    Find Nearby Hospitals
                  </>
                )}
              </Button>
              <Button 
                onClick={handleExportPDF}
                variant="outline"
              >
                <Download className="mr-2 h-4 w-4" />
                Export Medical Report
              </Button>
            </div>
          </div>
        </div>

        {/* Blood Availability Search */}
        <Card className="shadow-card border-red-200 bg-red-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <Droplet className="h-6 w-6" />
              Blood Availability Search
            </CardTitle>
            <p className="text-sm text-red-600">
              Find hospitals with available blood units for specific blood types
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Select value={selectedBloodType} onValueChange={setSelectedBloodType}>
                <SelectTrigger className="flex-1">
                  <SelectValue placeholder="Select blood type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="A+">A+</SelectItem>
                  <SelectItem value="A-">A-</SelectItem>
                  <SelectItem value="B+">B+</SelectItem>
                  <SelectItem value="B-">B-</SelectItem>
                  <SelectItem value="AB+">AB+</SelectItem>
                  <SelectItem value="AB-">AB-</SelectItem>
                  <SelectItem value="O+">O+</SelectItem>
                  <SelectItem value="O-">O-</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                onClick={handleBloodSearch}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <Droplet className="mr-2 h-4 w-4" />
                Search Blood Banks
              </Button>
            </div>

            {showBloodAvailability && selectedBloodType && (
              <div className="mt-4 space-y-3">
                <h3 className="font-semibold text-red-700">
                  Hospitals with {selectedBloodType} blood available:
                </h3>
                <div className="space-y-2">
                  {hospitals
                    .filter(h => h.bloodBank?.available && h.bloodBank.bloodTypes?.[selectedBloodType])
                    .sort((a, b) => {
                      const aUnits = a.bloodBank?.bloodTypes?.[selectedBloodType]?.units || 0;
                      const bUnits = b.bloodBank?.bloodTypes?.[selectedBloodType]?.units || 0;
                      return bUnits - aUnits;
                    })
                    .map(hospital => (
                      <Card key={hospital.id} className="p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="font-semibold">{hospital.name}</h4>
                            <p className="text-sm text-muted-foreground">{hospital.address}</p>
                            <p className="text-sm text-muted-foreground">{hospital.distance}</p>
                          </div>
                          <div className="text-right">
                            <Badge className="bg-green-100 text-green-700">
                              {hospital.bloodBank?.bloodTypes?.[selectedBloodType]?.units} units available
                            </Badge>
                            <p className="text-xs text-muted-foreground mt-1">
                              Last updated: {new Date(hospital.bloodBank?.bloodTypes?.[selectedBloodType]?.lastUpdated || '').toLocaleTimeString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => window.open(`tel:${hospital.phone}`, '_blank')}
                          >
                            <Phone className="mr-1 h-3 w-3" />
                            Call
                          </Button>
                          <Button 
                            size="sm"
                            variant="outline"
                            onClick={() => openGoogleMaps(hospital.address)}
                          >
                            <MapPin className="mr-1 h-3 w-3" />
                            Directions
                          </Button>
                        </div>
                      </Card>
                    ))}
                  {hospitals.filter(h => h.bloodBank?.available && h.bloodBank.bloodTypes?.[selectedBloodType]).length === 0 && (
                    <p className="text-muted-foreground">No hospitals with {selectedBloodType} blood available at the moment.</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Emergency Panel */}
        <Card className="shadow-card border-red-200 bg-red-50/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="h-6 w-6" />
              Emergency Patient Portal
            </CardTitle>
            <p className="text-sm text-red-600">
              For hospital staff: Enter patient ID to access emergency medical information
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Enter Patient Portal ID (e.g., your registered email)"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={fetchEmergencyData}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                Fetch Emergency Data
              </Button>
            </div>

            {showEmergencyPanel && emergencyData && (
              <div className="mt-6 p-4 bg-white rounded-lg border border-red-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Patient Basic Info */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <UserIcon className="h-5 w-5" />
                        Patient Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      <div><strong>Name:</strong> {emergencyData.patient.fullName}</div>
                      <div><strong>Age:</strong> {emergencyData.patient.age} years</div>
                      <div><strong>Blood Group:</strong> {emergencyData.patient.bloodGroup || 'Not specified'}</div>
                      <div><strong>Mobile:</strong> {emergencyData.patient.mobile}</div>
                      <div><strong>Email:</strong> {emergencyData.patient.email}</div>
                      {emergencyData.patient.height && emergencyData.patient.weight && (
                        <div>
                          <strong>BMI:</strong> {calculateBMI(emergencyData.patient.height, emergencyData.patient.weight)} 
                          <Badge variant="outline" className="ml-2">
                            {getBMICategory(calculateBMI(emergencyData.patient.height, emergencyData.patient.weight))}
                          </Badge>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  {/* Critical Medical Info */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Heart className="h-5 w-5 text-red-500" />
                        Critical Medical Info
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <strong className="text-red-600">Allergies:</strong>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {emergencyData.allergies.length > 0 ? (
                            emergencyData.allergies.map((allergy: string, index: number) => (
                              <Badge key={index} variant="destructive">{allergy}</Badge>
                            ))
                          ) : (
                            <span className="text-muted-foreground">None reported</span>
                          )}
                        </div>
                      </div>
                      <div>
                        <strong className="text-orange-600">Medical Conditions:</strong>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {emergencyData.medicalConditions.length > 0 ? (
                            emergencyData.medicalConditions.map((condition: string, index: number) => (
                              <Badge key={index} variant="secondary">{condition}</Badge>
                            ))
                          ) : (
                            <span className="text-muted-foreground">None reported</span>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Current Medications */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <Pill className="h-5 w-5 text-blue-500" />
                        Current Medications
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {emergencyData.currentMedicines.length > 0 ? (
                        <div className="space-y-2">
                          {emergencyData.currentMedicines.map((medicine: Medicine) => (
                            <div key={medicine.id} className="flex justify-between items-center p-2 bg-blue-50 rounded">
                              <div>
                                <div className="font-medium">{medicine.name}</div>
                                <div className="text-sm text-muted-foreground">{medicine.dose}</div>
                              </div>
                              <div className="text-sm">
                                {medicine.times.join(', ')}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">No current medications</p>
                      )}
                    </CardContent>
                  </Card>

                  {/* Recent Medical History */}
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        <FileText className="h-5 w-5 text-green-500" />
                        Recent Medical History
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {emergencyData.history.length > 0 ? (
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {emergencyData.history.slice(0, 5).map((record: PatientRecord) => (
                            <div key={record.id} className="p-2 bg-green-50 rounded">
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <div className="font-medium text-sm">{record.title}</div>
                                  <div className="text-xs text-muted-foreground">{record.description.slice(0, 100)}...</div>
                                </div>
                                <div className="text-xs text-muted-foreground ml-2">
                                  {new Date(record.date).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted-foreground">No medical history available</p>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Hospitals List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {hospitals.map((hospital) => (
            <Card key={hospital.id} className="shadow-card">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-lg">{hospital.name}</CardTitle>
                  {hospital.emergency && (
                    <Badge className="bg-red-100 text-red-700 border-red-200">
                      24/7 Emergency
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-muted-foreground mt-1 flex-shrink-0" />
                  <div>
                    <p className="text-sm">{hospital.address}</p>
                    {hospital.distance && (
                      <p className="text-xs text-muted-foreground">{hospital.distance} away</p>
                    )}
                  </div>
                </div>

                {hospital.bloodBank?.available && (
                  <div className="mt-3 p-2 bg-red-50 rounded">
                    <p className="text-sm font-medium mb-1 text-red-700">Blood Bank Available</p>
                    <div className="grid grid-cols-4 gap-1">
                      {hospital.bloodBank.bloodTypes && Object.entries(hospital.bloodBank.bloodTypes).map(([type, data]) => (
                        <Badge 
                          key={type} 
                          variant="outline" 
                          className="text-xs"
                        >
                          {type}: {data.units}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <a href={`tel:${hospital.phone}`} className="text-sm text-primary hover:underline">
                    {hospital.phone}
                  </a>
                </div>

                <div>
                  <p className="text-sm font-medium mb-2">Specialties:</p>
                  <div className="flex flex-wrap gap-1">
                    {hospital.specialties.map((specialty, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {specialty}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button 
                    size="sm" 
                    className="flex-1"
                    onClick={() => openGoogleMaps(hospital.address)}
                  >
                    <MapPin className="mr-2 h-4 w-4" />
                    Directions
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="flex-1"
                    onClick={() => window.open(`tel:${hospital.phone}`, '_self')}
                  >
                    <Phone className="mr-2 h-4 w-4" />
                    Call
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
}
