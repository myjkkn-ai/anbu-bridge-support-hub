import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import type { User as AuthUser } from "@supabase/supabase-js";
import {
  Heart, LogOut, Home, User, History, Package, AlertTriangle,
  Loader2, RefreshCw, Calendar, Phone, Mail,
} from "lucide-react";

interface Donation {
  id: string; donation_type: string; amount: number | null; items_description: string | null;
  status: string; notes: string | null; created_at: string; orphanage_id: string | null; need_id: string | null;
}
interface UrgentNeed {
  id: string; title: string; description: string; category: string; quantity_needed: number;
  quantity_fulfilled: number; priority: string; status: string; created_at: string; orphanage_id: string;
}
interface FacilityRequest {
  id: string; module_key: string; request_type: string; category: string; details: string; status: string; admin_notes: string; created_at: string;
}

const priorityColors: Record<string, string> = {
  critical: "bg-destructive/10 text-destructive border-destructive/30",
  high: "bg-orange-100 text-orange-800 border-orange-300",
  medium: "bg-yellow-100 text-yellow-800 border-yellow-300",
  low: "bg-green-100 text-green-800 border-green-300",
};
const statusColors: Record<string, string> = {
  pledged: "bg-yellow-100 text-yellow-800", confirmed: "bg-blue-100 text-blue-800",
  delivered: "bg-green-100 text-green-800", cancelled: "bg-red-100 text-red-800",
};

const DonorDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [urgentNeeds, setUrgentNeeds] = useState<UrgentNeed[]>([]);
  const [facilityRequests, setFacilityRequests] = useState<FacilityRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "history" | "needs" | "requests">("overview");

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate("/login"); return; }
      setUser(session.user);
      fetchData(session.user.id);
    };
    checkAuth();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      if (!session) navigate("/login");
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchData = async (userId: string) => {
    setIsLoading(true);
    const [donationsRes, needsRes, requestsRes] = await Promise.all([
      supabase.from("donations").select("*").eq("donor_user_id", userId).order("created_at", { ascending: false }),
      supabase.from("urgent_needs").select("*").eq("status", "active").order("created_at", { ascending: false }),
      supabase.from("facility_requests").select("id,module_key,request_type,category,details,status,admin_notes,created_at").eq("requester_id", userId).order("created_at", { ascending: false }),
    ]);
    setDonations(donationsRes.data || []);
    setUrgentNeeds(needsRes.data || []);
    setFacilityRequests(requestsRes.data || []);
    setIsLoading(false);
  };

  const handleFulfillNeed = async (need: UrgentNeed) => {
    if (!user) return;
    const { error } = await supabase.from("donations").insert({
      donor_name: user.user_metadata?.full_name || user.email,
      donor_phone: user.user_metadata?.phone || "",
      donor_email: user.email,
      donor_user_id: user.id,
      donation_type: need.category,
      items_description: need.title,
      need_id: need.id,
      orphanage_id: need.orphanage_id,
      status: "pledged",
    });
    if (!error) {
      toast({ title: t("donor.pledgeSuccess"), description: t("donor.pledgeSuccessDesc") });
      fetchData(user.id);
    }
  };

  const handleLogout = async () => { await supabase.auth.signOut(); navigate("/"); };
  const formatDate = (s: string) => new Date(s).toLocaleDateString("ta-IN", { year: "numeric", month: "short", day: "numeric" });
  const totalDonations = donations.length;
  const confirmedDonations = donations.filter(d => d.status === "confirmed" || d.status === "delivered").length;

  if (!user) return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-3 sm:px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full gradient-hero flex items-center justify-center shadow-soft">
                <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-bold text-foreground text-sm">{t("donor.dashboard.title")}</h1>
                <p className="text-xs text-muted-foreground truncate max-w-[150px]">{user.user_metadata?.full_name || user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate("/")}>
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">{t("donor.dashboard.home")}</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate("/profile")}>
                <User className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">Profile</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">{t("donor.dashboard.logout")}</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 max-w-4xl">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mb-4 sm:mb-6">
          <div className="bg-card rounded-xl border border-border p-3 sm:p-4 text-center">
            <p className="text-xl sm:text-2xl font-bold text-primary">{totalDonations}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{t("donor.dashboard.totalDonations")}</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-3 sm:p-4 text-center">
            <p className="text-xl sm:text-2xl font-bold text-secondary">{confirmedDonations}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{t("donor.dashboard.confirmed")}</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-3 sm:p-4 text-center">
            <p className="text-xl sm:text-2xl font-bold text-accent">{urgentNeeds.length}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground">{t("donor.dashboard.urgentNeeds")}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1.5 sm:gap-2 mb-4 sm:mb-6">
          {[
            { key: "overview" as const, icon: User, label: t("donor.dashboard.tabOverview") },
            { key: "history" as const, icon: History, label: t("donor.dashboard.tabHistory") },
            { key: "needs" as const, icon: AlertTriangle, label: t("donor.dashboard.tabNeeds") },
            { key: "requests" as const, icon: Package, label: "My Requests" },
          ].map((tab) => (
            <Button key={tab.key} variant={activeTab === tab.key ? "default" : "outline"} size="sm" onClick={() => setActiveTab(tab.key)} className="flex-1 text-xs sm:text-sm h-9 sm:h-10">
              <tab.icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 mr-1" /> <span className="truncate">{tab.label}</span>
            </Button>
          ))}
          <Button variant="outline" size="sm" onClick={() => user && fetchData(user.id)} disabled={isLoading} className="w-9 sm:w-10 h-9 sm:h-10 p-0">
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" /></div>
        ) : (
          <>
            {activeTab === "overview" && (
              <div className="space-y-3 sm:space-y-4">
                <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
                  <h3 className="font-semibold text-foreground mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                    <User className="w-4 h-4 sm:w-5 sm:h-5 text-primary" /> {t("donor.dashboard.profile")}
                  </h3>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground"><Mail className="w-4 h-4 shrink-0" /> <span className="truncate">{user.email}</span></div>
                    {user.user_metadata?.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground"><Phone className="w-4 h-4 shrink-0" /> {user.user_metadata.phone}</div>
                    )}
                    <div className="flex items-center gap-2 text-muted-foreground"><Calendar className="w-4 h-4 shrink-0" /> {t("donor.dashboard.memberSince")} {formatDate(user.created_at)}</div>
                  </div>
                </div>

                <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-4 sm:p-6">
                  <h3 className="font-semibold text-foreground mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                    <History className="w-4 h-4 sm:w-5 sm:h-5 text-primary" /> {t("donor.dashboard.recentDonations")}
                  </h3>
                  {donations.length === 0 ? (
                    <p className="text-muted-foreground text-sm text-center py-4">{t("donor.dashboard.noDonations")}</p>
                  ) : (
                    <div className="space-y-2">
                      {donations.slice(0, 5).map((d) => (
                        <div key={d.id} className="flex items-center justify-between p-2.5 sm:p-3 bg-muted/30 rounded-xl gap-2">
                          <div className="min-w-0">
                            <p className="font-medium text-foreground text-xs sm:text-sm truncate">{d.donation_type}</p>
                            <p className="text-[10px] sm:text-xs text-muted-foreground">{formatDate(d.created_at)}</p>
                          </div>
                          <span className={`px-2 py-0.5 text-[10px] sm:text-xs rounded-full shrink-0 ${statusColors[d.status] || "bg-muted text-muted-foreground"}`}>
                            {t(`donor.status.${d.status}`)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "history" && (
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
                <div className="p-3 sm:p-4 border-b border-border">
                  <h3 className="font-semibold text-foreground text-sm sm:text-base">{t("donor.dashboard.donationHistory")}</h3>
                </div>
                {donations.length === 0 ? (
                  <div className="p-8 text-center"><Package className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">{t("donor.dashboard.noDonations")}</p></div>
                ) : (
                  <div className="divide-y divide-border">
                    {donations.map((d) => (
                      <div key={d.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <span className="font-medium text-foreground text-xs sm:text-sm">{d.donation_type}</span>
                              <span className={`px-2 py-0.5 text-[10px] sm:text-xs rounded-full ${statusColors[d.status]}`}>{t(`donor.status.${d.status}`)}</span>
                            </div>
                            {d.items_description && <p className="text-[10px] sm:text-xs text-muted-foreground">{d.items_description}</p>}
                            {d.amount && <p className="text-sm font-medium text-primary mt-0.5">₹{d.amount}</p>}
                          </div>
                          <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">{formatDate(d.created_at)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "requests" && (
              <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
                <div className="p-3 sm:p-4 border-b border-border">
                  <h3 className="font-semibold text-foreground text-sm sm:text-base">My Facility Requests</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Only you and administrators can view these requests.</p>
                </div>
                {facilityRequests.length === 0 ? (
                  <div className="p-8 text-center"><Package className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">No facility requests yet.</p></div>
                ) : (
                  <div className="divide-y divide-border">{facilityRequests.map((request) => (
                    <div key={request.id} className="p-3 sm:p-4">
                      <div className="flex items-start justify-between gap-3"><div><p className="font-medium text-foreground text-sm capitalize">{request.module_key.replace(/-/g, " ")} · {request.request_type}</p><p className="mt-1 text-xs text-muted-foreground">{request.category || "General request"}</p></div><span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{request.status.replace(/_/g, " ")}</span></div>
                      {request.details && <p className="mt-2 text-sm text-muted-foreground">{request.details}</p>}
                      {request.admin_notes && <p className="mt-2 rounded-lg bg-muted/50 p-2 text-xs text-foreground"><strong>Administrator update:</strong> {request.admin_notes}</p>}
                      <p className="mt-2 text-[10px] text-muted-foreground">{formatDate(request.created_at)}</p>
                    </div>
                  ))}</div>
                )}
              </div>
            )}

            {activeTab === "needs" && (
              <div className="space-y-3 sm:space-y-4">
                <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-3 sm:p-4">
                  <h3 className="font-semibold text-foreground mb-1 text-sm sm:text-base">{t("donor.dashboard.urgentNeedsTitle")}</h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">{t("donor.dashboard.urgentNeedsDesc")}</p>
                </div>
                {urgentNeeds.length === 0 ? (
                  <div className="bg-card rounded-xl sm:rounded-2xl border border-border p-8 text-center">
                    <AlertTriangle className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">{t("donor.dashboard.noNeeds")}</p>
                  </div>
                ) : (
                  urgentNeeds.map((need) => (
                    <div key={need.id} className="bg-card rounded-xl sm:rounded-2xl border border-border p-3 sm:p-4">
                      <div className="flex items-start justify-between gap-2 mb-2 sm:mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-semibold text-foreground text-sm">{need.title}</h4>
                            <span className={`px-2 py-0.5 text-[10px] sm:text-xs rounded-full ${priorityColors[need.priority]}`}>
                              {t(`donor.priority.${need.priority}`)}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-muted-foreground">{need.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-muted-foreground">{t("donor.dashboard.fulfilled")}: {need.quantity_fulfilled}/{need.quantity_needed}</span>
                        <Button size="sm" variant="hero" onClick={() => handleFulfillNeed(need)} className="h-8 text-xs">
                          <Heart className="w-3.5 h-3.5 mr-1" /> {t("donor.dashboard.fulfillBtn")}
                        </Button>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5 sm:h-2">
                        <div className="bg-primary rounded-full h-1.5 sm:h-2 transition-all" style={{ width: `${Math.min((need.quantity_fulfilled / need.quantity_needed) * 100, 100)}%` }} />
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default DonorDashboard;
