import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { PageHeading } from "@/components/studio/shell";
import { useAccount } from "@/components/studio/account-context";
import { supabase } from "@/integrations/supabase/client";
import { studioHead } from "@/lib/studio/meta";
export const Route = createFileRoute("/reset-password")({ head: () => studioHead("New password", "Securely reset your Independent AI Studio password."), component: ResetPassword });
function ResetPassword() {
  const { recovery, user } = useAccount();
  const [fromLink, setFromLink] = useState(false); const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [done, setDone] = useState(false);
  useEffect(() => { setFromLink(new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery"); }, []);
  const allowed = Boolean(user && (recovery || fromLink));
  return <><PageHeading title="Choose a new password" description="Independent AI Studio" /><section className="settings-section max-w-md">
    {done ? <><p role="status" className="field-note mb-4">Your password has been updated.</p><Button asChild><Link to="/settings">Return to your account</Link></Button></> : allowed ? <form onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setError("");
      const result = await supabase.auth.updateUser({ password });
      if (result.error) setError(result.error.message); else setDone(true);
      setBusy(false);
    }}><div className="field"><label htmlFor="new-password">New password</label><input id="new-password" type="password" autoComplete="new-password" minLength={8} required className="form-input" value={password} onChange={(e) => setPassword(e.target.value)} /></div><Button type="submit" disabled={busy}>Update password</Button></form> : <><p className="field-note mb-4">Open the password-reset link from your email.</p><Button asChild variant="outline"><Link to="/auth">Request a reset link</Link></Button></>}
    {error && <p role="alert" className="error-message">{error}</p>}
  </section></>;
}