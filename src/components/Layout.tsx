import { ReactNode } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  Home, User, FileText, Bell, MapPin, Apple,
  Building2, Shield, MessageSquare, Settings,
  LogOut, Menu, X, Activity, Calendar,
  FolderOpen, Database, Fingerprint
} from 'lucide-react';
import { clearSession, getCurrentUser } from '@/utils/auth';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: ReactNode;
}

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: Home },
  { path: '/profile', label: 'Profile', icon: User },
  { path: '/patient-history', label: 'Patient History', icon: FolderOpen },
  { path: '/prescription-reader', label: 'Prescription Reader', icon: FileText },
  { path: '/medicine-reminders', label: 'Medicine Reminders', icon: Bell },
  { path: '/disease-alerts', label: 'Disease Alerts', icon: MapPin },
  { path: '/diet-plan', label: 'Diet Plan', icon: Apple },
  { path: '/hospitals', label: 'Hospitals', icon: Building2 },
  { path: '/insurance-schemes', label: 'Insurance & Schemes', icon: Shield },
  { path: '/chatbot', label: 'Health Assistant', icon: MessageSquare },
  { path: '/digilocker', label: 'DigiLocker', icon: Database },
  { path: '/aadhaar-details', label: 'Aadhaar Card', icon: Fingerprint },
  { path: '/aarogya-setu', label: 'Aarogya Setu', icon: Activity },
  { path: '/settings', label: 'Settings', icon: Settings },
  { path: '/backup-restore', label: 'Backup/Restore', icon: Calendar },
];

export default function Layout({ children }: LayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    clearSession();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b z-40 px-4 flex items-center justify-between shadow-sm">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-muted rounded-lg transition-colors"
        >
          {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
        <div className="flex items-center gap-2">
          <Activity className="h-6 w-6 text-primary" />
          <span className="font-semibold text-lg">Arogya Sahayak</span>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={handleLogout}
          className="hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-5 w-5" />
        </Button>
      </header>

      {/* Sidebar */}
      <aside className={cn(
        "fixed left-0 top-0 h-full bg-card border-r w-64 transform transition-transform duration-300 z-30 shadow-lg",
        "lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        "lg:top-0 top-16"
      )}>
        <div className="p-4 border-b hidden lg:block">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-gradient-primary flex items-center justify-center">
              <Activity className="h-6 w-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="font-bold text-lg">Arogya Sahayak</h1>
              <p className="text-xs text-muted-foreground">आपका स्वास्थ्य साथी</p>
            </div>
          </div>
        </div>

        <div className="p-3 border-b">
          <div className="p-3 bg-primary-light rounded-lg">
            <p className="text-sm font-medium">Welcome back,</p>
            <p className="font-semibold">{user?.fullName || 'User'}</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg mb-1 transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "hover:bg-muted text-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t hidden lg:block">
          <Button
            variant="outline"
            className="w-full justify-start gap-3 hover:bg-destructive/10 hover:text-destructive hover:border-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className={cn(
        "transition-all duration-300",
        "lg:ml-64",
        "pt-16 lg:pt-0"
      )}>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}