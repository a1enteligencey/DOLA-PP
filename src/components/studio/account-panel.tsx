import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { LogOut, Save, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAccount } from "./account-context";

export function AccountPanel() {
  const { user } = useAccount();
  const [name, setName] = useState("");
  const [workspaceName, setWorkspaceName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!user) return;
    let active = true;
    void supabase.from("profiles").select("*").eq("id", user.id).single().then(async ({ data, error }) => {
      if (!active) return;
      if (error) { setError(error.message); return; }
      setName(data.display_name);
      const prefs = data.preferences;
      setWorkspaceName(prefs && typeof prefs === "object" && !Array.isArray(prefs) ? String(prefs["workspaceName"] || "") : "");
      if (data.avatar_path) {
        const result = await supabase.storage.from("studio-media").createSignedUrl(data.avatar_path, 3600);
        if (active && result.data) setAvatar(result.data.signedUrl);
      }
    });
    return () => { active = false; };
  }, [user?.id]);
  async function save(file?: File) {
    if (!user) return;
    setBusy(true); setError(""); setMessage("");
    let uploadedPath: string | null = null;
    try {
      if (file && !file.type.startsWith("image/")) throw new Error("Choose an image for your avatar.");
      if (file) {
        uploadedPath = `${user.id}/avatars/${crypto.randomUUID()}`;
        const uploaded = await supabase.storage.from("studio-media").upload(uploadedPath, file, { contentType: file.type });
        if (uploaded.error) throw uploaded.error;
      }
      const existing = await supabase.from("profiles").select("preferences,avatar_path").eq("id", user.id).single();
      if (existing.error) throw existing.error;
      const prefs = existing.data.preferences;
      const previous = prefs && typeof prefs === "object" && !Array.isArray(prefs) ? prefs : {};
      const result = await supabase.from("profiles").update({ display_name: name.trim(), preferences: { ...previous, workspaceName: workspaceName.trim() }, ...(uploadedPath ? { avatar_path: uploadedPath } : {}) }).eq("id", user.id);
      if (result.error) throw result.error;
      if (uploadedPath) {
        const url = await supabase.storage.from("studio-media").createSignedUrl(uploadedPath, 3600);
        setAvatar(url.data?.signedUrl || "");
        if (existing.data.avatar_path) await supabase.storage.from("studio-media").remove([existing.data.avatar_path]);
      }
      setMessage("Profile saved privately.");
    } catch (e) {
      if (uploadedPath) await supabase.storage.from("studio-media").remove([uploadedPath]);
      setError(e instanceof Error ? e.message : "Could not save your profile.");
    } finally { setBusy(false); }
  }
  return <section className="settings-section" aria-labelledby="account-heading">
    <h2 id="account-heading">Your account</h2>
    {!user ? <><p className="field-note mb-4">Local workspace · not signed in</p><Button asChild><Link to="/auth">Sign in</Link></Button></> : <>
      <p className="field-note mb-4">{user.email} · Private Cloud workspace</p>
      {avatar && <img src={avatar} alt="Your profile avatar" className="size-16 rounded-full object-cover mb-4" />}
      <div className="field"><label htmlFor="display-name">Display name</label><input id="display-name" className="form-input" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></div>
      <div className="field"><label htmlFor="account-workspace-name">Account workspace name</label><input id="account-workspace-name" className="form-input" maxLength={100} value={workspaceName} onChange={(e) => setWorkspaceName(e.target.value)} /></div>
      <div className="flex flex-wrap gap-3">
        <Button disabled={busy} onClick={() => void save()}><Save />Save profile</Button>
        <Button variant="outline" disabled={busy} asChild><label><Upload />Choose avatar<input type="file" className="sr-only" accept="image/*" aria-label="Choose profile avatar" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; if (f) void save(f); e.target.value = ""; }} /></label></Button>
        <Button variant="outline" disabled={busy} onClick={async () => { const result = await supabase.auth.signOut(); if (result.error) setError(result.error.message); }}><LogOut />Sign out</Button>
      </div>
    </>}
    <p role="status" className="field-note">{message}</p>{error && <p role="alert" className="error-message">{error}</p>}
  </section>;
}