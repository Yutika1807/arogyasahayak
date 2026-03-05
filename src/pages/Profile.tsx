import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { getCurrentUser, updateUser } from '@/utils/auth';
import { toast } from '@/hooks/use-toast';
import { User, Save, Plus, X, Heart, Activity, Scale } from 'lucide-react';

export default function Profile() {
  const currentUser = getCurrentUser();
  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || '',
    email: currentUser?.email || '',
    age: currentUser?.age?.toString() || '',
    mobile: currentUser?.mobile || '',
    bloodGroup: currentUser?.bloodGroup || '',
    height: currentUser?.height?.toString() || '',
    weight: currentUser?.weight?.toString() || '',
    allergies: currentUser?.allergies || [],
    medicalConditions: currentUser?.medicalConditions || [],
    surgeries: currentUser?.surgeries || [],
  });

  const [newAllergy, setNewAllergy] = useState('');
  const [newCondition, setNewCondition] = useState('');
  const [newSurgery, setNewSurgery] = useState('');
  const [bmi, setBmi] = useState<number | null>(null);

  useEffect(() => {
    calculateBMI();
  }, [formData.height, formData.weight]);

  const calculateBMI = () => {
    if (formData.height && formData.weight) {
      const heightInMeters = parseFloat(formData.height) / 100;
      const weight = parseFloat(formData.weight);
      const bmiValue = weight / (heightInMeters * heightInMeters);
      setBmi(Math.round(bmiValue * 10) / 10);
    } else {
      setBmi(null);
    }
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { label: 'Underweight', color: 'text-blue-600' };
    if (bmi < 25) return { label: 'Normal', color: 'text-green-600' };
    if (bmi < 30) return { label: 'Overweight', color: 'text-yellow-600' };
    return { label: 'Obese', color: 'text-red-600' };
  };

  const handleAddItem = (type: 'allergy' | 'condition' | 'surgery') => {
    if (type === 'allergy' && newAllergy.trim()) {
      setFormData({ ...formData, allergies: [...formData.allergies, newAllergy.trim()] });
      setNewAllergy('');
    } else if (type === 'condition' && newCondition.trim()) {
      setFormData({ ...formData, medicalConditions: [...formData.medicalConditions, newCondition.trim()] });
      setNewCondition('');
    } else if (type === 'surgery' && newSurgery.trim()) {
      setFormData({ ...formData, surgeries: [...formData.surgeries, newSurgery.trim()] });
      setNewSurgery('');
    }
  };

  const handleRemoveItem = (type: 'allergy' | 'condition' | 'surgery', index: number) => {
    if (type === 'allergy') {
      setFormData({ 
        ...formData, 
        allergies: formData.allergies.filter((_, i) => i !== index) 
      });
    } else if (type === 'condition') {
      setFormData({ 
        ...formData, 
        medicalConditions: formData.medicalConditions.filter((_, i) => i !== index) 
      });
    } else if (type === 'surgery') {
      setFormData({ 
        ...formData, 
        surgeries: formData.surgeries.filter((_, i) => i !== index) 
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentUser) return;
    
    const updatedUser = updateUser(currentUser.id, {
      ...formData,
      age: parseInt(formData.age),
      height: formData.height ? parseFloat(formData.height) : undefined,
      weight: formData.weight ? parseFloat(formData.weight) : undefined,
    });
    
    if (updatedUser) {
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
    }
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">My Profile</h1>
          <p className="text-muted-foreground">Manage your personal and medical information</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Personal Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    disabled
                    className="bg-muted"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="mobile">Mobile</Label>
                  <Input
                    id="mobile"
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bloodGroup">Blood Group</Label>
                  <Input
                    id="bloodGroup"
                    value={formData.bloodGroup}
                    onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
                    placeholder="e.g., A+"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Physical Measurements */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Scale className="h-5 w-5 text-primary" />
                Physical Measurements
              </CardTitle>
              <CardDescription>Calculate your BMI automatically</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="height">Height (cm)</Label>
                  <Input
                    id="height"
                    type="number"
                    value={formData.height}
                    onChange={(e) => setFormData({ ...formData, height: e.target.value })}
                    placeholder="170"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="weight">Weight (kg)</Label>
                  <Input
                    id="weight"
                    type="number"
                    value={formData.weight}
                    onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                    placeholder="70"
                  />
                </div>
                
                {bmi && (
                  <div className="flex items-end">
                    <div className="p-4 bg-primary-light rounded-lg w-full">
                      <p className="text-sm text-muted-foreground mb-1">BMI</p>
                      <p className="text-2xl font-bold">{bmi}</p>
                      <p className={`text-sm font-medium ${getBMICategory(bmi).color}`}>
                        {getBMICategory(bmi).label}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Medical Information */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                Medical Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Allergies */}
              <div>
                <Label>Allergies</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newAllergy}
                    onChange={(e) => setNewAllergy(e.target.value)}
                    placeholder="Add allergy"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem('allergy'))}
                  />
                  <Button type="button" onClick={() => handleAddItem('allergy')} size="icon">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.allergies.map((allergy, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1">
                      {allergy}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem('allergy', index)}
                        className="ml-2 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Medical Conditions */}
              <div>
                <Label>Medical Conditions</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newCondition}
                    onChange={(e) => setNewCondition(e.target.value)}
                    placeholder="Add medical condition"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem('condition'))}
                  />
                  <Button type="button" onClick={() => handleAddItem('condition')} size="icon">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.medicalConditions.map((condition, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1">
                      {condition}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem('condition', index)}
                        className="ml-2 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Surgeries */}
              <div>
                <Label>Past Surgeries</Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    value={newSurgery}
                    onChange={(e) => setNewSurgery(e.target.value)}
                    placeholder="Add surgery"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddItem('surgery'))}
                  />
                  <Button type="button" onClick={() => handleAddItem('surgery')} size="icon">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.surgeries.map((surgery, index) => (
                    <Badge key={index} variant="secondary" className="px-3 py-1">
                      {surgery}
                      <button
                        type="button"
                        onClick={() => handleRemoveItem('surgery', index)}
                        className="ml-2 hover:text-destructive"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full md:w-auto bg-gradient-primary hover:opacity-90">
            <Save className="mr-2 h-4 w-4" />
            Save Profile
          </Button>
        </form>
      </div>
    </Layout>
  );
}