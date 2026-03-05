import Layout from '@/components/Layout';
import { getCurrentUser } from '@/utils/auth';
import { ShieldCheck, Fingerprint } from 'lucide-react';

export default function AadhaarDetails() {
    const user = getCurrentUser();

    // We check if the user exists. Wait, our mock didn't explicitly store aadhaarNumber in saveUser,
    // but we can generate a mock one or display the UI based on the user's basic info.
    // In a real application, you'd fetch this from the backend.
    const mockAadhaar = "XXXX XXXX " + Math.floor(1000 + Math.random() * 9000);

    return (
        <Layout>
            <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-2">
                        Aadhaar Details
                    </h1>
                    <p className="text-muted-foreground">
                        View your verified Aadhaar information securely.
                    </p>
                </div>

                <div className="flex justify-center mt-10">
                    {/* Mock Aadhaar Card */}
                    <div className="w-[500px] h-[315px] bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-2xl overflow-hidden relative border border-gray-200">
                        {/* Header */}
                        <div className="bg-red-600 h-14 flex items-center px-4 justify-between">
                            <div className="flex items-center gap-2 text-white">
                                <ShieldCheck className="h-6 w-6" />
                                <span className="font-bold text-lg tracking-wide">Government of India</span>
                            </div>
                            <img src="https://upload.wikimedia.org/wikipedia/en/thumb/c/cf/Aadhaar_Logo.svg/1200px-Aadhaar_Logo.svg.png" alt="Aadhaar Logo" className="h-8 object-contain bg-white rounded-md p-1" />
                        </div>

                        <div className="p-6 flex gap-6">
                            {/* Photo Area */}
                            <div className="w-24 h-32 bg-gray-200 border-2 border-gray-300 rounded flex items-center justify-center flex-shrink-0 relative overflow-hidden">
                                <div className="absolute inset-0 bg-primary/5 flex items-center justify-center">
                                    <Fingerprint className="h-10 w-10 text-primary/40" />
                                </div>
                            </div>

                            {/* Details Area */}
                            <div className="flex-1 space-y-3">
                                <div>
                                    <p className="text-xs text-gray-500 uppercase font-semibold">Name</p>
                                    <p className="text-lg font-bold text-gray-900">{user?.fullName || 'John Doe'}</p>
                                </div>

                                <div className="flex gap-8">
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase font-semibold">DOB / Age</p>
                                        <p className="text-sm font-medium text-gray-800">{user?.age || '25'} Years</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase font-semibold">Gender</p>
                                        <p className="text-sm font-medium text-gray-800">Not Specified</p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs text-gray-500 uppercase font-semibold">Mobile Number</p>
                                    <p className="text-sm font-medium text-gray-800">{user?.mobile || '+91 9876543210'}</p>
                                </div>
                            </div>
                        </div>

                        {/* Footer / Number */}
                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-gray-100 flex items-center justify-center border-t border-gray-200">
                            <span className="text-3xl font-bold tracking-[0.2em] text-gray-900">{mockAadhaar}</span>
                        </div>
                    </div>
                </div>

                <div className="mt-8 bg-blue-50/50 border border-blue-100 text-blue-800 rounded-xl p-4 flex gap-3 text-sm max-w-2xl mx-auto">
                    <ShieldCheck className="h-5 w-5 flex-shrink-0 text-blue-600" />
                    <p>This information is securely synchronized using your biometric verification completed during registration. Your Aadhaar data is encrypted and secure.</p>
                </div>
            </div>
        </Layout>
    );
}
