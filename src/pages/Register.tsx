import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { saveUser, saveSession, getUserByEmail } from '@/utils/auth';
import { toast } from '@/hooks/use-toast';
import { Heart, UserPlus, Mail, Lock, Phone, Calendar, Droplets, User, ArrowRight, Stethoscope, Fingerprint, ScanFace, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';

export default function Register() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isScanning, setIsScanning] = useState(false);
  const [scanComplete, setScanComplete] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    age: '',
    mobile: '',
    bloodGroup: '',
    password: '',
    confirmPassword: '',
    aadhaarNumber: '',
    otp: '',
  });

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const validateBasicDetails = () => {
    if (!formData.fullName || !formData.email || !formData.age || !formData.mobile || !formData.password || !formData.confirmPassword) {
      toast({
        title: 'Error',
        description: 'Please fill all required fields',
        variant: 'destructive',
      });
      return false;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: 'Error',
        description: 'Passwords do not match',
        variant: 'destructive',
      });
      return false;
    }

    if (getUserByEmail(formData.email)) {
      toast({
        title: 'Error',
        description: 'Email already registered',
        variant: 'destructive',
      });
      return false;
    }

    return true;
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();

    if (currentStep === 1) {
      if (validateBasicDetails()) setCurrentStep(2);
    } else if (currentStep === 2) {
      if (formData.aadhaarNumber.length !== 12 || !/^\d+$/.test(formData.aadhaarNumber)) {
        toast({
          title: 'Error',
          description: 'Please enter a valid 12-digit Aadhaar Number',
          variant: 'destructive',
        });
        return;
      }
      toast({
        title: 'OTP Sent',
        description: `OTP sent to ${formData.mobile}`,
      });
      setCurrentStep(3);
    } else if (currentStep === 3) {
      if (formData.otp.length !== 6 || !/^\d+$/.test(formData.otp)) {
        toast({
          title: 'Error',
          description: 'Please enter a valid 6-digit OTP',
          variant: 'destructive',
        });
        return;
      }
      setCurrentStep(4);
    }
  };

  const handleBiometricScan = () => {
    setIsScanning(true);
    // Simulate biometric scanning delay
    setTimeout(() => {
      setIsScanning(false);
      setScanComplete(true);

      // Complete registration after successful scan
      setTimeout(() => {
        completeRegistration();
      }, 1000);
    }, 3000);
  };

  const completeRegistration = () => {
    const user = saveUser({
      fullName: formData.fullName,
      email: formData.email,
      age: parseInt(formData.age),
      mobile: formData.mobile,
      bloodGroup: formData.bloodGroup || undefined,
      password: formData.password,
    });

    saveSession(user);

    toast({
      title: 'Success',
      description: 'Registration and Verification successful! Welcome to MedFlow.',
    });

    navigate('/profile');
  };

  const renderStepIndicators = () => (
    <div className="flex justify-center items-center mb-8 gap-2">
      {[1, 2, 3, 4].map((step) => (
        <div key={step} className="flex items-center">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${currentStep >= step ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground'}`}>
            {step}
          </div>
          {step < 4 && (
            <div className={`w-12 h-1 transition-colors ${currentStep > step ? 'bg-primary' : 'bg-secondary'}`} />
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-secondary-light">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-transparent to-transparent" />

      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Left Side - Branding */}
          <div className="hidden lg:block">
            <div className="space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center justify-center lg:justify-start gap-3 mb-8">
                <div className="h-14 w-14 rounded-2xl bg-gradient-primary flex items-center justify-center shadow-glow">
                  <Heart className="h-8 w-8 text-primary-foreground" />
                </div>
                <span className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                  MedFlow
                </span>
              </div>

              <h1 className="text-4xl lg:text-5xl font-bold text-foreground leading-tight">
                Your Complete Healthcare Companion
              </h1>

              <p className="text-lg text-muted-foreground">
                Join thousands of users managing their health journey with intelligent reminders, personalized diet plans, and comprehensive medical tracking.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-8">
                <div className="space-y-2">
                  <div className="h-12 w-12 rounded-xl bg-primary-light flex items-center justify-center">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">Verified & Secure</h3>
                  <p className="text-sm text-muted-foreground">Aadhaar verified secure platform</p>
                </div>
                <div className="space-y-2">
                  <div className="h-12 w-12 rounded-xl bg-secondary-light flex items-center justify-center">
                    <Calendar className="h-6 w-6 text-secondary" />
                  </div>
                  <h3 className="font-semibold text-foreground">Smart Reminders</h3>
                  <p className="text-sm text-muted-foreground">Never miss your medications</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Form */}
          <div className="w-full max-w-md mx-auto lg:mx-0">
            <div className="bg-card/95 backdrop-blur-xl rounded-2xl shadow-float border border-border/50 overflow-hidden">
              <div className="p-8 lg:p-10">
                <div className="text-center mb-6">
                  <div className="lg:hidden inline-flex items-center justify-center gap-2 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
                      <Heart className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                      MedFlow
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    {currentStep === 1 && "Create your account"}
                    {currentStep === 2 && "Aadhaar Verification"}
                    {currentStep === 3 && "OTP Verification"}
                    {currentStep === 4 && "Biometric Scan"}
                  </h2>
                  <p className="text-muted-foreground">
                    {currentStep === 1 && "Start your health journey today"}
                    {currentStep === 2 && "Enter your 12-digit Aadhaar number"}
                    {currentStep === 3 && `Enter the OTP sent to ${formData.mobile}`}
                    {currentStep === 4 && "Confirm your identity securely"}
                  </p>
                </div>

                {renderStepIndicators()}

                <form onSubmit={handleNextStep} className="space-y-5">
                  {currentStep === 1 && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="fullName" className="flex items-center gap-2 text-foreground">
                            <User className="h-4 w-4 text-primary" />
                            Full Name
                          </Label>
                          <Input
                            id="fullName"
                            required
                            value={formData.fullName}
                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                            placeholder="John Doe"
                            className="h-12 rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email" className="flex items-center gap-2 text-foreground">
                            <Mail className="h-4 w-4 text-primary" />
                            Email Address
                          </Label>
                          <Input
                            id="email"
                            type="email"
                            required
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="john@example.com"
                            className="h-12 rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="age" className="flex items-center gap-2 text-foreground">
                              <Calendar className="h-4 w-4 text-primary" />
                              Age
                            </Label>
                            <Input
                              id="age"
                              type="number"
                              required
                              min="1"
                              max="120"
                              value={formData.age}
                              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                              placeholder="25"
                              className="h-12 rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="bloodGroup" className="flex items-center gap-2 text-foreground">
                              <Droplets className="h-4 w-4 text-primary" />
                              Blood Group
                            </Label>
                            <Select
                              value={formData.bloodGroup}
                              onValueChange={(value) => setFormData({ ...formData, bloodGroup: value })}
                            >
                              <SelectTrigger id="bloodGroup" className="h-12 rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors">
                                <SelectValue placeholder="Select" />
                              </SelectTrigger>
                              <SelectContent className="rounded-xl">
                                {bloodGroups.map((group) => (
                                  <SelectItem key={group} value={group} className="rounded-lg">
                                    {group}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="mobile" className="flex items-center gap-2 text-foreground">
                            <Phone className="h-4 w-4 text-primary" />
                            Mobile Number
                          </Label>
                          <Input
                            id="mobile"
                            type="tel"
                            required
                            value={formData.mobile}
                            onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                            placeholder="9876543210"
                            className="h-12 rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="password" className="flex items-center gap-2 text-foreground">
                              <Lock className="h-4 w-4 text-primary" />
                              Password
                            </Label>
                            <Input
                              id="password"
                              type="password"
                              required
                              minLength={6}
                              value={formData.password}
                              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                              placeholder="••••••••"
                              className="h-12 rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="confirmPassword" className="flex items-center gap-2 text-foreground">
                              <Lock className="h-4 w-4 text-primary" />
                              Confirm
                            </Label>
                            <Input
                              id="confirmPassword"
                              type="password"
                              required
                              minLength={6}
                              value={formData.confirmPassword}
                              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                              placeholder="••••••••"
                              className="h-12 rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {currentStep === 2 && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="aadhaar" className="flex items-center gap-2 text-foreground text-lg">
                          <ShieldCheck className="h-5 w-5 text-primary" />
                          Aadhaar Number
                        </Label>
                        <Input
                          id="aadhaar"
                          required
                          maxLength={12}
                          value={formData.aadhaarNumber}
                          onChange={(e) => setFormData({ ...formData, aadhaarNumber: e.target.value })}
                          placeholder="XXXX XXXX XXXX"
                          className="h-14 text-center text-xl tracking-widest rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors"
                        />
                        <p className="text-xs text-muted-foreground text-center mt-2">
                          Your data is securely encrypted and used only for verification purposes.
                        </p>
                      </div>
                    </div>
                  )}

                  {currentStep === 3 && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300 space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="otp" className="flex items-center gap-2 text-foreground text-lg">
                          <Lock className="h-5 w-5 text-primary" />
                          Enter 6-digit OTP
                        </Label>
                        <Input
                          id="otp"
                          required
                          maxLength={6}
                          value={formData.otp}
                          onChange={(e) => setFormData({ ...formData, otp: e.target.value })}
                          placeholder="------"
                          className="h-14 text-center text-2xl tracking-[1em] rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors font-mono"
                        />
                        <p className="text-sm text-primary text-center mt-2 cursor-pointer hover:underline">
                          Resend OTP
                        </p>
                      </div>
                    </div>
                  )}

                  {currentStep === 4 && (
                    <div className="animate-in fade-in slide-in-from-right-4 duration-300 flex flex-col items-center justify-center py-8 space-y-8">
                      {!scanComplete ? (
                        <div className="relative">
                          <div className={`absolute inset-0 rounded-full ${isScanning ? 'bg-primary/20 animate-ping' : ''}`} />
                          <button
                            type="button"
                            onClick={handleBiometricScan}
                            disabled={isScanning}
                            className={`relative h-32 w-32 rounded-full flex items-center justify-center border-4 transition-all duration-500
                              ${isScanning ? 'border-primary shadow-[0_0_30px_rgba(var(--primary),0.5)]' : 'border-muted hover:border-primary/50'}
                              ${isScanning ? 'scale-105' : 'hover:scale-105'}`}
                          >
                            {isScanning ? (
                              <ScanFace className="h-16 w-16 text-primary animate-pulse" />
                            ) : (
                              <Fingerprint className="h-16 w-16 text-muted-foreground transition-colors group-hover:text-primary" />
                            )}
                          </button>
                        </div>
                      ) : (
                        <div className="h-32 w-32 rounded-full flex items-center justify-center bg-green-500/20 border-4 border-green-500 animate-in zoom-in duration-300">
                          <CheckCircle2 className="h-16 w-16 text-green-500" />
                        </div>
                      )}

                      <div className="text-center h-12">
                        <p className="text-lg font-medium text-foreground transition-all">
                          {!isScanning && !scanComplete && "Click to Scan Fingerprint / Face"}
                          {isScanning && <span className="flex items-center gap-2 text-primary"><Loader2 className="h-5 w-5 animate-spin" /> Scanning Biometrics...</span>}
                          {scanComplete && <span className="text-green-500 font-semibold">Verification Complete!</span>}
                        </p>
                      </div>
                    </div>
                  )}

                  {currentStep < 4 && (
                    <div className="flex gap-4 mt-8">
                      {currentStep > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setCurrentStep(prev => prev - 1)}
                          className="w-1/3 h-12 text-base font-semibold"
                        >
                          Back
                        </Button>
                      )}
                      <Button
                        type="submit"
                        className={`h-12 text-base font-semibold group ${currentStep > 1 ? 'w-2/3' : 'w-full'}`}
                        size="lg"
                      >
                        {currentStep === 1 ? 'Continue' : currentStep === 2 ? 'Send OTP' : 'Verify OTP'}
                        <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                      </Button>
                    </div>
                  )}
                </form>

                {currentStep === 1 && (
                  <div className="mt-8 text-center">
                    <p className="text-muted-foreground">
                      Already have an account?{' '}
                      <Link to="/login" className="text-primary font-semibold hover:text-primary-dark transition-colors">
                        Sign in
                      </Link>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}