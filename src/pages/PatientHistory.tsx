import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PatientRecord } from '@/types';
import { getStorageItem, setStorageItem } from '@/utils/storage';
import { format } from 'date-fns';
import { Plus, FileText, Calendar, User, Trash2, Upload } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function PatientHistory() {
  const [records, setRecords] = useState<PatientRecord[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'symptom' as PatientRecord['type'],
    title: '',
    description: '',
    doctor: '',
    date: format(new Date(), 'yyyy-MM-dd'),
  });

  useEffect(() => {
    const savedRecords = getStorageItem<PatientRecord[]>('med_flow_patient_history') || [];
    setRecords(savedRecords.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newRecord: PatientRecord = {
      id: crypto.randomUUID(),
      ...formData,
    };
    
    const updatedRecords = [newRecord, ...records];
    setRecords(updatedRecords);
    setStorageItem('med_flow_patient_history', updatedRecords);
    
    toast({
      title: 'Success',
      description: 'Medical record added successfully',
    });
    
    setFormData({
      type: 'symptom',
      title: '',
      description: '',
      doctor: '',
      date: format(new Date(), 'yyyy-MM-dd'),
    });
    setShowAddForm(false);
  };

  const deleteRecord = (id: string) => {
    const updatedRecords = records.filter(r => r.id !== id);
    setRecords(updatedRecords);
    setStorageItem('med_flow_patient_history', updatedRecords);
    
    toast({
      title: 'Success',
      description: 'Record deleted successfully',
    });
  };

  const getTypeColor = (type: PatientRecord['type']) => {
    const colors = {
      symptom: 'bg-yellow-100 text-yellow-800',
      diagnosis: 'bg-blue-100 text-blue-800',
      test: 'bg-purple-100 text-purple-800',
      surgery: 'bg-red-100 text-red-800',
      allergy: 'bg-orange-100 text-orange-800',
    };
    return colors[type];
  };

  const groupedRecords = {
    all: records,
    symptom: records.filter(r => r.type === 'symptom'),
    diagnosis: records.filter(r => r.type === 'diagnosis'),
    test: records.filter(r => r.type === 'test'),
    surgery: records.filter(r => r.type === 'surgery'),
    allergy: records.filter(r => r.type === 'allergy'),
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2">Patient History</h1>
            <p className="text-muted-foreground">Manage your medical records and history</p>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} className="bg-gradient-primary hover:opacity-90">
            <Plus className="mr-2 h-4 w-4" />
            Add Record
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-6 shadow-card">
            <CardHeader>
              <CardTitle>Add New Medical Record</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="type">Record Type</Label>
                    <Select
                      value={formData.type}
                      onValueChange={(value) => setFormData({ ...formData, type: value as PatientRecord['type'] })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="symptom">Symptom</SelectItem>
                        <SelectItem value="diagnosis">Diagnosis</SelectItem>
                        <SelectItem value="test">Test/Lab Result</SelectItem>
                        <SelectItem value="surgery">Surgery</SelectItem>
                        <SelectItem value="allergy">Allergy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g., Headache, Blood Test"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="doctor">Doctor/Hospital</Label>
                    <Input
                      id="doctor"
                      value={formData.doctor}
                      onChange={(e) => setFormData({ ...formData, doctor: e.target.value })}
                      placeholder="Dr. Smith / Apollo Hospital"
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Detailed description of the medical record..."
                    rows={4}
                    required
                  />
                </div>
                
                <div className="flex gap-2">
                  <Button type="submit">Save Record</Button>
                  <Button type="button" variant="outline" onClick={() => setShowAddForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="all" className="space-y-4">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="all">All ({groupedRecords.all.length})</TabsTrigger>
            <TabsTrigger value="symptom">Symptoms ({groupedRecords.symptom.length})</TabsTrigger>
            <TabsTrigger value="diagnosis">Diagnosis ({groupedRecords.diagnosis.length})</TabsTrigger>
            <TabsTrigger value="test">Tests ({groupedRecords.test.length})</TabsTrigger>
            <TabsTrigger value="surgery">Surgeries ({groupedRecords.surgery.length})</TabsTrigger>
            <TabsTrigger value="allergy">Allergies ({groupedRecords.allergy.length})</TabsTrigger>
          </TabsList>
          
          {Object.entries(groupedRecords).map(([key, filteredRecords]) => (
            <TabsContent key={key} value={key} className="space-y-4">
              {filteredRecords.length === 0 ? (
                <Card className="shadow-card">
                  <CardContent className="text-center py-12">
                    <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground">No records found</p>
                  </CardContent>
                </Card>
              ) : (
                filteredRecords.map((record) => (
                  <Card key={record.id} className="shadow-card hover:shadow-lg transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-start gap-4">
                          <div className="h-10 w-10 rounded-lg bg-primary-light flex items-center justify-center">
                            <FileText className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-semibold text-lg">{record.title}</h3>
                              <Badge className={getTypeColor(record.type)}>
                                {record.type}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-3">{record.description}</p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {format(new Date(record.date), 'PPP')}
                              </span>
                              {record.doctor && (
                                <span className="flex items-center gap-1">
                                  <User className="h-4 w-4" />
                                  {record.doctor}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteRecord(record.id)}
                          className="hover:bg-destructive/10 hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </Layout>
  );
}