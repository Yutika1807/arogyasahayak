import { useState } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Utensils, Sun, Cloud, Moon, Sunrise, Coffee, Apple, Salad, Soup } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { getStorageItem, setStorageItem, STORAGE_KEYS } from '@/utils/storage';

interface MealPlan {
  morning: string[];
  afternoon: string[];
  evening: string[];
  night: string[];
  nutrients: string[];
  avoid: string[];
  hydration: string;
  specialNotes: string;
}

const commonSymptoms = [
  { id: 'fatigue', label: 'Fatigue', icon: '😴' },
  { id: 'headache', label: 'Headache', icon: '🤕' },
  { id: 'digestion', label: 'Poor Digestion', icon: '🤢' },
  { id: 'insomnia', label: 'Insomnia', icon: '😵' },
  { id: 'stress', label: 'Stress/Anxiety', icon: '😰' },
  { id: 'cold', label: 'Cold & Flu', icon: '🤧' },
  { id: 'muscle_pain', label: 'Muscle Pain', icon: '💪' },
  { id: 'skin_issues', label: 'Skin Issues', icon: '🧴' },
  { id: 'weight_loss', label: 'Weight Loss Goals', icon: '⚖️' },
  { id: 'weight_gain', label: 'Weight Gain Goals', icon: '📈' },
  { id: 'diabetes', label: 'Diabetes Management', icon: '🩺' },
  { id: 'hypertension', label: 'High Blood Pressure', icon: '❤️' },
];

