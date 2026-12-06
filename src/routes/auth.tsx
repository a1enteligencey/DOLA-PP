import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/studio/shell";
import { useAccount } from "@/components/studio/account-context";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { studioHead } from "@/lib/studio/meta";

export const Route = createFileRoute("/auth")({ head: () => studioHead("Sign in", "Sign in to your private Independent AI Studio workspace."), component: AuthPage });
function AuthPage() {
  const { user } = useAccount();
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin");
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [message, setMessage] = useState("");
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setMessage("");
    try {
      const result = mode === "forgot"
        ? await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` })
        : mode === "signup" ? await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } })
        : await supabase.auth.signInWithPassword({ email, password });
      if (result.error) throw result.error;
      if (mode === "forgot") setMessage("If this email has an account, a reset link will arrive shortly.");
      if (mode === "signup") setMessage("Check your email and confirm your account before signing in.");
    } catch (e) { setError(e instanceof Error ? e.message : "Sign-in could not be completed."); }
    finally { setBusy(false); }
  }
  async function social(provider: "google" | "lovable") {
    setBusy(true); setError("");
    try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin }); if (result.error) throw result.error; }
    catch (e) { setError(e instanceof Error ? e.message : "Sign-in could not be completed."); }
    finally { setBusy(false); }
  }
  return <><PageHeading title={user ? "You're signed in" : mode === "signup" ? "Create your account" : mode === "forgot" ? "Reset your password" : "Welcome back"} description="Independent AI Studio" />
    <section className="settings-section max-w-md">
      {user ? <><p className="field-note mb-5">Your private workspace is ready.</p><Button asChild><Link to="/settings">Open account settings</Link></Button></> : <>
        {mode !== "forgot" && <div className="flex flex-col gap-3 mb-6">
          <Button variant="outline" className="google-sign-in" disabled={busy} onClick={() => void social("google")}><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google</Button>
          <Button variant="outline" disabled={busy} onClick={() => void social("lovable")}><LovableMark />Continue with Lovable</Button>
        </div>}
        <form onSubmit={(e) => void submit(e)}>
          <div className="field"><label htmlFor="account-email">Email</label><input id="account-email" className="form-input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          {mode !== "forgot" && <div className="field"><label htmlFor="account-password">Password</label><input id="account-password" className="form-input" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={mode === "signup" ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} /></div>}
          <Button className="w-full" disabled={busy} type="submit">{busy ? "Please wait…" : mode === "signup" ? "Create account" : mode === "forgot" ? "Send reset link" : "Sign in"}</Button>
        </form>
        <div className="flex flex-wrap gap-2 mt-4">
          <Button variant="ghost" disabled={busy} onClick={() => { setMode(mode === "signin" ? "signup" : "signin"); setError(""); setMessage(""); }}>{mode === "signin" ? "Create account" : "Back to sign in"}</Button>
          {mode === "signin" && <Button variant="ghost" disabled={busy} onClick={() => setMode("forgot")}>Forgot password?</Button>}
        </div>
      </>}
      <p role="status" className="field-note">{message}</p>{error && <p role="alert" className="error-message">{error}</p>}
    </section></>;
}