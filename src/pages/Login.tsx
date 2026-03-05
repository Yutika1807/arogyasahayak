import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { validateLogin, saveSession } from '@/utils/auth';
import { toast } from '@/hooks/use-toast';
import { Heart, LogIn, Mail, Lock, ArrowRight, Activity, Shield, Users } from 'lucide-react';

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const user = validateLogin(formData.email, formData.password);
    
    if (!user) {
      toast({
        title: 'Error',
        description: 'Invalid email or password',
        variant: 'destructive',
      });
      return;
    }

    saveSession(user);
    
    toast({
      title: 'Success',
      description: `Welcome back, ${user.fullName}!`,
    });
    
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light via-background to-secondary-light">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-secondary/20 via-transparent to-transparent" />
      
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-5xl grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          {/* Left Side - Form */}
          <div className="w-full max-w-md mx-auto lg:mx-0 lg:order-2">
            <div className="bg-card/95 backdrop-blur-xl rounded-2xl shadow-float border border-border/50 overflow-hidden">
              <div className="p-8 lg:p-10">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center gap-2 mb-4">
                    <div className="h-10 w-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
                      <Heart className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <span className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                      MedFlow
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">Welcome back</h2>
                  <p className="text-muted-foreground">Sign in to continue your health journey</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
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

                  <div className="space-y-2">
                    <Label htmlFor="password" className="flex items-center gap-2 text-foreground">
                      <Lock className="h-4 w-4 text-primary" />
                      Password
                    </Label>
                    <Input
                      id="password"
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      placeholder="••••••••"
                      className="h-12 rounded-xl border-input/50 bg-background/50 focus:bg-background transition-colors"
                    />
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="rounded border-input" />
                      <span className="text-muted-foreground">Remember me</span>
                    </label>
                    <Link to="#" className="text-primary hover:text-primary-dark transition-colors font-medium">
                      Forgot password?
                    </Link>
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full h-12 text-base font-semibold group"
                    size="lg"
                  >
                    Sign In
                    <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </Button>
                </form>

                <div className="mt-8 text-center">
                  <p className="text-muted-foreground">
                    Don't have an account?{' '}
                    <Link to="/register" className="text-primary font-semibold hover:text-primary-dark transition-colors">
                      Create one
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Branding */}
          <div className="hidden lg:block lg:order-1">
            <div className="space-y-6">
              <h1 className="text-4xl lg:text-5xl font-bold text-foreground leading-tight">
                Manage Your Health with Intelligence
              </h1>
              
              <p className="text-lg text-muted-foreground">
                Access your complete medical history, track medications, and get personalized health insights all in one secure platform.
              </p>
              
              <div className="space-y-4 pt-8">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary-light flex items-center justify-center flex-shrink-0">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Secure & Private</h3>
                    <p className="text-sm text-muted-foreground">Your health data is encrypted and protected with enterprise-grade security</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-secondary-light flex items-center justify-center flex-shrink-0">
                    <Activity className="h-6 w-6 text-secondary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Real-time Tracking</h3>
                    <p className="text-sm text-muted-foreground">Monitor your health metrics and get instant alerts for important updates</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-accent-light flex items-center justify-center flex-shrink-0">
                    <Users className="h-6 w-6 text-accent-dark" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Family Care</h3>
                    <p className="text-sm text-muted-foreground">Manage health records for your entire family in one convenient place</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}