export function DietPlan() {
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [loading, setLoading] = useState(false);

  const toggleSymptom = (symptomId: string) => {
    setSelectedSymptoms(prev =>
      prev.includes(symptomId)
        ? prev.filter(id => id !== symptomId)
        : [...prev, symptomId]
    );
  };

  const generateDietPlan = async () => {
    if (selectedSymptoms.length === 0) {
      toast.error('Please select at least one symptom or health goal');
      return;
    }

    setLoading(true);
    
    try {
      const apiKey = getStorageItem<string>(STORAGE_KEYS.GEMINI_KEY);
      
      if (!apiKey) {
        // Fallback diet plan if no API key
        const fallbackPlan: MealPlan = {
          morning: [
            '🥣 Oatmeal with berries and nuts',
            '🥚 2 boiled eggs with whole grain toast',
            '🥤 Green smoothie with spinach and banana',
            '☕ Herbal tea or green tea'
          ],
          afternoon: [
            '🥗 Grilled chicken salad with mixed vegetables',
            '🍚 Brown rice with dal and vegetables',
            '🐟 Baked fish with quinoa',
            '🥦 Steamed vegetables with tofu'
          ],
          evening: [
            '🍎 Fresh fruit salad',
            '🥜 Handful of mixed nuts',
            '🫖 Herbal tea with whole grain crackers',
            '🥒 Cucumber and carrot sticks with hummus'
          ],
          night: [
            '🍲 Light vegetable soup',
            '🥘 Grilled vegetables with cottage cheese',
            '🍗 Lean protein with salad',
            '🥛 Warm milk with turmeric (golden milk)'
          ],
          nutrients: [
            'Vitamin D from sunlight exposure',
            'Omega-3 from fish and walnuts',
            'Fiber from whole grains and vegetables',
            'Probiotics from yogurt',
            'Antioxidants from colorful fruits'
          ],
          avoid: [
            'Processed foods and sugary drinks',
            'Excessive caffeine',
            'Deep fried foods',
            'High sodium foods',
            'Alcohol and smoking'
          ],
          hydration: '8-10 glasses of water throughout the day',
          specialNotes: 'This is a general diet plan. Please consult a nutritionist for personalized advice based on your specific health conditions.'
        };
        
        setMealPlan(fallbackPlan);
        setStorageItem(STORAGE_KEYS.DIET_PLAN, fallbackPlan);
        toast.success('Diet plan generated successfully!');
      } else {
        // Generate with AI
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        const symptoms = selectedSymptoms
          .map(id => commonSymptoms.find(s => s.id === id)?.label)
          .join(', ');

        const prompt = `Create a detailed diet plan for someone experiencing: ${symptoms}. 
        Provide specific meal suggestions for morning, afternoon, evening, and night.
        Include important nutrients to focus on, foods to avoid, hydration tips, and special notes.
        Format the response as JSON with the following structure:
        {
          "morning": ["meal1", "meal2", ...],
          "afternoon": ["meal1", "meal2", ...],
          "evening": ["snack1", "snack2", ...],
          "night": ["meal1", "meal2", ...],
          "nutrients": ["nutrient1", "nutrient2", ...],
          "avoid": ["food1", "food2", ...],
          "hydration": "hydration advice",
          "specialNotes": "additional advice"
        }`;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        // Parse JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const dietData = JSON.parse(jsonMatch[0]);
          setMealPlan(dietData);
          setStorageItem(STORAGE_KEYS.DIET_PLAN, dietData);
          toast.success('Personalized diet plan generated!');
        } else {
          throw new Error('Invalid response format');
        }
      }
    } catch (error) {
      console.error('Error generating diet plan:', error);
      toast.error('Failed to generate diet plan. Using default recommendations.');
      
      // Fallback plan on error
      const fallbackPlan: MealPlan = {
        morning: [
          '🥣 Oatmeal with berries and nuts',
          '🥚 2 boiled eggs with whole grain toast',
          '🥤 Green smoothie with spinach and banana',
          '☕ Herbal tea or green tea'
        ],
        afternoon: [
          '🥗 Grilled chicken salad with mixed vegetables',
          '🍚 Brown rice with dal and vegetables',
          '🐟 Baked fish with quinoa',
          '🥦 Steamed vegetables with tofu'
        ],
        evening: [
          '🍎 Fresh fruit salad',
          '🥜 Handful of mixed nuts',
          '🫖 Herbal tea with whole grain crackers',
          '🥒 Cucumber and carrot sticks with hummus'
        ],
        night: [
          '🍲 Light vegetable soup',
          '🥘 Grilled vegetables with cottage cheese',
          '🍗 Lean protein with salad',
          '🥛 Warm milk with turmeric (golden milk)'
        ],
        nutrients: [
          'Vitamin D from sunlight exposure',
          'Omega-3 from fish and walnuts',
          'Fiber from whole grains and vegetables',
          'Probiotics from yogurt',
          'Antioxidants from colorful fruits'
        ],
        avoid: [
          'Processed foods and sugary drinks',
          'Excessive caffeine',
          'Deep fried foods',
          'High sodium foods',
          'Alcohol and smoking'
        ],
        hydration: '8-10 glasses of water throughout the day',
        specialNotes: 'This is a general diet plan. Please consult a nutritionist for personalized advice.'
      };
      
      setMealPlan(fallbackPlan);
      setStorageItem(STORAGE_KEYS.DIET_PLAN, fallbackPlan);
    } finally {
      setLoading(false);
    }
  };

  const getMealIcon = (time: string) => {
    switch(time) {
      case 'morning': return <Sunrise className="h-5 w-5" />;
      case 'afternoon': return <Sun className="h-5 w-5" />;
      case 'evening': return <Cloud className="h-5 w-5" />;
      case 'night': return <Moon className="h-5 w-5" />;
      default: return <Utensils className="h-5 w-5" />;
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
              <Utensils className="h-8 w-8 text-primary" />
              Personalized Diet Plan
            </h1>
            <p className="text-muted-foreground mt-1">
              Get customized meal recommendations based on your symptoms and health goals
            </p>
          </div>
        </div>

        {/* Symptom Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Select Your Symptoms or Health Goals</CardTitle>
            <CardDescription>
              Choose all that apply to get a personalized diet plan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {commonSymptoms.map(symptom => (
                <div
                  key={symptom.id}
                  className={`flex items-center space-x-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedSymptoms.includes(symptom.id)
                      ? 'border-primary bg-primary/10'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => toggleSymptom(symptom.id)}
                >
                  <Checkbox
                    checked={selectedSymptoms.includes(symptom.id)}
                    onCheckedChange={() => toggleSymptom(symptom.id)}
                    className="pointer-events-none"
                  />
                  <span className="text-lg">{symptom.icon}</span>
                  <label className="text-sm font-medium cursor-pointer">
                    {symptom.label}
                  </label>
                </div>
              ))}
            </div>
            <Button 
              onClick={generateDietPlan} 
              className="mt-6 w-full md:w-auto"
              disabled={loading}
            >
              {loading ? 'Generating...' : 'Generate Diet Plan'}
            </Button>
          </CardContent>
        </Card>

        {/* Diet Plan Display */}
        {mealPlan && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Salad className="h-6 w-6 text-primary" />
                Your Personalized Diet Roadmap
              </CardTitle>
              <CardDescription>
                Follow this daily meal plan for optimal health
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="meals" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="meals">Daily Meals</TabsTrigger>
                  <TabsTrigger value="nutrients">Nutrients</TabsTrigger>
                  <TabsTrigger value="guidelines">Guidelines</TabsTrigger>
                </TabsList>

                <TabsContent value="meals" className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Morning */}
                    <Card className="border-2 border-yellow-200 dark:border-yellow-900">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {getMealIcon('morning')}
                          Morning (6 AM - 10 AM)
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mealPlan.morning.map((meal, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Coffee className="h-4 w-4 text-muted-foreground mt-0.5" />
                              <span className="text-sm">{meal}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    {/* Afternoon */}
                    <Card className="border-2 border-orange-200 dark:border-orange-900">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {getMealIcon('afternoon')}
                          Afternoon (12 PM - 3 PM)
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mealPlan.afternoon.map((meal, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Soup className="h-4 w-4 text-muted-foreground mt-0.5" />
                              <span className="text-sm">{meal}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    {/* Evening */}
                    <Card className="border-2 border-blue-200 dark:border-blue-900">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {getMealIcon('evening')}
                          Evening (5 PM - 7 PM)
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mealPlan.evening.map((meal, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Apple className="h-4 w-4 text-muted-foreground mt-0.5" />
                              <span className="text-sm">{meal}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    {/* Night */}
                    <Card className="border-2 border-purple-200 dark:border-purple-900">
                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                          {getMealIcon('night')}
                          Night (8 PM - 10 PM)
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mealPlan.night.map((meal, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Soup className="h-4 w-4 text-muted-foreground mt-0.5" />
                              <span className="text-sm">{meal}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Hydration */}
                  <Card className="bg-blue-50 dark:bg-blue-950/20">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                          💧
                        </div>
                        <div>
                          <p className="font-semibold">Hydration</p>
                          <p className="text-sm text-muted-foreground">{mealPlan.hydration}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="nutrients" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Essential Nutrients to Focus On</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {mealPlan.nutrients.map((nutrient, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <Badge variant="secondary">✓</Badge>
                            <span className="text-sm">{nutrient}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="border-red-200 dark:border-red-900">
                    <CardHeader>
                      <CardTitle className="text-lg text-red-600 dark:text-red-400">
                        Foods to Avoid
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {mealPlan.avoid.map((food, idx) => (
                          <div key={idx} className="flex items-center gap-2">
                            <Badge variant="destructive">✗</Badge>
                            <span className="text-sm">{food}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="guidelines" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Special Notes & Guidelines</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground">{mealPlan.specialNotes}</p>
                      
                      <div className="mt-6 space-y-4">
                        <div>
                          <h4 className="font-semibold mb-2">Meal Timing</h4>
                          <Progress value={100} className="h-2" />
                          <div className="flex justify-between text-xs text-muted-foreground mt-1">
                            <span>6 AM</span>
                            <span>12 PM</span>
                            <span>5 PM</span>
                            <span>10 PM</span>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 mt-4">
                          <div className="p-3 bg-green-50 dark:bg-green-950/20 rounded-lg">
                            <p className="text-sm font-semibold text-green-700 dark:text-green-400">Do's</p>
                            <ul className="text-xs mt-2 space-y-1 text-green-600 dark:text-green-300">
                              <li>• Eat slowly and mindfully</li>
                              <li>• Maintain regular meal times</li>
                              <li>• Include variety in your diet</li>
                            </ul>
                          </div>
                          <div className="p-3 bg-red-50 dark:bg-red-950/20 rounded-lg">
                            <p className="text-sm font-semibold text-red-700 dark:text-red-400">Don'ts</p>
                            <ul className="text-xs mt-2 space-y-1 text-red-600 dark:text-red-300">
                              <li>• Skip meals</li>
                              <li>• Eat late at night</li>
                              <li>• Overeat in one sitting</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
}