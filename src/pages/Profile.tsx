import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { ArrowLeft, Calendar, Camera, Loader2, LogOut, Mail, Pencil, Phone, ShieldCheck, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { getErrorMessage } from "@/lib/errors";

const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Enter at least 2 characters").max(100, "Name is too long"),
  phone: z.string().trim().max(25, "Mobile number is too long").regex(/^[0-9+()\-\s]*$/, "Enter a valid mobile number"),
});

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");

  const profileQuery = useQuery({
    queryKey: ["current-profile"],
    queryFn: async () => {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Please sign in to view your profile.");
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("user_id, full_name, phone, avatar_url, account_type, created_at")
        .eq("user_id", user.id)
        .maybeSingle();
      if (profileError) throw profileError;
      return { user, profile };
    },
  });

  useEffect(() => {
    if (profileQuery.data) {
      setFullName(profileQuery.data.profile?.full_name || profileQuery.data.user.user_metadata?.full_name || "");
      setPhone(profileQuery.data.profile?.phone || profileQuery.data.user.user_metadata?.phone || "");
    }
  }, [profileQuery.data]);

  const saveProfile = useMutation({
    mutationFn: async () => {
      const values = profileSchema.parse({ fullName, phone });
      const user = profileQuery.data?.user;
      if (!user) throw new Error("Please sign in again.");
      const { error: profileError } = await supabase
        .from("profiles")
        .update({ full_name: values.fullName, phone: values.phone || null })
        .eq("user_id", user.id);
      if (profileError) throw profileError;
      const { error: authError } = await supabase.auth.updateUser({ data: { full_name: values.fullName, phone: values.phone || null } });
      if (authError) throw authError;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["current-profile"] });
      setIsEditing(false);
      toast({ title: "Profile updated", description: "Your profile details were saved securely." });
    },
    onError: (error) => toast({ title: "Could not update profile", description: getErrorMessage(error, "Please try again."), variant: "destructive" }),
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (profileQuery.isLoading) return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  if (profileQuery.isError || !profileQuery.data) {
    return <div className="min-h-screen bg-background flex items-center justify-center p-4"><div className="max-w-sm text-center bg-card rounded-2xl border border-border p-6 shadow-card"><ShieldCheck className="w-10 h-10 text-primary mx-auto mb-3" /><h1 className="text-xl font-bold text-foreground">Sign in required</h1><p className="text-sm text-muted-foreground mt-2">Please sign in with a verified account to view your profile.</p><Button className="mt-5" onClick={() => navigate("/login")}>Go to Login</Button></div></div>;
  }

  const { user, profile } = profileQuery.data;
  const displayName = profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Member";
  const avatarUrl = profile?.avatar_url || user.user_metadata?.avatar_url || user.user_metadata?.picture;
  const accountType = profile?.account_type || "email";
  const createdAt = profile?.created_at || user.created_at;

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6"><main className="max-w-2xl mx-auto pt-4 sm:pt-10">
      <Button variant="ghost" onClick={() => navigate("/donor-dashboard")} className="mb-5"><ArrowLeft className="w-4 h-4" /> Back to Dashboard</Button>
      <section className="bg-card rounded-2xl border border-border shadow-card overflow-hidden">
        <div className="bg-primary/10 border-b border-border p-6 sm:p-8 text-center"><div className="w-20 h-20 rounded-full bg-primary text-primary-foreground overflow-hidden flex items-center justify-center mx-auto ring-4 ring-background shadow-soft">{avatarUrl ? <img src={avatarUrl} alt="Profile" referrerPolicy="no-referrer" className="w-full h-full object-cover" /> : <UserRound className="w-9 h-9" />}</div><h1 className="mt-4 text-2xl font-bold text-foreground">{displayName}</h1><p className="text-sm text-muted-foreground mt-1">Your secure Helping Hearts profile</p></div>
        <div className="p-5 sm:p-7">{isEditing ? <form onSubmit={(event) => { event.preventDefault(); saveProfile.mutate(); }} className="space-y-4"><div><label htmlFor="profile-name" className="block text-sm font-medium text-foreground mb-1.5">Full Name</label><Input id="profile-name" value={fullName} onChange={(event) => setFullName(event.target.value)} required maxLength={100} /></div><div><label htmlFor="profile-phone" className="block text-sm font-medium text-foreground mb-1.5">Mobile Number</label><Input id="profile-phone" value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" maxLength={25} placeholder="Optional" /></div><div className="flex gap-3 pt-2"><Button type="submit" variant="hero" disabled={saveProfile.isPending}>{saveProfile.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Pencil className="w-4 h-4" />} Save Changes</Button><Button type="button" variant="outline" onClick={() => setIsEditing(false)} disabled={saveProfile.isPending}>Cancel</Button></div></form> : <><dl className="space-y-4 text-sm"><div className="flex items-start gap-3"><Mail className="w-5 h-5 text-primary shrink-0 mt-0.5" /><div><dt className="text-muted-foreground">Email Address</dt><dd className="font-medium text-foreground break-all">{user.email}</dd></div></div><div className="flex items-start gap-3"><Phone className="w-5 h-5 text-primary shrink-0 mt-0.5" /><div><dt className="text-muted-foreground">Mobile Number</dt><dd className="font-medium text-foreground">{profile?.phone || "Not added"}</dd></div></div><div className="flex items-start gap-3"><Camera className="w-5 h-5 text-primary shrink-0 mt-0.5" /><div><dt className="text-muted-foreground">Account Type</dt><dd className="font-medium text-foreground capitalize">{accountType}</dd></div></div><div className="flex items-start gap-3"><Calendar className="w-5 h-5 text-primary shrink-0 mt-0.5" /><div><dt className="text-muted-foreground">Account Created</dt><dd className="font-medium text-foreground">{new Date(createdAt).toLocaleDateString()}</dd></div></div></dl><Button variant="hero" className="w-full mt-7" onClick={() => setIsEditing(true)}><Pencil className="w-4 h-4" /> Edit Profile</Button></>}</div>
      </section><Button variant="outline" className="mt-5" onClick={handleLogout}><LogOut className="w-4 h-4" /> Logout</Button>
    </main></div>
  );
};

export default Profile;