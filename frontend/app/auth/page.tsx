"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await apiFetch("/api/auth/" + mode, {
        method: "POST",
        body: JSON.stringify(mode === "register" ? { full_name: fullName, email, password } : { email, password }),
      });
      router.push("/");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="mx-auto max-w-md space-y-6 rounded-xl border bg-white p-6">
    <div><h1 className="text-2xl font-bold">{mode === "login" ? "Sign in" : "Create account"}</h1><p className="text-sm text-slate-500">Access your personal workspace.</p></div>
    {error && <p className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    <form onSubmit={submit} className="space-y-4">
      {mode === "register" && <input required minLength={2} value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full name" className="w-full rounded-md border px-3 py-2" />}
      <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="w-full rounded-md border px-3 py-2" />
      <input required type="password" minLength={mode === "register" ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full rounded-md border px-3 py-2" />
      <Button type="submit" disabled={submitting} className="w-full">{submitting ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</Button>
    </form>
    <button type="button" className="text-sm text-blue-600 hover:underline" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Need an account? Register" : "Already have an account? Sign in"}</button>
  </main>;
}
