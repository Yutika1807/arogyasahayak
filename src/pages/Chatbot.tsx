
import { useState, useEffect, useRef } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getStorageItem, setStorageItem } from '@/utils/storage';
import { PatientRecord } from '@/types';
import { Send, Mic, MicOff, Bot, User, Volume2, VolumeX } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export default function Chatbot() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [language, setLanguage] = useState('en');
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const [sttEnabled, setSttEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  // Initialize Gemini API
  const API_KEY = 'AIzaSyDRZgpN6MJtV57Zoammjbl7-FzmmUTQItc';
  const genAI = new GoogleGenerativeAI(API_KEY);

  useEffect(() => {
    // Load chat history
    const history = getStorageItem<ChatMessage[]>('med_flow_chat_history') || [];
    setMessages(history);
    
    // Load settings
    const settings = getStorageItem<any>('med_flow_settings') || {};
    setLanguage(settings.language || 'en');
    setTtsEnabled(settings.tts || false);
    setSttEnabled(settings.stt || false);
  }, []);

  useEffect(() => {
    // Scroll to bottom when new messages are added
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input,
      timestamp: new Date().toISOString(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Configure the model
      const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        generationConfig: {
          temperature: 0.7,
          topK: 1,
          topP: 1,
          maxOutputTokens: 1024,
        },
      });

      const languageMap: { [key: string]: string } = {
        'en': 'English',
        'hi': 'Hindi',
        'bn': 'Bengali',
        'te': 'Telugu', 
        'mr': 'Marathi',
        'ta': 'Tamil',
        'gu': 'Gujarati',
        'ur': 'Urdu',
        'kn': 'Kannada',
        'ml': 'Malayalam',
        'or': 'Odia',
        'pa': 'Punjabi',
        'as': 'Assamese'
      };

      const prompt = `You are Arogya Sahayak, a helpful medical assistant. Please provide health advice in ${languageMap[language] || 'English'}.
      
      IMPORTANT GUIDELINES:
      1. When users describe symptoms, suggest appropriate over-the-counter medicines available in India
      2. Always mention generic names and common brand names (e.g., Paracetamol - brands: Crocin, Dolo)
      3. Provide proper dosage for adults (e.g., Paracetamol 500mg, 1-2 tablets every 4-6 hours, max 4g/day)
      4. List important side effects and contraindications
      5. ALWAYS emphasize these are for temporary relief only - consult a doctor for persistent symptoms
      6. Suggest when to seek immediate medical attention
      
      Common OTC medicines to consider:
      - Pain/Fever: Paracetamol (Crocin, Dolo), Ibuprofen (Brufen)
      - Cold/Cough: Cetirizine (Cetzine), Chlorpheniramine
      - Acidity: Omeprazole (Omez), Ranitidine (Zinetac)
      - Diarrhea: ORS packets, Loperamide (Imodium)
      - Nausea: Domperidone (Domstal)
      
      User message: ${input}
      
      Important: 
      - Provide general health information only
      - Always recommend consulting a healthcare professional for serious concerns
      - If symptoms are mentioned, acknowledge them appropriately
      - Be empathetic and supportive
      - If asked about government health schemes, provide information about schemes like PM-JAY, PMSBY, PMJJBY, Ayushman Bharat, etc.
      - Help users understand their eligibility for various government health schemes`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: text,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...updatedMessages, assistantMessage];
      setMessages(finalMessages);
      setStorageItem('med_flow_chat_history', finalMessages);

      // Check if symptoms were mentioned and save to patient history
      if (checkForSymptoms(input)) {
        saveToPatientHistory(input, text);
      }

      // Enhanced Text to Speech with improved language support
      if (ttsEnabled && 'speechSynthesis' in window) {
        // Stop any ongoing speech
        speechSynthesis.cancel();
        
        const speakText = () => {
          const utterance = new SpeechSynthesisUtterance(text);
          
          // Comprehensive language mapping for better TTS support
          const ttsLanguageMap: { [key: string]: string[] } = {
            'en': ['en-IN', 'en-US', 'en-GB', 'en-AU', 'en'],
            'hi': ['hi-IN', 'hi', 'hin-IN', 'hin'],
            'bn': ['bn-IN', 'bn-BD', 'bn', 'ben-IN', 'ben'],
            'te': ['te-IN', 'te', 'tel-IN', 'tel'],
            'mr': ['mr-IN', 'mr', 'mar-IN', 'mar'],
            'ta': ['ta-IN', 'ta-LK', 'ta', 'tam-IN', 'tam'],
            'gu': ['gu-IN', 'gu', 'guj-IN', 'guj'],
            'ur': ['ur-IN', 'ur-PK', 'ur', 'urd-IN', 'urd'],
            'kn': ['kn-IN', 'kn', 'kan-IN', 'kan'],
            'ml': ['ml-IN', 'ml', 'mal-IN', 'mal'],
            'or': ['or-IN', 'or', 'ori-IN', 'ori', 'ory-IN'],
            'pa': ['pa-IN', 'pa-Guru-IN', 'pa', 'pan-IN', 'pan'],
            'as': ['as-IN', 'as', 'asm-IN', 'asm']
          };

          const languageCodes = ttsLanguageMap[language] || ttsLanguageMap['en'];
          
          // Optimized voice settings for better clarity
          utterance.rate = 0.85; // Slightly slower for better understanding
          utterance.pitch = 1.0;
          utterance.volume = 1.0;

          // Get available voices and filter for best match
          const voices = speechSynthesis.getVoices();
          console.log('Available voices:', voices.map(v => `${v.name} (${v.lang})`));
          
          // Multi-tier voice selection strategy
          let selectedVoice = null;
          
          // Tier 1: Exact language match
          for (const langCode of languageCodes) {
            selectedVoice = voices.find(voice => {
              const voiceLang = voice.lang.toLowerCase();
              const targetLang = langCode.toLowerCase();
              return voiceLang === targetLang || 
                     voiceLang.startsWith(targetLang + '-') ||
                     voiceLang.startsWith(targetLang.split('-')[0]);
            });
            if (selectedVoice) break;
          }
          
          // Tier 2: Try Google voices (usually better quality)
          if (!selectedVoice) {
            for (const langCode of languageCodes) {
              selectedVoice = voices.find(voice => 
                voice.name.toLowerCase().includes('google') && 
                voice.lang.toLowerCase().startsWith(langCode.split('-')[0])
              );
              if (selectedVoice) break;
            }
          }
          
          // Tier 3: Indian English as fallback for Indian languages
          if (!selectedVoice && language !== 'en') {
            selectedVoice = voices.find(voice => 
              voice.lang === 'en-IN' || 
              (voice.lang.startsWith('en') && voice.name.toLowerCase().includes('india'))
            );
          }
          
          // Tier 4: Any English voice
          if (!selectedVoice) {
            selectedVoice = voices.find(voice => voice.lang.startsWith('en'));
          }
          
          // Apply selected voice or use default with correct language
          if (selectedVoice) {
            utterance.voice = selectedVoice;
            console.log(`Selected voice: ${selectedVoice.name} (${selectedVoice.lang}) for language: ${language}`);
          } else {
            // Even without a specific voice, set the language code
            utterance.lang = languageCodes[0];
            console.log(`No specific voice found, using default with language: ${languageCodes[0]}`);
          }

          utterance.onstart = () => {
            console.log(`TTS started: ${selectedVoice?.name || 'default'} speaking in ${utterance.lang || languageCodes[0]}`);
          };

          utterance.onerror = (event) => {
            console.error('TTS error:', event);
            
            // Skip error handling for user-cancelled events
            if (event.error === 'canceled' || event.error === 'interrupted') {
              return;
            }
            
            // Automatic fallback for non-English languages
            if (language !== 'en' && event.error !== 'not-allowed') {
              console.log('Attempting fallback to English TTS...');
              
              const fallbackUtterance = new SpeechSynthesisUtterance(text);
              fallbackUtterance.lang = 'en-IN'; // Use Indian English as fallback
              fallbackUtterance.rate = 0.85;
              
              // Find Indian English voice for fallback
              const indianEnglishVoice = voices.find(v => v.lang === 'en-IN');
              if (indianEnglishVoice) {
                fallbackUtterance.voice = indianEnglishVoice;
              }
              
              fallbackUtterance.onerror = (e) => {
                if (e.error !== 'canceled' && e.error !== 'interrupted') {
                  toast({
                    title: 'Text-to-Speech Error',
                    description: 'Unable to speak the text. Please check your browser settings.',
                    variant: 'destructive',
                  });
                }
              };
              
              speechSynthesis.speak(fallbackUtterance);
            } else if (event.error === 'not-allowed') {
              toast({
                title: 'Permission Required',
                description: 'Please allow speech synthesis in your browser settings.',
                variant: 'destructive',
              });
            }
          };

          utterance.onend = () => {
            console.log('TTS completed successfully');
          };

          // Speak with a small delay to ensure voice loading
          setTimeout(() => {
            speechSynthesis.speak(utterance);
          }, 100);
        };

        // Ensure voices are loaded before speaking
        const loadAndSpeak = () => {
          const voices = speechSynthesis.getVoices();
          if (voices.length > 0) {
            speakText();
          } else {
            // Some browsers need a trigger to load voices
            speechSynthesis.getVoices();
            setTimeout(() => {
              const checkVoices = speechSynthesis.getVoices();
              if (checkVoices.length > 0) {
                speakText();
              } else {
                // Final fallback: speak without voice selection
                console.log('Speaking with browser default voice');
                const utterance = new SpeechSynthesisUtterance(text);
                // Define fallback language codes
                const fallbackLangMap: { [key: string]: string } = {
                  'en': 'en-US',
                  'hi': 'hi-IN',
                  'bn': 'bn-IN',
                  'te': 'te-IN',
                  'mr': 'mr-IN',
                  'ta': 'ta-IN',
                  'gu': 'gu-IN',
                  'ur': 'ur-PK',
                  'kn': 'kn-IN',
                  'ml': 'ml-IN',
                  'or': 'or-IN',
                  'pa': 'pa-IN',
                  'as': 'as-IN'
                };
                utterance.lang = fallbackLangMap[language] || 'en-US';
                utterance.rate = 0.85;
                speechSynthesis.speak(utterance);
              }
            }, 500);
          }
        };
        
        // Handle voice loading for different browsers
        if (speechSynthesis.getVoices().length > 0) {
          loadAndSpeak();
        } else {
          speechSynthesis.onvoiceschanged = () => {
            loadAndSpeak();
            speechSynthesis.onvoiceschanged = null; // Clean up listener
          };
          // Trigger voice loading
          speechSynthesis.getVoices();
        }
      }
    } catch (error) {
      console.error('Error generating response:', error);
      toast({
        title: 'Error',
        description: 'Failed to get response. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const checkForSymptoms = (text: string): boolean => {
    const symptomKeywords = ['pain', 'ache', 'fever', 'cough', 'cold', 'headache', 'nausea', 'dizzy', 'tired', 'fatigue', 'swelling', 'rash', 'dard', 'bukhar', 'खांसी', 'सिरदर्द', 'बुखार', 'दर्द'];
    return symptomKeywords.some(keyword => text.toLowerCase().includes(keyword));
  };

  const saveToPatientHistory = (userMessage: string, aiResponse: string) => {
    const records = getStorageItem<PatientRecord[]>('med_flow_patient_history') || [];
    const newRecord: PatientRecord = {
      id: crypto.randomUUID(),
      date: new Date().toISOString().split('T')[0],
      type: 'symptom',
      title: 'AI Health Consultation',
      description: `Query: ${userMessage}\n\nAI Response: ${aiResponse}`,
      doctor: 'AI Health Assistant',
    };
    
    records.push(newRecord);
    setStorageItem('med_flow_patient_history', records);
    
    toast({
      title: 'Saved to Patient History',
      description: 'Your symptoms have been recorded.',
    });
  };

  const handleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({
        title: 'Not Supported',
        description: 'Speech recognition is not supported in your browser.',
        variant: 'destructive',
      });
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    // Enhanced language mapping for STT
    const sttLanguageMap: { [key: string]: string } = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'bn': 'bn-IN',
      'te': 'te-IN',
      'mr': 'mr-IN',
      'ta': 'ta-IN',
      'gu': 'gu-IN',
      'ur': 'ur-PK',
      'kn': 'kn-IN',
      'ml': 'ml-IN',
      'or': 'or-IN',
      'pa': 'pa-Guru-IN',
      'as': 'as-IN'
    };

    recognition.lang = sttLanguageMap[language] || 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      setIsListening(false);
      console.error('Speech recognition error:', event.error);
      
      let errorMessage = 'Failed to recognize speech. Please try again.';
      if (event.error === 'network') {
        errorMessage = 'Network error. Please check your connection.';
      } else if (event.error === 'not-allowed') {
        errorMessage = 'Microphone access denied. Please allow microphone access.';
      } else if (event.error === 'no-speech') {
        errorMessage = 'No speech detected. Please try speaking again.';
      }
      
      toast({
        title: 'Speech Recognition Error',
        description: errorMessage,
        variant: 'destructive',
      });
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setStorageItem('med_flow_chat_history', []);
    toast({
      title: 'Success',
      description: 'Chat history cleared.',
    });
  };

  // Load voices when component mounts
  useEffect(() => {
    if ('speechSynthesis' in window) {
      // Load voices
      const loadVoices = () => {
        speechSynthesis.getVoices();
      };
      
      loadVoices();
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  return (
    <Layout>
      <div className="max-w-4xl mx-auto h-[calc(100vh-8rem)]">
        <Card className="h-full shadow-card flex flex-col">
          <CardHeader className="border-b">
            <div className="flex justify-between items-center">
              <CardTitle className="flex items-center gap-2">
                <Bot className="h-6 w-6 text-primary" />
                Arogya Sahayak - AI Health Assistant
              </CardTitle>
              <div className="flex items-center gap-2">
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">हिंदी</SelectItem>
                    <SelectItem value="bn">বাংলা</SelectItem>
                    <SelectItem value="te">తెలుగు</SelectItem>
                    <SelectItem value="mr">मराठी</SelectItem>
                    <SelectItem value="ta">தமிழ்</SelectItem>
                    <SelectItem value="gu">ગુજરાતી</SelectItem>
                    <SelectItem value="ur">اردو</SelectItem>
                    <SelectItem value="kn">ಕನ್ನಡ</SelectItem>
                    <SelectItem value="ml">മലയാളം</SelectItem>
                    <SelectItem value="or">ଓଡ଼ିଆ</SelectItem>
                    <SelectItem value="pa">ਪੰਜਾਬੀ</SelectItem>
                    <SelectItem value="as">অসমীয়া</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setTtsEnabled(!ttsEnabled)}
                  className={ttsEnabled ? 'text-primary' : ''}
                  title="Toggle Text-to-Speech"
                >
                  {ttsEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </Button>
                <Button variant="outline" size="sm" onClick={clearChat}>
                  Clear Chat
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <Bot className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-lg font-medium mb-2">Namaste! I'm Arogya Sahayak</p>
                <p className="text-lg font-medium mb-4">आपका स्वास्थ्य सहायक</p>
                <p className="text-sm text-muted-foreground mb-4">
                  I can help you with health advice, symptoms, medications, and government health schemes in your preferred language.
                </p>
                <div className="max-w-md mx-auto">
                  <p className="text-sm font-medium mb-2">Try asking me about:</p>
                  <div className="text-left space-y-1">
                    <p className="text-sm text-muted-foreground">• "What are the symptoms of dengue?"</p>
                    <p className="text-sm text-muted-foreground">• "Tell me about PM-JAY scheme"</p>
                    <p className="text-sm text-muted-foreground">• "Am I eligible for Ayushman Bharat?"</p>
                    <p className="text-sm text-muted-foreground">• "What is the PMSBY insurance scheme?"</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`flex items-start gap-3 max-w-[80%] ${
                        message.role === 'user' ? 'flex-row-reverse' : ''
                      }`}
                    >
                      <div
                        className={`h-8 w-8 rounded-full flex items-center justify-center ${
                          message.role === 'user' 
                            ? 'bg-primary text-primary-foreground' 
                            : 'bg-secondary text-secondary-foreground'
                        }`}
                      >
                        {message.role === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                      </div>
                      <div
                        className={`rounded-lg px-4 py-2 ${
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{message.content}</p>
                        <p className={`text-xs mt-1 ${
                          message.role === 'user' ? 'text-primary-foreground/70' : 'text-muted-foreground'
                        }`}>
                          {new Date(message.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex justify-start">
                    <div className="flex items-center gap-2 bg-muted rounded-lg px-4 py-2">
                      <div className="animate-pulse flex gap-1">
                        <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="h-2 w-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </ScrollArea>
          
          <CardContent className="border-t p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex gap-2"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your health question..."
                disabled={isLoading}
                className="flex-1"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleVoiceInput}
                disabled={isLoading}
                className={isListening ? 'text-primary animate-pulse' : ''}
                title="Voice Input"
              >
                {isListening ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </Button>
              <Button type="submit" disabled={isLoading || !input.trim()} className="bg-gradient-primary hover:opacity-90">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
