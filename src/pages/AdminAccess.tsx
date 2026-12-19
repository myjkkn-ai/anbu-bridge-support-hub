import { FormEvent, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Loader2, LockKeyhole, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const ADMIN_ACCESS_STORAGE_KEY = "helping-hearts-admin-access";

export const getAdminAccessGrant = () => sessionStorage.getItem(ADMIN_ACCESS_STORAGE_KEY);
export const clearAdminAccessGrant = () => sessionStorage.removeItem(ADMIN_ACCESS_STORAGE_KEY);

const AdminAccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const requestedPath = new URLSearchParams(location.search).get("redirect");
  const destination = requestedPath?.startsWith("/") && !requestedPath.startsWith("//") ? requestedPath : "/admin";

  useEffect(() => {
    const checkExistingAccess = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user?.email_confirmed_at) {
        navigate("/login?redirect=%2Fadmin-access", { replace: true });
        return;
      }
      if (getAdminAccessGrant() === user.id) {
        navigate(destination, { replace: true });
        return;
      }
      setIsChecking(false);
    };
    void checkExistingAccess();
  }, [destination, navigate]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!password) return;
    setIsSubmitting(true);

    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email_confirmed_at) {
      navigate("/login?redirect=%2Fadmin-access", { replace: true });
      return;
    }

    const { data, error } = await supabase.functions.invoke("verify-admin-panel-password", { body: { password } });
    setIsSubmitting(false);

    if (error || !data?.verified) {
      setPassword("");
      toast({ title: "Access denied", description: "The administrator password is incorrect or this account is not authorised.", variant: "destructive" });
      return;
    }

    sessionStorage.setItem(ADMIN_ACCESS_STORAGE_KEY, user.id);
    navigate(destination, { replace: true });
  };

  if (isChecking) {
    return <main className="min-h-screen bg-background flex items-center justify-center" aria-label="Checking administrator access"><Loader2 className="h-7 w-7 animate-spin text-primary" /></main>;
  }

  return (
    <main className="min-h-screen bg-background px-4 py-12 flex items-center justify-center">
      <section className="w-full max-w-md rounded-3xl border border-border bg-card p-6 shadow-card sm:p-8">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary"><ShieldCheck className="h-7 w-7" /></div>
        <p className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-primary">Private area</p>
        <h1 className="mt-2 text-center text-2xl font-bold text-foreground">Administrator access</h1>
        <p className="mt-3 text-center text-sm leading-6 text-muted-foreground">Enter the administrator password to open the private panel.</p>
        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="admin-panel-password">Administrator password</Label>
            <div className="relative">
              <Input id="admin-panel-password" value={password} onChange={(event) => setPassword(event.target.value)} type={showPassword ? "text" : "password"} autoComplete="current-password" required disabled={isSubmitting} className="h-12 pr-12" />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground hover:text-foreground" aria-label={showPassword ? "Hide password" : "Show password"}>
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LockKeyhole className="mr-2 h-4 w-4" />}
            {isSubmitting ? "Checking access..." : "Open administrator panel"}
          </Button>
        </form>
        <Link to="/" className="mt-6 block text-center text-sm text-muted-foreground hover:text-primary">Return to home</Link>
      </section>
    </main>
  );
};

export default AdminAccess;
