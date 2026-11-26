"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { ShieldAlert, LogIn, Loader2 } from "lucide-react";
import { useToast } from "@/components/providers/Providers";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const callbackUrl = searchParams.get("callbackUrl") || "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password.");
        showToast("Invalid email or password.", "error");
        setLoading(false);
        return;
      }

      showToast("Signed in successfully!", "success");

      // Fetch session to route based on role when no explicit callbackUrl
      if (callbackUrl) {
        router.push(callbackUrl);
      } else {
        const sessionRes = await fetch("/api/auth/session");
        const sessionData = await sessionRes.json();
        const role = sessionData?.user?.role;
        if (role === "OPERATOR" || role === "ADMIN") {
          router.push("/dashboard");
        } else {
          router.push("/my-requests");
        }
      }
      router.refresh();
    } catch {
      setError("Failed to sign in. Please try again.");
      showToast("Failed to sign in.", "error");
      setLoading(false);
    }
  }

  function fillDemo(demoEmail: string, demoPass: string) {
    setEmail(demoEmail);
    setPassword(demoPass);
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <div className="text-center mb-6">
            <div className="mx-auto w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 to-red-600 text-white flex items-center justify-center mb-3 shadow-sm">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Sign In to FloodGuard</h1>
            <p className="text-sm text-slate-600 mt-1">
              Access your citizen requests or operator command dashboard
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 px-4 text-sm transition-colors"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-600">
            New citizen needing assistance?{" "}
            <Link href="/register" className="font-semibold text-red-600 hover:underline">
              Create Citizen Account
            </Link>
          </p>
        </div>

        {/* Quick Demo Credentials Helper */}
        <div className="bg-slate-100 rounded-xl border border-slate-200 p-4 text-xs text-slate-600 space-y-2">
          <p className="font-semibold text-slate-800">Demo Quick-Fill (after seeding):</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("admin@floodguard.com", "Admin@123")}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-left"
            >
              <span className="font-semibold text-purple-700 block">Admin</span>
              <span className="truncate block">admin@floodguard.com</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo("operator1@floodguard.com", "Operator@123")}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-left"
            >
              <span className="font-semibold text-blue-700 block">Operator</span>
              <span className="truncate block">operator1@floodguard.com</span>
            </button>
            <button
              type="button"
              onClick={() => fillDemo("citizen1@floodguard.com", "Citizen@123")}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-400 text-left"
            >
              <span className="font-semibold text-slate-700 block">Citizen</span>
              <span className="truncate block">citizen1@floodguard.com</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-slate-500 text-sm">
          Loading sign-in form...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
