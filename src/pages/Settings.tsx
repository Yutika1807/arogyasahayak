import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getStorageItem, setStorageItem } from '@/utils/storage';
import { Settings as SettingsIcon, Globe, Volume2, Mic, Key, Calendar, Save } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function Settings() {
  const [settings, setSettings] = useState({
    language: 'en',
    replyLanguage: 'en',
    tts: false,
    stt: false,
    geminiApiKey: 'AIzaSyDRZgpN6MJtV57Zoammjbl7-FzmmUTQItc',
    googleCalendar: false,
  });

  useEffect(() => {
    const savedSettings = getStorageItem<any>('med_flow_settings') || {};
    setSettings({
      language: savedSettings.language || 'en',
      replyLanguage: savedSettings.replyLanguage || 'en',
      tts: savedSettings.tts || false,
      stt: savedSettings.stt || false,
      geminiApiKey: savedSettings.geminiApiKey || 'AIzaSyDRZgpN6MJtV57Zoammjbl7-FzmmUTQItc',
      googleCalendar: savedSettings.googleCalendar || false,
    });
  }, []);

  const handleSave = () => {
    setStorageItem('med_flow_settings', settings);
    setStorageItem('med_flow_gemini_key', settings.geminiApiKey);
    
    toast({
      title: 'Success',
      description: 'Settings saved successfully',
    });
  };

  const connectGoogleCalendar = () => {
    // In a real app, this would initiate OAuth flow
    toast({
      title: 'Info',
      description: 'Google Calendar integration would be implemented here',
    });
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Settings</h1>
          <p className="text-muted-foreground">Configure your Arogya Sahayak preferences</p>
        </div>

        <div className="space-y-6">
          {/* Language Settings */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Language Settings
              </CardTitle>
              <CardDescription>Configure language preferences for the app</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="language">UI Language</Label>
                  <Select
                    value={settings.language}
                    onValueChange={(value) => setSettings({ ...settings, language: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="hi">हिंदी (Hindi)</SelectItem>
                      <SelectItem value="bn">বাংলা (Bengali)</SelectItem>
                      <SelectItem value="te">తెలుగు (Telugu)</SelectItem>
                      <SelectItem value="mr">मराठी (Marathi)</SelectItem>
                      <SelectItem value="ta">தமிழ் (Tamil)</SelectItem>
                      <SelectItem value="gu">ગુજરાતી (Gujarati)</SelectItem>
                      <SelectItem value="ur">اردو (Urdu)</SelectItem>
                      <SelectItem value="kn">ಕನ್ನಡ (Kannada)</SelectItem>
                      <SelectItem value="ml">മലയാളം (Malayalam)</SelectItem>
                      <SelectItem value="or">ଓଡ଼ିଆ (Odia)</SelectItem>
                      <SelectItem value="pa">ਪੰਜਾਬੀ (Punjabi)</SelectItem>
                      <SelectItem value="as">অসমীয়া (Assamese)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="replyLanguage">AI Reply Language</Label>
                  <Select
                    value={settings.replyLanguage}
                    onValueChange={(value) => setSettings({ ...settings, replyLanguage: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="hi">हिंदी (Hindi)</SelectItem>
                      <SelectItem value="bn">বাংলা (Bengali)</SelectItem>
                      <SelectItem value="te">తెలుగు (Telugu)</SelectItem>
                      <SelectItem value="mr">मराठी (Marathi)</SelectItem>
                      <SelectItem value="ta">தமிழ் (Tamil)</SelectItem>
                      <SelectItem value="gu">ગુજરાતી (Gujarati)</SelectItem>
                      <SelectItem value="ur">اردو (Urdu)</SelectItem>
                      <SelectItem value="kn">ಕನ್ನಡ (Kannada)</SelectItem>
                      <SelectItem value="ml">മലയാളം (Malayalam)</SelectItem>
                      <SelectItem value="or">ଓଡ଼ିଆ (Odia)</SelectItem>
                      <SelectItem value="pa">ਪੰਜਾਬੀ (Punjabi)</SelectItem>
                      <SelectItem value="as">অসমীয়া (Assamese)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Voice Settings */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Volume2 className="h-5 w-5 text-primary" />
                Voice Settings
              </CardTitle>
              <CardDescription>Configure text-to-speech and speech-to-text</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="tts">Text to Speech (TTS)</Label>
                  <p className="text-sm text-muted-foreground">Read AI responses aloud</p>
                </div>
                <Switch
                  id="tts"
                  checked={settings.tts}
                  onCheckedChange={(checked) => setSettings({ ...settings, tts: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="stt">Speech to Text (STT)</Label>
                  <p className="text-sm text-muted-foreground">Enable voice input in chatbot</p>
                </div>
                <Switch
                  id="stt"
                  checked={settings.stt}
                  onCheckedChange={(checked) => setSettings({ ...settings, stt: checked })}
                />
              </div>
            </CardContent>
          </Card>


          {/* Calendar Integration */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Calendar Integration
              </CardTitle>
              <CardDescription>Connect with Google Calendar for medicine reminders</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Google Calendar</Label>
                  <p className="text-sm text-muted-foreground">
                    {settings.googleCalendar ? 'Connected' : 'Not connected'}
                  </p>
                </div>
                <Button
                  variant={settings.googleCalendar ? 'destructive' : 'default'}
                  onClick={() => {
                    if (settings.googleCalendar) {
                      setSettings({ ...settings, googleCalendar: false });
                    } else {
                      connectGoogleCalendar();
                      setSettings({ ...settings, googleCalendar: true });
                    }
                  }}
                >
                  {settings.googleCalendar ? 'Disconnect' : 'Connect'}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Button onClick={handleSave} className="w-full md:w-auto bg-gradient-primary hover:opacity-90">
            <Save className="mr-2 h-4 w-4" />
            Save Settings
          </Button>
        </div>
      </div>
    </Layout>
  );
}