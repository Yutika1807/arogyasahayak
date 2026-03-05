import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Medicine } from '@/types';
import { getStorageItem, setStorageItem } from '@/utils/storage';
import { format, isAfter, isBefore, isToday } from 'date-fns';
import { Plus, Bell, Clock, Calendar, Trash2, Edit, Pill } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

export default function MedicineReminders() {
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    dose: '',
    times: [''],
    startDate: format(new Date(), 'yyyy-MM-dd'),
    endDate: '',
    reminders: true,
  });

  useEffect(() => {
    const savedMedicines = getStorageItem<Medicine[]>('med_flow_medicines') || [];
    setMedicines(savedMedicines);
    
    // Check for medicine reminders
    checkReminders(savedMedicines);
  }, []);

  const checkReminders = (meds: Medicine[]) => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    meds.forEach(med => {
      if (med.reminders && isToday(new Date(med.startDate))) {
        med.times.forEach(time => {
          const [hour, minute] = time.split(':').map(Number);
          if (hour === currentHour && Math.abs(minute - currentMinute) < 5) {
            // Show notification (in a real app, this would be a browser notification)
            toast({
              title: 'Medicine Reminder',
              description: `Time to take ${med.name} - ${med.dose}`,
            });
          }
        });
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newMedicine: Medicine = {
      id: editingId || crypto.randomUUID(),
      name: formData.name,
      dose: formData.dose,
      times: formData.times.filter(t => t),
      startDate: formData.startDate,
      endDate: formData.endDate || undefined,
      reminders: formData.reminders,
    };
    
    let updatedMedicines;
    if (editingId) {
      updatedMedicines = medicines.map(m => m.id === editingId ? newMedicine : m);
    } else {
      updatedMedicines = [...medicines, newMedicine];
    }
    
    setMedicines(updatedMedicines);
    setStorageItem('med_flow_medicines', updatedMedicines);
    
    toast({
      title: 'Success',
      description: editingId ? 'Medicine updated successfully' : 'Medicine added successfully',
    });
    
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      dose: '',
      times: [''],
      startDate: format(new Date(), 'yyyy-MM-dd'),
      endDate: '',
      reminders: true,
    });
    setShowAddForm(false);
    setEditingId(null);
  };

  const deleteMedicine = (id: string) => {
    const updatedMedicines = medicines.filter(m => m.id !== id);
    setMedicines(updatedMedicines);
    setStorageItem('med_flow_medicines', updatedMedicines);
    
    toast({
      title: 'Success',
      description: 'Medicine deleted successfully',
    });
  };

  const editMedicine = (medicine: Medicine) => {
    setFormData({
      name: medicine.name,
      dose: medicine.dose,
      times: medicine.times.length > 0 ? medicine.times : [''],
      startDate: medicine.startDate,
      endDate: medicine.endDate || '',
      reminders: medicine.reminders,
    });
    setEditingId(medicine.id);
    setShowAddForm(true);
  };

  const addTimeSlot = () => {
    setFormData({ ...formData, times: [...formData.times, ''] });
  };

  const removeTimeSlot = (index: number) => {
    setFormData({ 
      ...formData, 
      times: formData.times.filter((_, i) => i !== index) 
    });
  };

  const updateTimeSlot = (index: number, value: string) => {
    const newTimes = [...formData.times];
    newTimes[index] = value;
    setFormData({ ...formData, times: newTimes });
  };

  const getMedicineStatus = (medicine: Medicine) => {
    const today = new Date();
    const startDate = new Date(medicine.startDate);
    const endDate = medicine.endDate ? new Date(medicine.endDate) : null;
    
    if (isBefore(today, startDate)) {
      return { label: 'Upcoming', color: 'bg-blue-100 text-blue-800' };
    }
    if (endDate && isAfter(today, endDate)) {
      return { label: 'Completed', color: 'bg-gray-100 text-gray-800' };
    }
    return { label: 'Active', color: 'bg-green-100 text-green-800' };
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold mb-2">Medicine Reminders</h1>
            <p className="text-muted-foreground">Manage your medications and set reminders</p>
          </div>
          <Button onClick={() => setShowAddForm(!showAddForm)} className="bg-gradient-primary hover:opacity-90">
            <Plus className="mr-2 h-4 w-4" />
            Add Medicine
          </Button>
        </div>

        {showAddForm && (
          <Card className="mb-6 shadow-card">
            <CardHeader>
              <CardTitle>{editingId ? 'Edit Medicine' : 'Add New Medicine'}</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Medicine Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g., Paracetamol"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="dose">Dose</Label>
                    <Input
                      id="dose"
                      value={formData.dose}
                      onChange={(e) => setFormData({ ...formData, dose: e.target.value })}
                      placeholder="e.g., 500mg"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="endDate">End Date (Optional)</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Times</Label>
                  {formData.times.map((time, index) => (
                    <div key={index} className="flex gap-2">
                      <Input
                        type="time"
                        value={time}
                        onChange={(e) => updateTimeSlot(index, e.target.value)}
                        required
                      />
                      {formData.times.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => removeTimeSlot(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                  <Button type="button" variant="outline" onClick={addTimeSlot} className="w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Time Slot
                  </Button>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="reminders"
                    checked={formData.reminders}
                    onCheckedChange={(checked) => setFormData({ ...formData, reminders: checked as boolean })}
                  />
                  <Label htmlFor="reminders" className="cursor-pointer">
                    Enable reminders for this medicine
                  </Label>
                </div>
                
                <div className="flex gap-2">
                  <Button type="submit">
                    {editingId ? 'Update Medicine' : 'Add Medicine'}
                  </Button>
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {medicines.length === 0 ? (
            <Card className="col-span-full shadow-card">
              <CardContent className="text-center py-12">
                <Pill className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No medicines added yet</p>
                <p className="text-sm text-muted-foreground mt-2">Add your first medicine to get started</p>
              </CardContent>
            </Card>
          ) : (
            medicines.map((medicine) => {
              const status = getMedicineStatus(medicine);
              return (
                <Card key={medicine.id} className="shadow-card hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-start gap-3">
                        <div className="h-10 w-10 rounded-lg bg-primary-light flex items-center justify-center">
                          <Pill className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{medicine.name}</h3>
                          <p className="text-sm text-muted-foreground">{medicine.dose}</p>
                        </div>
                      </div>
                      <Badge className={status.color}>
                        {status.label}
                      </Badge>
                    </div>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{medicine.times.join(', ')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        <span>
                          {format(new Date(medicine.startDate), 'MMM d, yyyy')}
                          {medicine.endDate && ` - ${format(new Date(medicine.endDate), 'MMM d, yyyy')}`}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Bell className={`h-4 w-4 ${medicine.reminders ? 'text-primary' : 'text-muted-foreground'}`} />
                        <span className={medicine.reminders ? 'text-primary' : 'text-muted-foreground'}>
                          Reminders {medicine.reminders ? 'On' : 'Off'}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => editMedicine(medicine)}
                        className="flex-1"
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteMedicine(medicine.id)}
                        className="flex-1 hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </Layout>
  );
}