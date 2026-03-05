import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { isAuthenticated } from "@/utils/auth";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import PatientHistory from "./pages/PatientHistory";
import PrescriptionReader from "./pages/PrescriptionReader";
import MedicineReminders from "./pages/MedicineReminders";
import Chatbot from "./pages/Chatbot";
import Settings from "./pages/Settings";
import BackupRestore from "./pages/BackupRestore";
import NotFound from "./pages/NotFound";
import { DietPlan } from "./pages/DietPlan";
import InsuranceSchemes from "./pages/InsuranceSchemes";
import Hospitals from "./pages/Hospitals";
import AadhaarDetails from "./pages/AadhaarDetails";

const queryClient = new QueryClient();

// Protected Route wrapper
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  return isAuthenticated() ? <>{children}</> : <Navigate to="/login" />;
};

import DiseaseAlerts from "./pages/DiseaseAlerts";

// Placeholder components for remaining pages
const DigiLocker = () => <div className="p-8">DigiLocker Integration coming soon</div>;
const AarogyaSetu = () => <div className="p-8">Aarogya Setu Integration coming soon</div>;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/patient-history" element={<ProtectedRoute><PatientHistory /></ProtectedRoute>} />
          <Route path="/prescription-reader" element={<ProtectedRoute><PrescriptionReader /></ProtectedRoute>} />
          <Route path="/medicine-reminders" element={<ProtectedRoute><MedicineReminders /></ProtectedRoute>} />
          <Route path="/disease-alerts" element={<ProtectedRoute><DiseaseAlerts /></ProtectedRoute>} />
          <Route path="/diet-plan" element={<ProtectedRoute><DietPlan /></ProtectedRoute>} />
          <Route path="/hospitals" element={<ProtectedRoute><Hospitals /></ProtectedRoute>} />
          <Route path="/insurance-schemes" element={<ProtectedRoute><InsuranceSchemes /></ProtectedRoute>} />
          <Route path="/chatbot" element={<ProtectedRoute><Chatbot /></ProtectedRoute>} />
          <Route path="/digilocker" element={<ProtectedRoute><DigiLocker /></ProtectedRoute>} />
          <Route path="/aadhaar-details" element={<ProtectedRoute><AadhaarDetails /></ProtectedRoute>} />
          <Route path="/aarogya-setu" element={<ProtectedRoute><AarogyaSetu /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
          <Route path="/backup-restore" element={<ProtectedRoute><BackupRestore /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
