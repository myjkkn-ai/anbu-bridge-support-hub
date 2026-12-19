import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { z } from "zod";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { getErrorMessage } from "@/lib/errors";
import { clearGuestMode } from "@/lib/guest-session";
import { ArrowLeft, Eye, EyeOff, HandHeart, Heart, Loader2, ShieldCheck, Users } from "lucide-react";

type AuthMode = "login" | "signup";
type OAuthProvider = "google" | "lovable";

const getSafeRedirectPath = (search: string) => {
  const requestedPath = new URLSearchParams(search).get("redirect");
  return requestedPath?.startsWith("/") && !requestedPath.startsWith("//") ? requestedPath : null;
};

const signUpSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name").max(100, "Name is too long"),
  email: z.string().trim().email("Enter a valid email address").max(255, "Email is too long"),
  phone: z.string().trim().max(25, "Mobile number is too long").regex(/^[0-9+()\-\s]*$/, "Enter a valid mobile number"),
  password: z.string().min(8, "Use at least 8 characters for your password").max(128, "Password is too long"),
  confirmPassword: z.string(),
  agreedToTerms: z.literal(true, { errorMap: () => ({ message: "Please agree to the Terms and Conditions" }) }),
}).refine((values) => values.password === values.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const { t } = useLanguage();
  const isAdminLogin = location.pathname === "/admin-login";
  const redirectPath = isAdminLogin ? "/admin-access" : getSafeRedirectPath(location.search);
  const [mode, setMode] = useState<AuthMode>(location.pathname === "/signup" ? "signup" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [oauthProvider, setOauthProvider] = useState<OAuthProvider | null>(null);
  const [forgotMode, setForgotMode] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);

  useEffect(() => {
    setMode(location.pathname === "/signup" && !isAdminLogin ? "signup" : "login");
    setForgotMode(false);
    setVerificationPending(false);
  }, [isAdminLogin, location.pathname]);

  useEffect(() => {
    if (window.location.pathname === "/") return;

    const checkAndRedirect = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      if (!user.email_confirmed_at) {
        setEmail(user.email ?? "");
        setVerificationPending(true);
        await supabase.auth.signOut();
        return;
      }
      clearGuestMode();
      if (redirectPath) {
        navigate(redirectPath, { replace: true });
        return;
      }
      const { data: roleData } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      navigate(roleData ? "/admin" : "/donor-dashboard", { replace: true });
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session?.user) return;
      void (async () => {
        if (event === "SIGNED_IN" && session.user.email_confirmed_at) {
          await supabase.functions.invoke("record-login-activity", { body: {} });
        }
        await checkAndRedirect();
      })();
    });
    void checkAndRedirect();
    return () => subscription.unsubscribe();
  }, [navigate, redirectPath]);

  const handleOAuthLogin = async (provider: OAuthProvider) => {
    setOauthProvider(provider);
    try {
      const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: `${window.location.origin}${isAdminLogin ? "/admin-login" : "/login"}${location.search}` });
      if (result.error) throw result.error;
      clearGuestMode();
    } catch (error: unknown) {
      toast({ title: t("login.error"), description: getErrorMessage(error, t("login.error")), variant: "destructive" });
      setOauthProvider(null);
    }
  };

  const handleForgotPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    const checkedEmail = z.string().trim().email("Enter a valid email address").safeParse(email);
    if (!checkedEmail.success) {
      toast({ title: t("login.error"), description: checkedEmail.error.issues[0].message, variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(checkedEmail.data, { redirectTo: `${window.location.origin}/reset-password` });
      if (error) throw error;
      toast({ title: t("reset.emailSent"), description: t("reset.emailSentDesc") });
      setForgotMode(false);
    } catch (error: unknown) {
      toast({ title: t("login.error"), description: getErrorMessage(error, t("login.error")), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    const checkedEmail = z.string().trim().email("Enter a valid email address").safeParse(email);
    if (!checkedEmail.success) {
      toast({ title: t("login.error"), description: checkedEmail.error.issues[0].message, variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.resend({ type: "signup", email: checkedEmail.data, options: { emailRedirectTo: `${window.location.origin}/login${location.search}` } });
      if (error) throw error;
      toast({ title: "Verification email sent", description: "Check your inbox and follow the secure link to activate your account." });
    } catch (error: unknown) {
      toast({ title: t("login.error"), description: getErrorMessage(error, t("login.error")), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    setIsLoading(true);
    try {
      if (mode === "login") {
        const checkedLogin = z.object({ email: z.string().email("Enter a valid email address"), password: z.string().min(1, "Enter your password") }).safeParse({ email: normalizedEmail, password });
        if (!checkedLogin.success) throw new Error(checkedLogin.error.issues[0].message);
        const { error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
        if (error) throw error;
        clearGuestMode();
        toast({ title: t("login.welcomeBack"), description: t("login.loginSuccess") });
      } else {
        const checkedSignUp = signUpSchema.safeParse({ fullName, email: normalizedEmail, phone, password, confirmPassword, agreedToTerms });
        if (!checkedSignUp.success) throw new Error(checkedSignUp.error.issues[0].message);
        const { error } = await supabase.auth.signUp({
          email: checkedSignUp.data.email,
          password: checkedSignUp.data.password,
          options: {
            data: { full_name: checkedSignUp.data.fullName, phone: checkedSignUp.data.phone || null },
            emailRedirectTo: `${window.location.origin}/login${location.search}`,
          },
        });
        if (error) throw error;
        setVerificationPending(true);
        toast({ title: t("login.signupSuccess"), description: t("login.checkEmail") });
      }
    } catch (error: unknown) {
      toast({ title: t("login.error"), description: getErrorMessage(error, t("login.error")), variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  if (verificationPending) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4"><div className="w-full max-w-md bg-card rounded-2xl border border-border p-6 shadow-card text-center">
        <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4"><ShieldCheck className="w-7 h-7" /></div>
        <h1 className="text-xl font-bold text-foreground">Verify your email</h1><p className="text-sm text-muted-foreground mt-2">We sent a verification link to <strong className="text-foreground">{email}</strong>. Open it to activate your account.</p>
        <Button variant="hero" className="w-full mt-6" onClick={handleResendVerification} disabled={isLoading}>{isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className="w-4 h-4" />} Resend Verification Email</Button>
        <button type="button" className="text-sm text-primary hover:underline mt-4" onClick={() => { setVerificationPending(false); navigate(`/login${location.search}`); }}>Back to Login</button>
      </div></div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col"><div className="flex-1 flex items-center justify-center p-4 sm:p-6"><div className="w-full max-w-md">
      <div className="text-center mb-6 sm:mb-8"><div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full gradient-hero flex items-center justify-center mx-auto mb-3 sm:mb-4 shadow-glow">{isAdminLogin ? <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-primary-foreground" /> : <Heart className="w-7 h-7 sm:w-8 sm:h-8 text-primary-foreground" />}</div>{isAdminLogin && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Private area</p>}<h1 className="text-xl sm:text-2xl font-bold text-foreground">{isAdminLogin ? "Administrator sign in" : mode === "login" ? t("login.title") : t("login.signupTitle")}</h1><p className="text-sm text-muted-foreground mt-1.5">{isAdminLogin ? "Sign in with your authorised administrator account." : t("login.subtitle")}</p></div>
      {mode === "signup" && <div className="flex flex-wrap gap-2 justify-center mb-5"><span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium"><HandHeart className="w-3.5 h-3.5" /> {t("login.featureDonate")}</span><span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-secondary/10 text-secondary text-xs font-medium"><Users className="w-3.5 h-3.5" /> {t("login.featureVolunteer")}</span></div>}
      <div className="bg-card rounded-2xl border border-border p-5 sm:p-6 shadow-card">
        {forgotMode ? <form onSubmit={handleForgotPassword} className="space-y-4"><p className="text-sm text-muted-foreground">{t("reset.forgotDesc")}</p><div><label htmlFor="reset-email" className="block text-sm font-medium text-foreground mb-1.5">{t("login.email")}</label><Input id="reset-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required className="h-11" /></div><Button type="submit" variant="hero" size="lg" className="w-full h-12" disabled={isLoading}>{isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Heart className="w-5 h-5" />}{isLoading ? t("login.loading") : t("reset.sendLink")}</Button><div className="text-center"><button type="button" onClick={() => setForgotMode(false)} className="text-sm text-primary hover:underline">{t("reset.backToLogin")}</button></div></form> : <>
          <div className="space-y-3 mb-4"><Button type="button" variant="outline" size="lg" className="w-full h-12 gap-[10px] font-medium bg-white border-[#747775] text-[#1f1f1f] hover:bg-[#f8fafd]" onClick={() => void handleOAuthLogin("google")} disabled={oauthProvider !== null}>{oauthProvider === "google" ? <Loader2 className="w-[18px] h-[18px] animate-spin" /> : <svg aria-hidden="true" className="w-[18px] h-[18px]" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>}Continue with Google</Button><Button type="button" variant="outline" size="lg" className="w-full h-12 gap-3 font-medium" onClick={() => void handleOAuthLogin("lovable")} disabled={oauthProvider !== null}>{oauthProvider === "lovable" ? <Loader2 className="w-[18px] h-[18px] animate-spin" /> : <LovableMark className="w-[18px] h-[18px]" />}Continue with Lovable</Button></div>
          <div className="relative mb-4"><div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div><div className="relative flex justify-center text-xs"><span className="bg-card px-3 text-muted-foreground">{t("login.orEmail")}</span></div></div>
          <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">{mode === "signup" && <><div><label htmlFor="full-name" className="block text-sm font-medium text-foreground mb-1.5">{t("login.name")}</label><Input id="full-name" value={fullName} onChange={(event) => setFullName(event.target.value)} placeholder={t("login.namePlaceholder")} required maxLength={100} className="h-11" /></div><div><label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1.5">Mobile Number <span className="text-muted-foreground font-normal">(optional)</span></label><Input id="phone" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" placeholder="+91 98765 43210" maxLength={25} className="h-11" /></div></>}<div><label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">{t("login.email")}</label><Input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required className="h-11" /></div><div><label htmlFor="password" className="block text-sm font-medium text-foreground mb-1.5">{t("login.password")}</label><div className="relative"><Input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" required minLength={mode === "signup" ? 8 : undefined} className="pr-12 h-11" /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1">{showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div>{mode === "login" && <button type="button" onClick={() => setForgotMode(true)} className="text-xs text-primary hover:underline mt-1.5">{t("reset.forgotLink")}</button>}</div>{mode === "signup" && <><div><label htmlFor="confirm-password" className="block text-sm font-medium text-foreground mb-1.5">Confirm Password *</label><div className="relative"><Input id="confirm-password" type={showConfirmPassword ? "text" : "password"} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="••••••••" required minLength={8} className="pr-12 h-11" /><button type="button" aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"} onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1">{showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button></div></div><label className="flex items-start gap-2.5 text-sm text-muted-foreground cursor-pointer"><Checkbox checked={agreedToTerms} onCheckedChange={(checked) => setAgreedToTerms(checked === true)} aria-label="Agree to Terms and Conditions" /><span>I agree to the Terms and Conditions</span></label></>}{mode === "login" && <label className="flex items-center gap-2.5 text-sm text-muted-foreground cursor-pointer"><Checkbox checked={rememberMe} onCheckedChange={(checked) => setRememberMe(checked === true)} aria-label="Remember me" /><span>Remember me on this device</span></label>}<Button type="submit" variant="hero" size="lg" className="w-full h-12" disabled={isLoading}>{isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Heart className="w-5 h-5" />}{isLoading ? t("login.loading") : mode === "login" ? t("login.loginBtn") : "Create Account"}</Button></form>
          <div className="mt-3 flex flex-col items-center gap-2">{isAdminLogin ? <button type="button" onClick={() => navigate("/login")} className="text-sm text-primary hover:underline">User sign in</button> : <><button type="button" onClick={() => { const nextMode: AuthMode = mode === "login" ? "signup" : "login"; setMode(nextMode); setForgotMode(false); navigate(`${nextMode === "signup" ? "/signup" : "/login"}${location.search}`); }} className="text-sm text-primary hover:underline">{mode === "login" ? t("login.noAccount") : t("login.hasAccount")}</button>{mode === "login" && <button type="button" onClick={() => navigate("/admin-login")} className="text-sm text-muted-foreground hover:text-primary hover:underline">Administrator sign in</button>}</>}</div>
        </>}
      </div>
      <div className="text-center mt-5"><button type="button" onClick={() => navigate("/")} className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1.5 transition-colors"><ArrowLeft className="w-4 h-4" /> {t("login.backHome")}</button></div>
    </div></div></div>
  );
};

export default Login;
