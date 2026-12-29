import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { SafeGoogleLoginButton } from "@/components/common/SafeGoogleLoginButton";
import { Loader2 } from "lucide-react";

import { isGoogleAuthConfigured } from "@/utils/googleAuth";
import { isValidMobileNumber, sanitizeMobileNumber } from "@/utils/validation";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const LoginModal = ({ isOpen, onClose, onSuccess }: LoginModalProps) => {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  const { loginUser, signupUser, loginWithGoogle } = useAuth();

  const resetForm = () => {
    setName("");
    setPhone("");
    setEmail("");
    setPassword("");
    setMode("login");
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (mode === "signup" && !name)) {
      toast.error("Please fill all required fields");
      return;
    }
    if (mode === "signup" && !isValidMobileNumber(phone, false)) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }
    
    setIsLoading(true);
    let res;
    if (mode === "login") {
      res = await loginUser(email.trim(), password, "user");
    } else {
      res = await signupUser(email.trim(), password, name.trim(), "user", phone.trim());
    }
    setIsLoading(false);
    
    if (res.success) {
      toast.success(mode === "login" ? "Login successful!" : "Account created successfully!");
      resetForm();
      onClose();
      onSuccess();
    } else {
      toast.error(res.message || "Authentication failed");
    }
  };

  const handleGoogleToken = async (accessToken: string) => {
    try {
        const socialRes = await loginWithGoogle(accessToken, "user");
        if (socialRes.success) {
          toast.success("Google Login successful!");
          resetForm();
          onClose();
          onSuccess();
        } else {
          toast.error(socialRes.message || "Google Login failed on server.");
        }
    } catch (error) {
        toast.error("Google Login failed.");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
        if (!open) {
            resetForm();
            onClose();
        }
    }}>
      <DialogContent className="sm:max-w-md rounded-[2rem] p-6 md:p-8 border-2 border-orange-100 shadow-2xl">
        <DialogHeader className="mb-4">
          <DialogTitle className="font-display text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 text-center">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </DialogTitle>
          <DialogDescription className="text-center text-stone-500 font-medium">
            {mode === "login" 
              ? "Enter your details to proceed with your booking."
              : "Sign up to quickly complete your checkout."}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleAuth} className="space-y-5">
          {mode === "signup" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="name" className="text-stone-700 font-bold">Full Name</Label>
                <Input 
                  id="name" 
                  placeholder="John Doe" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="signup-modal-phone" className="text-stone-700 font-bold">Mobile Number</Label>
                <Input 
                  id="signup-modal-phone" 
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="10-digit mobile number" 
                  value={phone}
                  onChange={(e) => setPhone(sanitizeMobileNumber(e.target.value))}
                  className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all"
                />
              </div>
            </>
          )}
          
          <div className="space-y-2">
            <Label htmlFor="email" className="text-stone-700 font-bold">Email</Label>
            <Input 
              id="email" 
              type="email" 
              placeholder="Enter your email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-stone-700 font-bold">Password</Label>
            <Input 
              id="password" 
              type="password" 
              placeholder="Enter your password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all"
            />
          </div>
          <Button type="submit" className="w-full h-14 rounded-xl text-lg font-bold bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white shadow-xl shadow-orange-500/30 transition-all hover:-translate-y-1" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
            {mode === "login" ? "Login" : "Sign Up"}
          </Button>
        </form>

        {isGoogleAuthConfigured && (
          <>
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-stone-200" />
              </div>
              <div className="relative flex justify-center text-xs font-bold uppercase tracking-wider">
                <span className="bg-white px-3 text-stone-400">Or continue with</span>
              </div>
            </div>

            <div className="flex justify-center w-full">
              <SafeGoogleLoginButton variant="outline" className="w-full h-14 rounded-xl flex items-center justify-center gap-3 border-stone-200 hover:bg-stone-50 transition-colors font-bold text-stone-700" onToken={handleGoogleToken} onUnavailable={toast.error}>
                <svg className="w-6 h-6" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Google
              </SafeGoogleLoginButton>
            </div>
          </>
        )}

        <div className="text-center mt-6 text-stone-600 font-medium">
          {mode === "login" ? (
            <>
              Don't have an account?{" "}
              <button 
                type="button"
                onClick={() => setMode("signup")}
                className="text-orange-600 font-bold hover:underline"
              >
                Create account
              </button>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <button 
                type="button"
                onClick={() => setMode("login")}
                className="text-orange-600 font-bold hover:underline"
              >
                Login
              </button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
