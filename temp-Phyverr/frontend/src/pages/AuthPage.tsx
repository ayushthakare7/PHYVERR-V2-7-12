import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Sparkles, UserRound, Smartphone } from "lucide-react";
import { loginRequest, registerRequest, resendEmailOtpRequest, verifyEmailRequest, verifyPhoneRequest } from "../api/auth";
import { useAuth } from "../context/AuthContext";
import { getApiErrorMessage } from "../lib/api";
import { getPendingRegistration, savePendingRegistration } from "../lib/authSession";

type AuthMode = "sign-in" | "register" | "verify-email" | "verify-phone";

export default function AuthPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signIn, isAuthenticated } = useAuth();
  const returnTo = (location.state as { returnTo?: string } | null)?.returnTo;
  const destination = returnTo && returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  const [mode, setMode] = useState<AuthMode>(location.pathname.replace("/", "") as AuthMode);
  const pending = getPendingRegistration();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState(pending?.email || "");
  const [phone, setPhone] = useState(pending?.phone || "");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const nextMode = location.pathname.replace("/", "") as AuthMode;
    setMode(["sign-in", "register", "verify-email", "verify-phone"].includes(nextMode) ? nextMode : "sign-in");
    setError("");
    setMessage("");
    const saved = getPendingRegistration();
    if (saved) {
      setEmail((current) => current || saved.email);
      setPhone((current) => current || saved.phone);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (isAuthenticated && mode !== "verify-email" && mode !== "verify-phone") {
      navigate(destination, { replace: true });
    }
  }, [isAuthenticated, mode, navigate]);

  const go = (next: AuthMode) => {
    setError("");
    setMessage("");
    navigate(next === "sign-in" ? "/sign-in" : `/${next}`);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "sign-in") {
        const result = await loginRequest(identifier.trim(), password);
        signIn(result.user, { accessToken: result.accessToken, refreshToken: result.refreshToken });
        navigate("/", { replace: true });
      } else if (mode === "register") {
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = phone.trim().replace(/[\s()-]/g, "");
        await registerRequest({ username: username.trim(), email: normalizedEmail, phone: normalizedPhone, password });
        savePendingRegistration(normalizedEmail, normalizedPhone);
        setEmail(normalizedEmail);
        setPhone(normalizedPhone);
        setOtp("");
        setMessage("We’ve sent an email verification code if your email delivery is configured. Check your inbox.");
        go("verify-email");
      } else if (mode === "verify-email") {
        const result = await verifyEmailRequest(email.trim().toLowerCase(), otp.trim());
        setMessage(result.emailVerified ? "Email verified. One more step to complete your account." : "Email verification is pending.");
        setOtp("");
        go("verify-phone");
      } else if (mode === "verify-phone") {
        const result = await verifyPhoneRequest(phone.trim().replace(/[\s()-]/g, ""), otp.trim());
        signIn(result.user, result.tokens);
        navigate("/", { replace: true });
      }
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const resendEmailCode = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await resendEmailOtpRequest(email.trim().toLowerCase());
      setMessage("If the account is eligible, a new verification code has been requested.");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setBusy(false);
    }
  };

  const isVerification = mode === "verify-email" || mode === "verify-phone";
  const heading = mode === "sign-in" ? "Welcome back." : mode === "register" ? "Make yourself at home." : mode === "verify-email" ? "Check your inbox." : "One last check.";
  const subtitle = mode === "sign-in"
    ? "Sign in to pick up where you left off."
    : mode === "register"
      ? "Create your free account. Good work starts with good people."
      : mode === "verify-email"
        ? `Enter the 6-digit code sent to ${email || "your email address"}.`
        : `Verify the phone number ${phone || "you registered"} to finish setting up your account.`;

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link to="/" className="auth-back"><ArrowLeft size={16} /> Back to exploring</Link>
        <div className="auth-story-content">
          <span className="auth-kicker"><Sparkles size={14} /> GOOD PEOPLE. GREAT WORK.</span>
          <h1>Good things<br />happen when<br /><em>people connect.</em></h1>
          <p>Find the right help, meet skilled people, and make everyday work a little easier.</p>
          <div className="auth-story-note"><ShieldCheck size={18} /><span><strong>Your account, your pace.</strong><small>Clear steps. No unnecessary fuss.</small></span></div>
        </div>
        <div className="auth-story-footer">PHYVERR <span>·</span> A place for skills, services, and people.</div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-wrap">
          <Link to="/" className="auth-wordmark"><span className="brand-mark"><Sparkles size={18} /></span><strong>PHYVERR<span>.</span></strong></Link>
          <div className="auth-heading"><span className="eyebrow">{isVerification ? "ACCOUNT VERIFICATION" : "YOUR PHYVERR ACCOUNT"}</span><h2>{heading}</h2><p>{subtitle}</p></div>

          {error && <div className="auth-alert auth-alert-error" role="alert">{error}</div>}
          {message && <div className="auth-alert auth-alert-success" role="status">{message}</div>}

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === "register" && <>
              <label htmlFor="username">Username</label>
              <div className="auth-input-wrap"><UserRound size={17} /><input id="username" autoComplete="username" minLength={3} maxLength={30} pattern="[A-Za-z0-9_]+" required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="Choose a username" /></div>
              <label htmlFor="phone">Mobile number</label>
              <div className="auth-input-wrap"><Smartphone size={17} /><input id="phone" type="tel" autoComplete="tel" inputMode="tel" pattern="\+?[1-9][0-9]{9,14}" required value={phone} onChange={(event) => setPhone(event.target.value.replace(/[\s()-]/g, ""))} placeholder="e.g. +919876543210" /></div>
              <small className="auth-field-help">Use your 10-digit number, or include +91.</small>
            </>}
            {(mode === "register" || mode === "verify-email") && <>
              <label htmlFor="email">Email address</label>
              <div className="auth-input-wrap"><Mail size={17} /><input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" readOnly={mode === "verify-email"} /></div>
            </>}
            {mode === "sign-in" && <>
              <label htmlFor="identifier">Email or username</label>
              <div className="auth-input-wrap"><UserRound size={17} /><input id="identifier" autoComplete="username" required value={identifier} onChange={(event) => setIdentifier(event.target.value)} placeholder="Your email or username" /></div>
            </>}
            {(mode === "sign-in" || mode === "register") && <>
              <label htmlFor="password">Password</label>
              <div className="auth-input-wrap"><LockKeyhole size={17} /><input id="password" type={showPassword ? "text" : "password"} autoComplete={mode === "sign-in" ? "current-password" : "new-password"} minLength={mode === "register" ? 8 : undefined} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
              {mode === "register" && <small className="auth-field-help">Include uppercase, lowercase, a number and a special character.</small>}
            </>}
            {isVerification && <>
              <label htmlFor="otp">6-digit verification code</label>
              <div className="auth-input-wrap auth-otp-wrap"><ShieldCheck size={17} /><input id="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} minLength={6} required value={otp} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" /></div>
              {mode === "verify-phone" && <div className="auth-dev-note"><strong>Development note</strong><span>The current backend does not send SMS yet. During local testing, check the backend terminal for the phone OTP. SMS delivery needs to be enabled before production.</span></div>}
            </>}
            <button className="button button-dark button-wide auth-submit" type="submit" disabled={busy}>
              {busy ? "Please wait…" : mode === "sign-in" ? "Sign in securely" : mode === "register" ? "Create my account" : mode === "verify-email" ? "Verify email" : "Verify phone & continue"}
              {!busy && <ArrowRight size={16} />}
            </button>
          </form>

          {mode === "verify-email" && <button className="auth-secondary-action" type="button" onClick={resendEmailCode} disabled={busy}>Didn't receive the code? Resend email code</button>}
          {mode === "verify-phone" && <button className="auth-secondary-action" type="button" onClick={() => go("sign-in")}>Continue to sign in instead</button>}

          {!isVerification && <div className="auth-switch">{mode === "sign-in" ? <>New to PHYVERR? <button onClick={() => go("register")}>Create an account</button></> : <>Already have an account? <button onClick={() => go("sign-in")}>Sign in</button></>}</div>}
          <p className="auth-legal">By continuing, you agree to use PHYVERR respectfully and keep your account details secure.</p>
        </div>
      </section>
    </main>
  );
}
