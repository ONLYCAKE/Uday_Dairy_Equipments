"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { broadcastAdminSignIn } from "@/components/admin/AdminCrossTabSync";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let ch: BroadcastChannel | null = null;
    function handleSignIn() {
      router.replace("/admin");
      router.refresh();
    }
    if (typeof BroadcastChannel !== "undefined") {
      ch = new BroadcastChannel("uday_admin_sync");
      ch.onmessage = (e) => {
        if (e.data?.type === "SIGN_IN") handleSignIn();
      };
    }
    function onStorage(e: StorageEvent) {
      if (e.key === "uday_admin_signin") handleSignIn();
    }
    window.addEventListener("storage", onStorage);
    return () => {
      ch?.close();
      window.removeEventListener("storage", onStorage);
    };
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password.");
        return;
      }

      broadcastAdminSignIn();
      router.push("/admin");
      router.refresh();
    } catch {
      setError("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#143449] via-[#1b4661] to-[#16745C] px-4">
      <div className="w-full max-w-md bg-white/95 backdrop-blur-sm border border-[#DCE4E2] rounded-2xl p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-[#153548]">Admin Sign In</h1>
        <p className="text-sm text-[#52646C] mt-1">
          Uday Dairy Equipments — Private Management Portal
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 p-3 rounded-lg bg-[#A82D35]/10 border border-[#A82D35] text-[#A82D35] text-sm flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-sm font-medium text-[#172B36] mb-1">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-[#788C91] text-sm"
            />
          </div>

          <div>
            <label htmlFor="admin-pass" className="block text-sm font-medium text-[#172B36] mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-pass"
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-[#788C91] text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#52646C] hover:text-[#153548]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 rounded-lg bg-[#153548] hover:bg-[#115E49] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
