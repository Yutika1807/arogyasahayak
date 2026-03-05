import { useState } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, FileText, Heart, Info, ExternalLink, Play, Search, Check } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const governmentSchemes = [
  {
    id: 'pmjay',
    name: 'Pradhan Mantri Jan Arogya Yojana (PM-JAY)',
    description: 'Health insurance coverage of ₹5 lakh per family per year for secondary and tertiary care hospitalization',
    eligibility: [
      'Families listed in SECC 2011 database',
      'Occupational categories of urban workers',
      'Annual income less than ₹2.5 lakh'
    ],
    benefits: [
      'Free treatment up to ₹5 lakh per family per year',
      'Covers pre and post-hospitalization expenses',
      '1,949 procedures covering all costs related to treatment',
      'No restriction on family size, age or gender'
    ],
    howToApply: 'Visit nearest Common Service Centre (CSC) or empaneled hospital with Aadhaar card and ration card',
    videoId: 'HvLWmDhYDPw',
    website: 'https://pmjay.gov.in',
    type: 'health'
  },
  {
    id: 'pmsby',
    name: 'Pradhan Mantri Suraksha Bima Yojana (PMSBY)',
    description: 'Accident insurance scheme offering coverage of ₹2 lakh for accidental death and disability',
    eligibility: [
      'Age between 18-70 years',
      'Have a bank account',
      'Aadhaar linked with bank account'
    ],
    benefits: [
      '₹2 lakh for accidental death and total disability',
      '₹1 lakh for partial permanent disability',
      'Premium only ₹20 per year',
      'Auto-debit facility from bank account'
    ],
    howToApply: 'Visit your bank branch or apply through net banking',
    videoId: 'Xqwvuon-Mpk',
    website: 'https://jansuraksha.gov.in',
    type: 'insurance'
  },
  {
    id: 'pmjjby',
    name: 'Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)',
    description: 'Life insurance scheme with death coverage of ₹2 lakh at premium of ₹436 per year',
    eligibility: [
      'Age between 18-50 years',
      'Have a bank account',
      'Aadhaar linked with bank account'
    ],
    benefits: [
      '₹2 lakh death benefit for any reason',
      'Premium only ₹436 per year',
      'Auto-renewal facility',
      'Nominee facility available'
    ],
    howToApply: 'Visit bank branch or enroll through net banking',
    videoId: 'qOH0z7aJYvI',
    website: 'https://jansuraksha.gov.in',
    type: 'insurance'
  },
  {
    id: 'abpmjay',
    name: 'Ayushman Bharat Digital Mission',
    description: 'Creating digital health IDs for citizens to store health records digitally',
    eligibility: [
      'All Indian citizens',
      'Valid Aadhaar or driving license'
    ],
    benefits: [
      'Unique Health ID for digital health records',
      'Easy access to medical history',
      'Paperless and cashless treatment',
      'Telemedicine facilities'
    ],
    howToApply: 'Register online at healthid.ndhm.gov.in or through Aarogya Setu app',
    videoId: 'IstjMvLUmxA',
    website: 'https://abdm.gov.in',
    type: 'digital'
  },
  {
    id: 'jssk',
    name: 'Janani Shishu Suraksha Karyakram (JSSK)',
    description: 'Free maternity services for pregnant women and sick newborns',
    eligibility: [
      'All pregnant women delivering in public health institutions',
      'Sick newborns up to 30 days after birth'
    ],
    benefits: [
      'Free delivery including C-section',
      'Free drugs and consumables',
      'Free diagnostics and blood',
      'Free transport from home to hospital',
      'Free diet during stay'
    ],
    howToApply: 'Visit nearest government hospital or PHC',
    videoId: 'F9ZXJ_pKmHg',
    website: 'https://nhm.gov.in',
    type: 'maternal'
  },
  {
    id: 'nvbdcp',
    name: 'National Vector Borne Disease Control Programme',
    description: 'Prevention and control of vector borne diseases like Malaria, Dengue, Chikungunya',
    eligibility: [
      'All citizens in affected areas',
      'No income criteria'
    ],
    benefits: [
      'Free diagnosis and treatment',
      'Distribution of mosquito nets',
      'Fogging and larvicidal activities',
      'Health education and awareness'
    ],
    howToApply: 'Contact nearest PHC or district health office',
    videoId: 'ZK9DbZLmR94',
    website: 'https://nvbdcp.gov.in',
    type: 'disease'
  }
];

