"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Lock, Phone, MapPin, User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { OTPInput } from "@/components/ui/input-otp";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);

  // step 1 fields
  const [email, setEmail]                   = useState("");
  const [password, setPassword]             = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [username, setUsername]             = useState("");
  const [phone, setPhone]                   = useState("");
  const [location, setLocation]             = useState("");
  const [town, setTown]                     = useState("");
  const [region, setRegion]                 = useState("");

  // step 2
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp]         = useState("");
  const [error, setError]     = useState("");

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      setOtpSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error: otpError } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: "email",
      });

      if (otpError) throw otpError;

      const userId = data.user?.id;
      if (!userId) throw new Error("Could not get user ID after verification");

      // upsert profile into users table
      const { error: profileError } = await supabase
        .from("users")
        .upsert({
          id:           userId,
          email,
          username,
          phone_number: phone,
          Location:     location,
          town,
          region,
          is_admin:     false,
        }, { onConflict: "id" });

      if (profileError) throw profileError;

      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh flex items-center justify-center py-10">
      <Card className="w-full max-w-sm border-none">
        <CardHeader>
          <CardTitle className="text-3xl font-bold">Create Account</CardTitle>
        </CardHeader>

        <CardContent>
          {!otpSent ? (
            <form onSubmit={handleSendOTP} className="flex flex-col gap-4">

              {/* Full Name / Username */}
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  placeholder="Full name / Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="pl-10 h-12 text-base"
                />
              </div>

              {/* Email */}
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="pl-10 h-12 text-base"
                />
              </div>

              {/* Phone */}
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  type="tel"
                  placeholder="Phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="pl-10 h-12 text-base"
                />
              </div>

              {/* Location */}
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  placeholder="Location (e.g. East Legon, Accra)"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="pl-10 h-12 text-base"
                />
              </div>

              {/* Town */}
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  placeholder="Town"
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  className="pl-10 h-12 text-base"
                />
              </div>

              {/* Region */}
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  placeholder="Region (e.g. Greater Accra)"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="pl-10 h-12 text-base"
                />
              </div>

              {/* Password */}
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="pl-10 h-12 text-base"
                />
              </div>

              {/* Confirm Password */}
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground h-5 w-5" />
                <Input
                  type="password"
                  placeholder="Confirm Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="pl-10 h-12 text-base"
                />
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              <Button type="submit" disabled={loading} className="w-full h-12 text-base font-medium">
                {loading ? "Sending..." : "Continue"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="flex flex-col gap-5">
              <p className="text-sm text-muted-foreground">
                We sent a 6-digit code to {email}. Please check your inbox.
              </p>

              <OTPInput value={otp} onChange={setOtp} length={6} />

              {error && <p className="text-sm text-red-500">{error}</p>}

              <Button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="w-full h-12 text-base font-medium"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={() => { setOtpSent(false); setOtp(""); setError(""); }}
                className="w-full"
              >
                Use different email
              </Button>
            </form>
          )}
        </CardContent>

        <CardFooter className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-primary hover:underline ml-1">
            Sign In
          </Link>
        </CardFooter>
      </Card>
    </main>
  );
}