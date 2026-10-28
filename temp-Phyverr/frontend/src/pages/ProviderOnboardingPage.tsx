import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, LoaderCircle, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { createProviderProfile, fetchProviderProfile, updateProviderProfile, type ProviderProfile } from "../api/provider";
import { getApiErrorMessage } from "../lib/api";

export default function ProviderOnboardingPage() {
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [profile, setProfile] = useState<ProviderProfile | null>(null);
  const [displayName, setDisplayName] = useState(user?.username || "");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [gender, setGender] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/sign-in", { replace: true, state: { returnTo: "/provider/onboarding" } });
      return;
    }

    let active = true;
    fetchProviderProfile()
      .then((current) => {
        if (!active) return;
        setProfile(current);
        setDisplayName(current.displayName || user?.username || "");
        setTitle(current.title || "");
        setBio(current.bio || "");
        setGender(current.gender || "");
      })
      .catch((requestError) => {
        if (!active) return;
        // A missing profile is the normal first-time onboarding state.
        if (!(requestError && typeof requestError === "object" && "response" in requestError &&
          (requestError as { response?: { status?: number } }).response?.status === 404)) {
          setError(getApiErrorMessage(requestError));
        }
      })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [isAuthenticated, navigate, user?.username]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    const input = { displayName: displayName.trim(), title: title.trim(), bio: bio.trim(), ...(gender ? { gender } : {}) };
    try {
      const saved = profile
        ? await updateProviderProfile(input)
        : await createProviderProfile(input);
      setProfile(saved);
      setMessage("Your provider profile has been saved.");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to exploring</Link>
        <div className="auth-story-content">
          <span className="auth-kicker"><Sparkles size={14} /> YOUR WORK. YOUR WAY.</span>
          <h1>Make your<br />skills easier<br /><em>to discover.</em></h1>
          <p>Start with a clear profile. You can review it and add your services as you go.</p>
          <div className="auth-story-note"><ShieldCheck size={18} /><span><strong>Your profile, your pace.</strong><small>You can update these details later.</small></span></div>
        </div>
        <div className="auth-story-footer">PHYVERR <span>·</span> A place for skills, services, and people.</div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <Link to="/" className="auth-wordmark"><span className="brand-mark"><Sparkles size={18} /></span><strong>PHYVERR<span>.</span></strong></Link>
          <div className="auth-heading"><span className="eyebrow">SERVICE PROVIDER</span><h2>{profile ? "Your provider profile." : "Let's set up your profile."}</h2><p>Tell clients who you are and what kind of work you do.</p></div>

          {loading ? <div className="catalogue-loading"><LoaderCircle size={22} className="spin-icon" /><span>Checking your provider profile…</span></div> : <>
            {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}
            {message && <div className="auth-alert auth-alert-success" role="status">{message}</div>}
            <form className="auth-form" onSubmit={handleSubmit}>
              <label htmlFor="provider-display-name">Display name</label>
              <input id="provider-display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} minLength={2} maxLength={80} required placeholder="How clients should know you" />
              <label htmlFor="provider-title">Professional title</label>
              <input id="provider-title" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} placeholder="e.g. UI/UX Designer, Electrician, Tutor" />
              <label htmlFor="provider-bio">About you</label>
              <textarea id="provider-bio" value={bio} onChange={(event) => setBio(event.target.value)} maxLength={2000} rows={4} placeholder="Share your skills, services, and what clients can expect." />
              <label htmlFor="provider-gender">Gender (optional)</label>
              <select id="provider-gender" value={gender} onChange={(event) => setGender(event.target.value)}>
                <option value="">Prefer not to say</option>
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
              <button className="button button-primary button-wide" type="submit" disabled={saving}>
                {saving ? <LoaderCircle size={16} className="spin-icon" /> : <CheckCircle2 size={16} />}
                {saving ? "Saving profile…" : profile ? "Save changes" : "Create provider profile"}
                {!saving && <ArrowRight size={16} />}
              </button>
            </form>
            {profile && <div className="auth-alert auth-alert-success"><ShieldCheck size={16} /> Profile saved. KYC verification is a separate step before you can publish services.</div>}
            <button type="button" className="text-link" onClick={() => navigate("/")}>Return to exploring <ArrowRight size={15} /></button>
          </>}
        </div>
      </section>
    </main>
  );
}