export default function InsuranceSchemes() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [expandedScheme, setExpandedScheme] = useState<string | null>(null);

  const filteredSchemes = governmentSchemes.filter(scheme => {
    const matchesSearch = scheme.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         scheme.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || scheme.type === selectedType;
    return matchesSearch && matchesType;
  });

  const schemeTypes = [
    { value: 'all', label: 'All Schemes' },
    { value: 'health', label: 'Health Insurance' },
    { value: 'insurance', label: 'Life Insurance' },
    { value: 'digital', label: 'Digital Health' },
    { value: 'maternal', label: 'Maternal Care' },
    { value: 'disease', label: 'Disease Control' }
  ];

  const getTypeColor = (type: string) => {
    switch(type) {
      case 'health': return 'bg-green-100 text-green-800';
      case 'insurance': return 'bg-blue-100 text-blue-800';
      case 'digital': return 'bg-purple-100 text-purple-800';
      case 'maternal': return 'bg-pink-100 text-pink-800';
      case 'disease': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleLearnMore = (scheme: typeof governmentSchemes[0]) => {
    setExpandedScheme(expandedScheme === scheme.id ? null : scheme.id);
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 bg-gradient-primary bg-clip-text text-transparent">
            Government Health Schemes
          </h1>
          <p className="text-muted-foreground">
            Explore government healthcare schemes and insurance programs available for Indian citizens
          </p>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6 shadow-card">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search schemes by name or description..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex gap-2 flex-wrap">
                {schemeTypes.map(type => (
                  <Button
                    key={type.value}
                    variant={selectedType === type.value ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedType(type.value)}
                    className={selectedType === type.value ? 'bg-gradient-primary' : ''}
                  >
                    {type.label}
                  </Button>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schemes Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredSchemes.map((scheme) => (
            <Card key={scheme.id} className="shadow-card hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <Badge className={getTypeColor(scheme.type)}>
                    {schemeTypes.find(t => t.value === scheme.type)?.label}
                  </Badge>
                  <a
                    href={scheme.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:text-primary/80"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
                <CardTitle className="text-xl">{scheme.name}</CardTitle>
                <CardDescription>{scheme.description}</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Basic Info */}
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <Shield className="h-4 w-4 text-primary" />
                      Key Benefits
                    </h4>
                    <ul className="space-y-1">
                      {scheme.benefits.slice(0, 2).map((benefit, idx) => (
                        <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                          <Check className="h-3 w-3 text-success mt-0.5 flex-shrink-0" />
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Expanded Content */}
                  {expandedScheme === scheme.id && (
                    <div className="space-y-4 pt-4 border-t animate-in slide-in-from-top-2">
                      {/* Remaining Benefits */}
                      {scheme.benefits.length > 2 && (
                        <div>
                          <ul className="space-y-1">
                            {scheme.benefits.slice(2).map((benefit, idx) => (
                              <li key={idx} className="text-sm text-muted-foreground flex items-start gap-2">
                                <Check className="h-3 w-3 text-success mt-0.5 flex-shrink-0" />
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Eligibility */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <FileText className="h-4 w-4 text-primary" />
                          Eligibility Criteria
                        </h4>
                        <ul className="space-y-1">
                          {scheme.eligibility.map((criteria, idx) => (
                            <li key={idx} className="text-sm text-muted-foreground">
                              • {criteria}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* How to Apply */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Info className="h-4 w-4 text-primary" />
                          How to Apply
                        </h4>
                        <p className="text-sm text-muted-foreground">{scheme.howToApply}</p>
                      </div>

                      {/* YouTube Video */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Play className="h-4 w-4 text-primary" />
                          Learn More (Video)
                        </h4>
                        <div className="aspect-video rounded-lg overflow-hidden bg-muted">
                          <iframe
                            width="100%"
                            height="100%"
                            src={`https://www.youtube.com/embed/${scheme.videoId}`}
                            title={`${scheme.name} Information Video`}
                            frameBorder="0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            className="w-full h-full"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleLearnMore(scheme)}
                      className="flex-1"
                    >
                      {expandedScheme === scheme.id ? 'Show Less' : 'Learn More'}
                    </Button>
                    <Button
                      size="sm"
                      className="flex-1 bg-gradient-primary hover:opacity-90"
                      onClick={() => {
                        toast({
                          title: 'Checking Eligibility',
                          description: `Analyzing your profile for ${scheme.name} eligibility...`,
                        });
                      }}
                    >
                      Check Eligibility
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Help Section */}
        <Card className="mt-8 shadow-card bg-gradient-healthcare">
          <CardContent className="p-8 text-center">
            <Heart className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-2xl font-bold mb-2">Need Help with Applications?</h3>
            <p className="text-muted-foreground mb-6">
              Our AI Health Assistant can guide you through the application process and check your eligibility for various schemes
            </p>
            <Button
              size="lg"
              className="bg-gradient-primary hover:opacity-90"
              onClick={() => window.location.href = '/chatbot'}
            >
              Talk to AI Assistant
            </Button>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}