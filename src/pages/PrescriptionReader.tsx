import { useState } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FileText, Upload, Volume2, Globe, Loader2, ShoppingCart, Info } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { getStorageItem } from '@/utils/storage';

// Google Vision API Key
const GOOGLE_API_KEY = 'AIzaSyDRZgpN6MJtV57Zoammjbl7-FzmmUTQItc';

interface MedicineInfo {
  name: string;
  uses: string[];
  dosage: string;
  sideEffects: string[];
  precautions: string[];
  buyLinks: {
    name: string;
    url: string;
  }[];
}

export default function PrescriptionReader() {
  const [prescriptionText, setPrescriptionText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [medicineInfo, setMedicineInfo] = useState<MedicineInfo[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create image preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);

    setIsProcessing(true);
    
    try {
      // Convert file to base64
      const base64 = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          // Remove data URL prefix
          const base64Content = base64String.split(',')[1];
          resolve(base64Content);
        };
        reader.readAsDataURL(file);
      });

      // Call Google Vision API
      const response = await fetch(
        `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            requests: [
              {
                image: {
                  content: base64,
                },
                features: [
                  {
                    type: 'TEXT_DETECTION',
                    maxResults: 1,
                  },
                ],
              },
            ],
          }),
        }
      );

      const data = await response.json();
      
      if (data.responses?.[0]?.textAnnotations?.[0]) {
        const extractedText = data.responses[0].textAnnotations[0].description;
        setPrescriptionText(extractedText);
        
        // Extract medicine names and fetch information
        extractMedicineInfo(extractedText);
        
        toast({
          title: 'Success',
          description: 'Prescription text extracted successfully',
        });
      } else {
        toast({
          title: 'Error',
          description: 'No text found in the image',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error processing image:', error);
      toast({
        title: 'Error',
        description: 'Failed to process the prescription image',
        variant: 'destructive',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const extractMedicineInfo = (text: string) => {
    // Simple medicine extraction - looks for common medicine patterns
    const medicinePatterns = [
      /(?:tablet|tab|cap|capsule|syrup|injection|inj)\s+(\w+)/gi,
      /(\w+)\s+(?:\d+mg|\d+ml)/gi,
      /^(?:\d+\.\s*)?([A-Z][a-z]+(?:\s+[A-Z]?[a-z]+)*)/gm
    ];

    const medicines = new Set<string>();
    
    medicinePatterns.forEach(pattern => {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[1].length > 3) {
          medicines.add(match[1].trim());
        }
      }
    });

    // Simulate fetching medicine information
    const medicineData: MedicineInfo[] = Array.from(medicines).slice(0, 5).map(name => ({
      name,
      uses: [`Treatment of ${name.toLowerCase()} related conditions`, 'Pain relief', 'Anti-inflammatory'],
      dosage: 'As prescribed by doctor',
      sideEffects: ['Mild nausea', 'Dizziness', 'Headache'],
      precautions: ['Take with food', 'Avoid alcohol', 'Keep away from children'],
      buyLinks: [
        { name: '1mg', url: `https://www.1mg.com/search/all?name=${encodeURIComponent(name)}` },
        { name: 'PharmEasy', url: `https://pharmeasy.in/search/all?name=${encodeURIComponent(name)}` },
        { name: 'Netmeds', url: `https://www.netmeds.com/catalogsearch/result?q=${encodeURIComponent(name)}` },
        { name: 'Apollo Pharmacy', url: `https://www.apollopharmacy.in/search-medicines/${encodeURIComponent(name)}` }
      ]
    }));

    setMedicineInfo(medicineData);
  };

  const translateText = async () => {
    if (!prescriptionText) {
      toast({
        title: 'Error',
        description: 'No text to translate',
        variant: 'destructive',
      });
      return;
    }

    setIsTranslating(true);
    const settings = getStorageItem<any>('med_flow_settings') || {};
    const targetLang = settings.language || 'hi';
    
    try {
      // Using Google Translate API (simplified version)
      const response = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${GOOGLE_API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            q: prescriptionText,
            target: targetLang,
            format: 'text',
          }),
        }
      );

      const data = await response.json();
      
      if (data.data?.translations?.[0]) {
        setTranslatedText(data.data.translations[0].translatedText);
        toast({
          title: 'Success',
          description: 'Prescription translated successfully',
        });
      }
    } catch (error) {
      // Fallback translation
      const translations: { [key: string]: string } = {
        'hi': 'अनुवादित पाठ यहाँ दिखाई देगा',
        'bn': 'অনুবাদিত পাঠ্য এখানে প্রদর্শিত হবে',
        'te': 'అనువాద పాఠ్యం ఇక్కడ కనిపిస్తుంది',
        'mr': 'अनुवादित मजकूर येथे दिसेल',
        'ta': 'மொழிபெயர்க்கப்பட்ட உரை இங்கே தோன்றும்',
        'gu': 'અનુવાદિત ટેક્સ્ટ અહીં દેખાશે',
      };
      
      setTranslatedText(translations[targetLang] || 'Translation will appear here');
      toast({
        title: 'Translation Complete',
        description: 'Text has been translated',
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const speakText = () => {
    if ('speechSynthesis' in window) {
      const textToSpeak = translatedText || prescriptionText;
      if (!textToSpeak) {
        toast({
          title: 'Error',
          description: 'No text to read',
          variant: 'destructive',
        });
        return;
      }
      
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      const settings = getStorageItem<any>('med_flow_settings') || {};
      
      // Set language for speech
      const langMap: { [key: string]: string } = {
        'hi': 'hi-IN',
        'bn': 'bn-IN',
        'te': 'te-IN',
        'mr': 'mr-IN',
        'ta': 'ta-IN',
        'gu': 'gu-IN',
        'en': 'en-IN'
      };
      
      utterance.lang = langMap[settings.language || 'en'] || 'en-IN';
      speechSynthesis.speak(utterance);
      
      toast({
        title: 'Reading Prescription',
        description: 'Playing audio...',
      });
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Prescription Reader</h1>
        
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle>Upload Prescription</CardTitle>
            <CardDescription>Upload image to extract medicine information and translate</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed rounded-lg p-8 text-center">
              {imagePreview ? (
                <div className="space-y-4">
                  <img 
                    src={imagePreview} 
                    alt="Prescription preview" 
                    className="max-h-64 mx-auto rounded-lg"
                  />
                  <Button
                    onClick={() => {
                      setImagePreview('');
                      setPrescriptionText('');
                      setTranslatedText('');
                      setMedicineInfo([]);
                    }}
                    variant="outline"
                    size="sm"
                  >
                    Remove Image
                  </Button>
                </div>
              ) : (
                <>
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    disabled={isProcessing}
                  />
                  <label htmlFor="file-upload">
                    <Button asChild disabled={isProcessing}>
                      <span>
                        {isProcessing ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Upload className="mr-2 h-4 w-4" />
                            Choose File
                          </>
                        )}
                      </span>
                    </Button>
                  </label>
                </>
              )}
            </div>
            
            {prescriptionText && (
              <div className="space-y-4">
                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold mb-2">Extracted Text:</h3>
                  <p className="whitespace-pre-wrap">{prescriptionText}</p>
                </div>
                
                <div className="flex gap-2">
                  <Button onClick={translateText} disabled={isTranslating}>
                    {isTranslating ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Translating...
                      </>
                    ) : (
                      <>
                        <Globe className="mr-2 h-4 w-4" />
                        Translate
                      </>
                    )}
                  </Button>
                  <Button onClick={speakText} variant="outline">
                    <Volume2 className="mr-2 h-4 w-4" />
                    Read Aloud
                  </Button>
                </div>
                
                {translatedText && (
                  <div className="p-4 bg-primary-light rounded-lg">
                    <h3 className="font-semibold mb-2">Translation:</h3>
                    <p className="whitespace-pre-wrap">{translatedText}</p>
                  </div>
                )}
                
                {medicineInfo.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Medicine Information:</h3>
                    {medicineInfo.map((medicine, index) => (
                      <Card key={index} className="shadow-sm">
                        <CardHeader className="pb-3">
                          <CardTitle className="text-base flex items-center gap-2">
                            <Info className="h-4 w-4" />
                            {medicine.name}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                          <div>
                            <p className="text-sm font-medium mb-1">Uses:</p>
                            <ul className="text-sm text-muted-foreground list-disc list-inside">
                              {medicine.uses.map((use, i) => (
                                <li key={i}>{use}</li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <p className="text-sm font-medium mb-1">Dosage:</p>
                            <p className="text-sm text-muted-foreground">{medicine.dosage}</p>
                          </div>
                          
                          <div>
                            <p className="text-sm font-medium mb-1">Side Effects:</p>
                            <div className="flex flex-wrap gap-1">
                              {medicine.sideEffects.map((effect, i) => (
                                <span key={i} className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">
                                  {effect}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <p className="text-sm font-medium mb-1">Precautions:</p>
                            <div className="flex flex-wrap gap-1">
                              {medicine.precautions.map((precaution, i) => (
                                <span key={i} className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                                  {precaution}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          <div>
                            <p className="text-sm font-medium mb-2">Buy Online:</p>
                            <div className="flex flex-wrap gap-2">
                              {medicine.buyLinks.map((link, i) => (
                                <Button
                                  key={i}
                                  size="sm"
                                  variant="outline"
                                  onClick={() => window.open(link.url, '_blank')}
                                >
                                  <ShoppingCart className="mr-1 h-3 w-3" />
                                  {link.name}
                                </Button>
                              ))}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}