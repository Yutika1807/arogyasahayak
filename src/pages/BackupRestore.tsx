import { useRef } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { exportData, importData } from '@/utils/storage';
import { Download, Upload, Database, Shield, AlertCircle } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function BackupRestore() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleBackup = () => {
    const data = exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medflow-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast({
      title: 'Success',
      description: 'Backup file downloaded successfully',
    });
  };

  const handleRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = importData(content);
      
      if (success) {
        toast({
          title: 'Success',
          description: 'Data restored successfully. Please refresh the page.',
        });
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        toast({
          title: 'Error',
          description: 'Failed to restore data. Please check the file format.',
          variant: 'destructive',
        });
      }
    };
    
    reader.readAsText(file);
    
    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Backup & Restore</h1>
          <p className="text-muted-foreground">Manage your MedFlow data</p>
        </div>

        <Alert className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            Regular backups help protect your medical data. We recommend backing up your data weekly or before making major changes.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Backup Section */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="h-5 w-5 text-primary" />
                Backup Data
              </CardTitle>
              <CardDescription>
                Export all your MedFlow data to a JSON file
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-primary-light rounded-lg">
                <h4 className="font-medium mb-2">What's included:</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• User profile and settings</li>
                  <li>• Medical history and records</li>
                  <li>• Medicine reminders</li>
                  <li>• Diet plans</li>
                  <li>• Insurance information</li>
                  <li>• Chat history</li>
                </ul>
              </div>
              
              <Button 
                onClick={handleBackup}
                className="w-full bg-gradient-primary hover:opacity-90"
              >
                <Download className="mr-2 h-4 w-4" />
                Download Backup
              </Button>
            </CardContent>
          </Card>

          {/* Restore Section */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5 text-primary" />
                Restore Data
              </CardTitle>
              <CardDescription>
                Import data from a backup file
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  <strong>Warning:</strong> Restoring data will replace all existing data. Make sure to backup current data first.
                </AlertDescription>
              </Alert>
              
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Before restoring:</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>1. Backup your current data</li>
                  <li>2. Ensure the backup file is valid</li>
                  <li>3. Close other MedFlow tabs</li>
                </ul>
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleRestore}
                className="hidden"
              />
              
              <Button 
                onClick={() => fileInputRef.current?.click()}
                variant="outline"
                className="w-full"
              >
                <Upload className="mr-2 h-4 w-4" />
                Select Backup File
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Data Management Info */}
        <Card className="mt-6 shadow-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" />
              Data Storage Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Storage Type</p>
                <p className="font-semibold">Local Storage</p>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Encryption</p>
                <p className="font-semibold">Password Hashed</p>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Data Format</p>
                <p className="font-semibold">JSON</p>
              </div>
            </div>
            
            <Alert className="mt-4">
              <AlertDescription>
                Your data is stored locally in your browser. No data is sent to external servers unless you explicitly share it.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}