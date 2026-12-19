import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { clearAdminAccessGrant } from "./AdminAccess";
import {
  helpApplicationStatusColors,
  helpApplicationStatusLabels,
  helpApplicationStatuses,
  isHelpApplicationStatus,
  manualHelpApplicationStatusOptions,
  type HelpApplicationStatus,
  type ManualHelpApplicationStatus,
} from "@/lib/help-application-status";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Shield, LogOut, Mail, Phone, User, Calendar, MessageSquare,
  Loader2, RefreshCw, Home, Search, Filter, Truck, Package,
  MapPin, UserPlus, Building2, AlertTriangle, Heart, Check, Image,
  X as XIcon, ChevronDown, ChevronUp, Bell, CheckCheck, MessageCircleHeart, Star, ClipboardList, LogIn,
} from "lucide-react";

interface ContactMessage {
  id: string; name: string; phone: string; email: string | null; message: string; created_at: string;
  service_key: string | null; application_details: unknown;
  application_status: string;
}
interface VisitorFeedback {
  id: string; name: string | null; email: string | null; rating: number; feedback: string; created_at: string;
}
interface VolunteerRegistration {
  id: string; name: string; phone: string; email: string | null; role: string; message: string | null; created_at: string;
}
interface CourierRequest {
  id: string; sender_name: string; sender_phone: string; pickup_address: string; item_type: string;
  quantity: number; delivery_address: string; receiver_name: string | null; receiver_phone: string | null;
  status: string; notes: string | null; otp_code: string | null; created_at: string; updated_at: string;
}
interface DeliveryPartner {
  id: string; name: string; phone: string; address: string | null; is_available: boolean; approval_status: string; user_id: string | null; created_at: string;
}
interface Orphanage {
  id: string; name: string; address: string; phone: string; email: string | null;
  description: string | null; contact_person: string; is_verified: boolean; verification_status: string; created_at: string;
}
interface UrgentNeed {
  id: string; orphanage_id: string; title: string; description: string; category: string;
  quantity_needed: number; quantity_fulfilled: number; priority: string; status: string; created_at: string;
}
interface DonationRecord {
  id: string; donor_name: string; donor_phone: string; donor_email: string | null;
  donor_address: string | null; donor_photo_path: string | null; family_photo_path: string | null; photo_consent: boolean;
  donation_type: string; amount: number | null; items_description: string | null; status: string; created_at: string;
}
interface AdminNotification {
  id: string; event_type: string; title: string; details: string | null; amount: number | null;
  source_id: string | null; created_at: string; read_at: string | null;
}
interface LoginActivity {
  id: string; email: string; full_name: string | null; provider: string; signed_in_at: string;
}

const statusLabels: Record<string, string> = {
  requested: "கோரப்பட்டது", accepted: "ஏற்றுக்கொள்ளப்பட்டது",
  picked_up: "எடுக்கப்பட்டது", out_for_delivery: "டெலிவரியில்", delivered: "வழங்கப்பட்டது",
};
const statusColors: Record<string, string> = {
  requested: "bg-yellow-100 text-yellow-800", accepted: "bg-blue-100 text-blue-800",
  picked_up: "bg-purple-100 text-purple-800", out_for_delivery: "bg-orange-100 text-orange-800",
  delivered: "bg-green-100 text-green-800",
};

type TabKey = "notifications" | "loginActivity" | "messages" | "helpApplications" | "feedback" | "volunteers" | "couriers" | "partners" | "orphanages" | "needs" | "donations";
type CourierStatus = "requested" | "accepted" | "picked_up" | "out_for_delivery" | "delivered";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [feedbackEntries, setFeedbackEntries] = useState<VisitorFeedback[]>([]);
  const [volunteers, setVolunteers] = useState<VolunteerRegistration[]>([]);
  const [courierRequests, setCourierRequests] = useState<CourierRequest[]>([]);
  const [deliveryPartners, setDeliveryPartners] = useState<DeliveryPartner[]>([]);
  const [orphanages, setOrphanages] = useState<Orphanage[]>([]);
  const [urgentNeeds, setUrgentNeeds] = useState<UrgentNeed[]>([]);
  const [donationRecords, setDonationRecords] = useState<DonationRecord[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [loginActivity, setLoginActivity] = useState<LoginActivity[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("notifications");
  const [showTabMenu, setShowTabMenu] = useState(false);

  const [messageSearch, setMessageSearch] = useState("");
  const [applicationSearch, setApplicationSearch] = useState("");
  const [applicationStatusFilter, setApplicationStatusFilter] = useState("all");
  const [updatingApplicationId, setUpdatingApplicationId] = useState<string | null>(null);
  const [feedbackSearch, setFeedbackSearch] = useState("");
  const [volunteerSearch, setVolunteerSearch] = useState("");
  const [courierSearch, setCourierSearch] = useState("");
  const [volunteerRoleFilter, setVolunteerRoleFilter] = useState("all");
  const [courierStatusFilter, setCourierStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  const filterByDate = (dateStr: string) => {
    if (dateFilter === "all") return true;
    const d = new Date(dateStr);
    const today = new Date();
    if (dateFilter === "today") return d.toDateString() === today.toDateString();
    if (dateFilter === "week") return d >= new Date(today.getTime() - 7 * 86400000);
    if (dateFilter === "month") return d >= new Date(today.getTime() - 30 * 86400000);
    return true;
  };

  const helpApplicationKeys = ["teaching", "cooking", "care", "counseling"];
  const helpApplications = messages.filter((message) => helpApplicationKeys.includes(message.service_key || "") && message.application_details);
  const filteredMessages = messages.filter((m) => {
    const s = messageSearch.toLowerCase();
    return !m.application_details && (m.name.toLowerCase().includes(s) || m.phone.includes(s) || m.email?.toLowerCase().includes(s) || m.message.toLowerCase().includes(s)) && filterByDate(m.created_at);
  });
  const filteredApplications = helpApplications.filter((application) => {
    const search = applicationSearch.toLowerCase();
    return (application.name.toLowerCase().includes(search) || application.phone.includes(search) || application.service_key?.includes(search)) &&
      (applicationStatusFilter === "all" || application.application_status === applicationStatusFilter) && filterByDate(application.created_at);
  });
  const filteredFeedback = feedbackEntries.filter((entry) => {
    const s = feedbackSearch.toLowerCase();
    return (entry.name?.toLowerCase().includes(s) || entry.email?.toLowerCase().includes(s) || entry.feedback.toLowerCase().includes(s)) && filterByDate(entry.created_at);
  });
  const filteredVolunteers = volunteers.filter((v) => {
    const s = volunteerSearch.toLowerCase();
    return (v.name.toLowerCase().includes(s) || v.phone.includes(s) || v.email?.toLowerCase().includes(s) || v.message?.toLowerCase().includes(s)) &&
      (volunteerRoleFilter === "all" || v.role === volunteerRoleFilter) && filterByDate(v.created_at);
  });
  const filteredCouriers = courierRequests.filter((c) => {
    const s = courierSearch.toLowerCase();
    return (c.sender_name.toLowerCase().includes(s) || c.sender_phone.includes(s) || c.delivery_address.toLowerCase().includes(s) || c.item_type.toLowerCase().includes(s)) &&
      (courierStatusFilter === "all" || c.status === courierStatusFilter) && filterByDate(c.created_at);
  });
  const uniqueRoles = [...new Set(volunteers.map((v) => v.role))];

  // This check runs once when the protected dashboard opens.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void checkAdminAndFetch(); }, []);

  const checkAdminAndFetch = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate("/login"); return; }
      const { data: roleData, error: roleError } = await supabase
        .from("user_roles").select("role").eq("user_id", session.user.id).eq("role", "admin").single();
      if (roleError || !roleData) {
        toast({ title: "அணுகல் மறுக்கப்பட்டது", description: "நீங்கள் நிர்வாகி அல்ல", variant: "destructive" });
        await supabase.auth.signOut();
        navigate("/login");
        return;
      }
      setIsAdmin(true);
      fetchAll();
    } catch (error) { console.error("Error checking admin:", error); navigate("/login"); }
  };

  const fetchAll = () => {
    fetchNotifications(); fetchLoginActivity(); fetchMessages(); fetchFeedback(); fetchVolunteers(); fetchCouriers(); fetchPartners(); fetchOrphanages(); fetchNeeds(); fetchDonations();
  };

  const fetchNotifications = async () => {
    const { data } = await supabase.from("admin_notifications").select("*").order("created_at", { ascending: false }).limit(100);
    setNotifications(data || []);
  };

  const fetchLoginActivity = async () => {
    const { data, error } = await supabase.functions.invoke("admin-portal", { body: { action: "list_login_activity" } });
    if (!error && data?.activity) setLoginActivity(data.activity);
  };

  const fetchMessages = async () => {
    setIsLoading(true);
    const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    if (!error) setMessages(data || []);
    setIsLoading(false);
  };
  const fetchFeedback = async () => {
    const { data } = await supabase.from("visitor_feedback").select("*").order("created_at", { ascending: false });
    setFeedbackEntries(data || []);
  };
  const fetchVolunteers = async () => {
    const { data } = await supabase.from("volunteer_registrations").select("*").order("created_at", { ascending: false });
    setVolunteers(data || []);
  };
  const fetchCouriers = async () => {
    const { data } = await supabase.from("courier_requests").select("*").order("created_at", { ascending: false });
    setCourierRequests(data || []);
  };
  const fetchPartners = async () => {
    const { data } = await supabase.from("delivery_partners").select("*").order("created_at", { ascending: false });
    setDeliveryPartners(data || []);
  };
  const fetchOrphanages = async () => {
    const { data } = await supabase.from("orphanages").select("*").order("created_at", { ascending: false });
    setOrphanages(data || []);
  };
  const fetchNeeds = async () => {
    const { data } = await supabase.from("urgent_needs").select("*").order("created_at", { ascending: false });
    setUrgentNeeds(data || []);
  };
  const fetchDonations = async () => {
    const { data } = await supabase.from("donations").select("*").order("created_at", { ascending: false });
    setDonationRecords(data || []);
  };

  const applicationServiceLabels: Record<string, string> = {
    teaching: "கல்வி உதவி", cooking: "உணவு உதவி", care: "பராமரிப்பு", counseling: "ஆலோசனை",
  };

  const updateApplicationStatus = async (id: string, application_status: ManualHelpApplicationStatus) => {
    setUpdatingApplicationId(id);
    const { error } = await supabase.from("contact_messages").update({ application_status }).eq("id", id);
    setUpdatingApplicationId(null);
    if (error) {
      toast({ title: "விண்ணப்ப நிலையைப் புதுப்பிக்க முடியவில்லை", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "விண்ணப்ப நிலை புதுப்பிக்கப்பட்டது" });
    fetchMessages();
  };

  const updateOrphanageStatus = async (id: string, verification_status: string) => {
    const is_verified = verification_status === "approved";
    const { error } = await supabase.from("orphanages").update({ verification_status, is_verified, updated_at: new Date().toISOString() }).eq("id", id);
    if (!error) { toast({ title: "நிலை புதுப்பிக்கப்பட்டது" }); fetchOrphanages(); }
  };

  const addUrgentNeed = async () => {
    const title = prompt("Need title:"); if (!title) return;
    const description = prompt("Description:"); if (!description) return;
    const category = prompt("Category (food/clothes/books/medical/toys/education/other):");
    const quantity = parseInt(prompt("Quantity needed:") || "1");
    const priority = prompt("Priority (low/medium/high/critical):") || "medium";
    const orphanageId = prompt("Orphanage ID:"); if (!orphanageId) return;
    const { error } = await supabase.from("urgent_needs").insert({
      title, description, category: category || "other", quantity_needed: quantity || 1, priority, orphanage_id: orphanageId,
    });
    if (!error) { toast({ title: "தேவை சேர்க்கப்பட்டது" }); fetchNeeds(); }
  };

  const updateDonationStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("donations").update({ status, updated_at: new Date().toISOString() }).eq("id", id);
    if (!error) { toast({ title: "நிலை புதுப்பிக்கப்பட்டது" }); fetchDonations(); }
  };

  const markNotificationRead = async (id: string) => {
    const { error } = await supabase.from("admin_notifications").update({ read_at: new Date().toISOString() }).eq("id", id);
    if (!error) {
      setNotifications((current) => current.map((notification) => (
        notification.id === id ? { ...notification, read_at: new Date().toISOString() } : notification
      )));
    }
  };

  const viewDonationPhoto = async (path: string) => {
    const { data, error } = await supabase.storage.from("donor-documents").download(path);
    if (error || !data) {
      toast({ title: "படத்தைத் திறக்க முடியவில்லை", description: "மீண்டும் முயற்சிக்கவும்", variant: "destructive" });
      return;
    }
    const url = URL.createObjectURL(data);
    window.open(url, "_blank", "noopener,noreferrer");
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };

  const updateCourierStatus = async (id: string, newStatus: CourierStatus) => {
    const { data, error } = await supabase.functions.invoke("admin-update-courier-status", {
      body: { requestId: id, status: newStatus },
    });
    if (!error && data?.success) {
      let desc = `கூரியர் நிலை: ${statusLabels[newStatus]}`;
      toast({ title: "நிலை புதுப்பிக்கப்பட்டது", description: desc });
      fetchCouriers();
    } else {
      toast({ title: "நிலையைப் புதுப்பிக்க முடியவில்லை", description: data?.error || error?.message || "மீண்டும் முயற்சிக்கவும்", variant: "destructive" });
    }
  };

  const updateDeliveryPartner = async (id: string, changes: Partial<Pick<DeliveryPartner, "approval_status" | "is_available">>) => {
    const { error } = await supabase.from("delivery_partners").update(changes).eq("id", id);
    if (error) {
      toast({ title: "பார்ட்னர் நிலையைப் புதுப்பிக்க முடியவில்லை", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "பார்ட்னர் நிலை புதுப்பிக்கப்பட்டது" });
    fetchPartners();
  };

  const handleLogout = async () => { await supabase.functions.invoke("admin-portal", { body: { action: "record_logout" } }); clearAdminAccessGrant(); await supabase.auth.signOut(); navigate("/login"); };
  const formatDate = (s: string) => new Date(s).toLocaleDateString("ta-IN", { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

  const unreadNotificationCount = notifications.filter((notification) => !notification.read_at).length;
  const tabs = [
    { key: "notifications" as TabKey, icon: Bell, label: "அறிவிப்புகள்", count: unreadNotificationCount },
    { key: "loginActivity" as TabKey, icon: LogIn, label: "Login activity", count: loginActivity.length },
    { key: "messages" as TabKey, icon: MessageSquare, label: "செய்திகள்", count: filteredMessages.length },
    { key: "helpApplications" as TabKey, icon: ClipboardList, label: "உதவி விண்ணப்பங்கள்", count: helpApplications.length },
    { key: "feedback" as TabKey, icon: MessageCircleHeart, label: "கருத்துகள்", count: feedbackEntries.length },
    { key: "volunteers" as TabKey, icon: User, label: "தன்னார்வலர்கள்", count: volunteers.length },
    { key: "couriers" as TabKey, icon: Truck, label: "கூரியர்கள்", count: courierRequests.length },
    { key: "partners" as TabKey, icon: UserPlus, label: "பார்ட்னர்", count: deliveryPartners.length },
    { key: "orphanages" as TabKey, icon: Building2, label: "இல்லங்கள்", count: orphanages.length },
    { key: "needs" as TabKey, icon: AlertTriangle, label: "தேவைகள்", count: urgentNeeds.length },
    { key: "donations" as TabKey, icon: Heart, label: "தானங்கள்", count: donationRecords.length },
  ];

  const activeTabInfo = tabs.find(t => t.key === activeTab);

  if (!isAdmin) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50">
        <div className="container mx-auto px-3 sm:px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
              </div>
              <div className="hidden sm:block">
                <h1 className="font-bold text-foreground text-sm">நிர்வாக பலகம்</h1>
                <p className="text-xs text-muted-foreground">கருணை தளம்</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <Button variant="outline" size="sm" onClick={() => navigate("/admin/facilities")}>
                <Package className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">Facility content</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate("/admin/portal")}>
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">Admin portal</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => navigate("/")}>
                <Home className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">முகப்பு</span>
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">வெளியேறு</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-3 sm:px-4 py-4 sm:py-6">
        {/* Stats - scrollable on mobile */}
        <div className="flex gap-2 sm:gap-3 mb-4 sm:mb-6 overflow-x-auto pb-2 -mx-3 px-3 sm:mx-0 sm:px-0">
          {[
            { icon: Bell, count: unreadNotificationCount, label: "புதிய அறிவிப்புகள்", color: "text-destructive" },
            { icon: MessageSquare, count: filteredMessages.length, label: "செய்திகள்", color: "text-primary" },
            { icon: ClipboardList, count: helpApplications.length, label: "உதவி விண்ணப்பங்கள்", color: "text-secondary" },
            { icon: MessageCircleHeart, count: feedbackEntries.length, label: "கருத்துகள்", color: "text-accent" },
            { icon: User, count: volunteers.length, label: "தன்னார்வலர்கள்", color: "text-secondary" },
            { icon: Truck, count: courierRequests.length, label: "கூரியர்கள்", color: "text-accent" },
            { icon: Heart, count: donationRecords.length, label: "தானங்கள்", color: "text-primary" },
          ].map((stat, i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-3 sm:p-4 flex-shrink-0 min-w-[100px] sm:min-w-0 sm:flex-1">
              <div className="flex items-center gap-2">
                <stat.icon className={`w-4 h-4 sm:w-5 sm:h-5 ${stat.color}`} />
                <div>
                  <p className="text-lg sm:text-xl font-bold text-foreground">{stat.count}</p>
                  <p className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
          <div className="flex-shrink-0 sm:flex-1 flex items-center">
            <Button variant="outline" size="sm" onClick={fetchAll} disabled={isLoading} className="w-full">
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Tab Selector - mobile dropdown, desktop inline */}
        <div className="mb-4 sm:mb-6">
          {/* Mobile: dropdown */}
          <div className="sm:hidden">
            <button
              onClick={() => setShowTabMenu(!showTabMenu)}
              className="w-full flex items-center justify-between bg-card border border-border rounded-xl px-4 py-3"
            >
              <span className="flex items-center gap-2 font-medium text-foreground">
                {activeTabInfo && <activeTabInfo.icon className="w-4 h-4 text-primary" />}
                {activeTabInfo?.label} ({activeTabInfo?.count})
              </span>
              {showTabMenu ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
            </button>
            {showTabMenu && (
              <div className="mt-1 bg-card border border-border rounded-xl overflow-hidden shadow-card animate-fade-in">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => { setActiveTab(tab.key); setShowTabMenu(false); }}
                    className={`w-full flex items-center gap-2 px-4 py-3 text-left text-sm transition-colors ${
                      activeTab === tab.key ? "bg-primary/10 text-primary font-medium" : "text-foreground hover:bg-muted"
                    }`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.label}
                    <span className="ml-auto text-xs text-muted-foreground">{tab.count}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {/* Desktop: inline buttons */}
          <div className="hidden sm:flex flex-wrap gap-2">
            {tabs.map((tab) => (
              <Button key={tab.key} variant={activeTab === tab.key ? "default" : "outline"} size="sm" onClick={() => setActiveTab(tab.key)}>
                <tab.icon className="w-4 h-4 mr-1" /> {tab.label} ({tab.count})
              </Button>
            ))}
          </div>
        </div>

        {activeTab === "notifications" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-foreground text-sm sm:text-base">சமர்ப்பிப்பு அறிவிப்புகள்</h2>
                <p className="text-xs text-muted-foreground mt-1">ஒவ்வொரு புதிய பதிவும் இங்கே காட்டப்படும்.</p>
              </div>
              <Button variant="outline" size="sm" onClick={fetchNotifications}>
                <RefreshCw className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">புதுப்பி</span>
              </Button>
            </div>
            {notifications.length === 0 ? (
              <div className="p-8 text-center"><Bell className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">புதிய அறிவிப்புகள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {notifications.map((notification) => (
                  <div key={notification.id} className={`p-3 sm:p-4 transition-colors ${notification.read_at ? "bg-card" : "bg-primary/5"}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex gap-3 min-w-0">
                        <div className={`mt-0.5 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${notification.read_at ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"}`}>
                          <Bell className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-foreground text-sm">{notification.title}</p>
                          {notification.details && <p className="text-sm text-muted-foreground mt-1">{notification.details}</p>}
                          {notification.amount !== null && <p className="text-sm font-semibold text-primary mt-1">தொகை: ₹{Number(notification.amount).toLocaleString("en-IN")}</p>}
                          <p className="text-[10px] sm:text-xs text-muted-foreground mt-2">{formatDate(notification.created_at)}</p>
                        </div>
                      </div>
                      {!notification.read_at && (
                        <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={() => markNotificationRead(notification.id)} aria-label="படித்ததாகக் குறி">
                          <CheckCheck className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "loginActivity" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border flex items-center justify-between gap-3">
              <div>
                <h2 className="font-semibold text-foreground text-sm sm:text-base">Recent login activity</h2>
                <p className="text-xs text-muted-foreground mt-1">This list is visible only to administrators.</p>
              </div>
              <Button variant="outline" size="sm" onClick={fetchLoginActivity}>
                <RefreshCw className="w-4 h-4" />
                <span className="hidden sm:inline ml-1">Refresh</span>
              </Button>
            </div>
            {loginActivity.length === 0 ? (
              <div className="p-8 text-center"><LogIn className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">No recent sign-ins yet.</p></div>
            ) : (
              <div className="divide-y divide-border">
                {loginActivity.map((activity) => (
                  <div key={activity.id} className="p-3 sm:p-4 flex items-start gap-3">
                    <div className="mt-0.5 w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0"><LogIn className="w-4 h-4" /></div>
                    <div className="min-w-0">
                      <p className="font-medium text-foreground text-sm truncate">{activity.full_name || "Registered user"}</p>
                      <p className="text-sm text-muted-foreground truncate">{activity.email}</p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground mt-2">{formatDate(activity.signed_in_at)} · {activity.provider}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Messages Tab */}
        {activeTab === "messages" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border space-y-3">
              <h2 className="font-semibold text-foreground text-sm sm:text-base">தொடர்பு செய்திகள்</h2>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="தேடுங்கள்..." value={messageSearch} onChange={(e) => setMessageSearch(e.target.value)} className="pl-10 h-10" />
                </div>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] h-10"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="தேதி" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">அனைத்தும்</SelectItem>
                    <SelectItem value="today">இன்று</SelectItem>
                    <SelectItem value="week">7 நாட்கள்</SelectItem>
                    <SelectItem value="month">30 நாட்கள்</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {isLoading ? (
              <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" /></div>
            ) : filteredMessages.length === 0 ? (
              <div className="p-8 text-center"><MessageSquare className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">செய்திகள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {filteredMessages.map((msg) => (
                  <div key={msg.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <User className="w-4 h-4 text-primary shrink-0" />
                        <span className="font-medium text-foreground text-sm truncate">{msg.name}</span>
                      </div>
                      <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">{formatDate(msg.created_at)}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 sm:gap-3 text-xs text-muted-foreground mb-2">
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{msg.phone}</span>
                      {msg.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{msg.email}</span>}
                    </div>
                    <p className="text-foreground text-sm bg-muted/50 rounded-lg p-2.5">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "helpApplications" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border space-y-3">
              <div>
                <h2 className="font-semibold text-foreground text-sm sm:text-base">உதவி விண்ணப்பங்கள்</h2>
                <p className="mt-1 text-xs text-muted-foreground">ஒவ்வொரு உதவி விண்ணப்பத்தின் தனிப்பட்ட விவரங்களும் அதன் தற்போதைய நிலையும் இங்கே பாதுகாப்பாகக் காட்டப்படும்.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input aria-label="உதவி விண்ணப்பங்களைத் தேடுங்கள்" placeholder="பெயர், தொலைபேசி அல்லது சேவை..." value={applicationSearch} onChange={(e) => setApplicationSearch(e.target.value)} className="pl-10 h-10" />
                </div>
                <Select value={applicationStatusFilter} onValueChange={setApplicationStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[190px] h-10"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="நிலை" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">அனைத்து நிலைகள்</SelectItem>
                    {helpApplicationStatuses.map((status) => <SelectItem key={status} value={status}>{helpApplicationStatusLabels[status]}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {isLoading ? (
              <div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" /></div>
            ) : filteredApplications.length === 0 ? (
              <div className="p-8 text-center"><ClipboardList className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">உதவி விண்ணப்பங்கள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {filteredApplications.map((application) => {
                  const detailRecord = application.application_details && typeof application.application_details === "object" && !Array.isArray(application.application_details)
                    ? application.application_details as Record<string, unknown>
                    : {};
                  const details = Object.entries(detailRecord).filter(([key]) => !["serviceKey", "applicationKind", "name", "phone", "message"].includes(key));
                  const status = isHelpApplicationStatus(application.application_status) ? application.application_status : "pending";
                  return (
                    <div key={application.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-medium text-foreground text-sm">{application.name}</span>
                            <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">{applicationServiceLabels[application.service_key || ""] || application.service_key}</span>
                            <span className={`px-2 py-0.5 text-xs rounded-full ${helpApplicationStatusColors[status]}`}>{helpApplicationStatusLabels[status]}</span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{application.phone}</span>
                            {application.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{application.email}</span>}
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{formatDate(application.created_at)}</span>
                          </div>
                        </div>
                      </div>
                      {details.length > 0 && <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {details.map(([key, value]) => <div key={key} className="bg-muted/50 rounded-lg p-2.5"><dt className="text-[10px] uppercase tracking-wide text-muted-foreground">{key.replace(/([A-Z])/g, " $1")}</dt><dd className="mt-1 text-sm text-foreground break-words">{String(value)}</dd></div>)}
                      </dl>}
                      {application.message && <p className="text-foreground text-sm bg-muted/50 rounded-lg p-2.5 whitespace-pre-wrap">{application.message}</p>}
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
                        <Select value={status} onValueChange={(value) => {
                          if (value !== "otp_sent") updateApplicationStatus(application.id, value as ManualHelpApplicationStatus);
                        }} disabled={updatingApplicationId === application.id}>
                          <SelectTrigger aria-label={`${application.name} விண்ணப்ப நிலை`} className="w-full sm:w-[235px] h-9 text-sm"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            {helpApplicationStatuses.map((option) => <SelectItem key={option} value={option} disabled={!manualHelpApplicationStatusOptions.includes(option as ManualHelpApplicationStatus)}>{helpApplicationStatusLabels[option]}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        {updatingApplicationId === application.id ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <p className="text-[11px] text-muted-foreground">OTP sent is reserved for an authorised verification service.</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "feedback" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border space-y-3">
              <div>
                <h2 className="font-semibold text-foreground text-sm sm:text-base">பார்வையாளர் கருத்துகள்</h2>
                <p className="mt-1 text-xs text-muted-foreground">புதிய கருத்துகள் முதலில் காட்டப்படும்.</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="பெயர், மின்னஞ்சல் அல்லது கருத்து..." value={feedbackSearch} onChange={(e) => setFeedbackSearch(e.target.value)} className="pl-10 h-10" />
                </div>
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] h-10"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="தேதி" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">அனைத்தும்</SelectItem>
                    <SelectItem value="today">இன்று</SelectItem>
                    <SelectItem value="week">7 நாட்கள்</SelectItem>
                    <SelectItem value="month">30 நாட்கள்</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            {filteredFeedback.length === 0 ? (
              <div className="p-8 text-center"><MessageCircleHeart className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">கருத்துகள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {filteredFeedback.map((entry) => (
                  <div key={entry.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="min-w-0">
                        <p className="font-medium text-foreground text-sm truncate">{entry.name || "பெயரில்லா பார்வையாளர்"}</p>
                        {entry.email && <p className="mt-0.5 text-xs text-muted-foreground flex items-center gap-1"><Mail className="w-3 h-3" />{entry.email}</p>}
                      </div>
                      <div className="shrink-0 text-right">
                        <div className="flex justify-end gap-0.5 text-primary" aria-label={`${entry.rating} நட்சத்திர மதிப்பீடு`}>
                          {Array.from({ length: 5 }, (_, index) => <Star key={index} className={`w-3.5 h-3.5 ${index < entry.rating ? "fill-primary" : "text-muted-foreground/30"}`} />)}
                        </div>
                        <span className="mt-1 block text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">{formatDate(entry.created_at)}</span>
                      </div>
                    </div>
                    <p className="text-foreground text-sm bg-muted/50 rounded-lg p-2.5 whitespace-pre-wrap">{entry.feedback}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Volunteers Tab */}
        {activeTab === "volunteers" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border space-y-3">
              <h2 className="font-semibold text-foreground text-sm sm:text-base">தன்னார்வலர் பதிவுகள்</h2>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="தேடுங்கள்..." value={volunteerSearch} onChange={(e) => setVolunteerSearch(e.target.value)} className="pl-10 h-10" />
                </div>
                <Select value={volunteerRoleFilter} onValueChange={setVolunteerRoleFilter}>
                  <SelectTrigger className="w-full sm:w-[160px] h-10"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="பங்கு" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">அனைத்து பங்குகள்</SelectItem>
                    {uniqueRoles.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {filteredVolunteers.length === 0 ? (
              <div className="p-8 text-center"><User className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">தன்னார்வலர்கள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {filteredVolunteers.map((v) => (
                  <div key={v.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2 flex-wrap min-w-0">
                        <User className="w-4 h-4 text-primary shrink-0" />
                        <span className="font-medium text-foreground text-sm">{v.name}</span>
                        <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">{v.role}</span>
                      </div>
                      <span className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">{formatDate(v.created_at)}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground mb-2">
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{v.phone}</span>
                      {v.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{v.email}</span>}
                    </div>
                    {v.message && <p className="text-foreground text-sm bg-muted/50 rounded-lg p-2.5">{v.message}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Couriers Tab */}
        {activeTab === "couriers" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border space-y-3">
              <h2 className="font-semibold text-foreground text-sm sm:text-base">கூரியர் கோரிக்கைகள்</h2>
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input placeholder="பெயர், தொலைபேசி..." value={courierSearch} onChange={(e) => setCourierSearch(e.target.value)} className="pl-10 h-10" />
                </div>
                <Select value={courierStatusFilter} onValueChange={setCourierStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[180px] h-10"><Filter className="w-4 h-4 mr-2" /><SelectValue placeholder="நிலை" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">அனைத்து நிலைகள்</SelectItem>
                    {Object.entries(statusLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            {filteredCouriers.length === 0 ? (
              <div className="p-8 text-center"><Truck className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">கூரியர் கோரிக்கைகள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {filteredCouriers.map((c) => (
                  <div key={c.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors space-y-2.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground text-sm">{c.sender_name}</span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${statusColors[c.status]}`}>{statusLabels[c.status]}</span>
                      <span className="px-2 py-0.5 bg-muted text-muted-foreground text-xs rounded-full capitalize">{c.item_type} × {c.quantity}</span>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" />{c.sender_phone}</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="bg-muted/50 rounded-lg p-2.5 text-sm">
                        <p className="text-[10px] text-muted-foreground mb-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" /> பிக்அப்</p>
                        <p className="text-foreground text-xs">{c.pickup_address}</p>
                      </div>
                      <div className="bg-muted/50 rounded-lg p-2.5 text-sm">
                        <p className="text-[10px] text-muted-foreground mb-0.5 flex items-center gap-1"><MapPin className="w-3 h-3" /> டெலிவரி</p>
                        <p className="text-foreground text-xs">{c.delivery_address}</p>
                        {c.receiver_name && <p className="text-[10px] text-muted-foreground mt-0.5">பெறுநர்: {c.receiver_name}</p>}
                      </div>
                    </div>
                    {c.status !== "delivered" && (
                      <Select onValueChange={(val) => updateCourierStatus(c.id, val as CourierStatus)}>
                        <SelectTrigger className="w-full sm:w-[200px] h-9 text-sm"><SelectValue placeholder="நிலையை மாற்றுங்கள்" /></SelectTrigger>
                        <SelectContent>
                          {Object.entries(statusLabels).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Partners Tab */}
        {activeTab === "partners" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border">
              <h2 className="font-semibold text-foreground text-sm sm:text-base">டெலிவரி பார்ட்னர்கள்</h2>
            </div>
            {deliveryPartners.length === 0 ? (
              <div className="p-8 text-center"><UserPlus className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">பார்ட்னர்கள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {deliveryPartners.map((p) => (
                  <div key={p.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <UserPlus className="w-4 h-4 text-primary" />
                      <span className="font-medium text-foreground text-sm">{p.name}</span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${p.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {p.is_available ? 'கிடைக்கும்' : 'கிடைக்காது'}
                      </span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${p.approval_status === 'approved' ? 'bg-green-100 text-green-800' : p.approval_status === 'suspended' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}`}>
                        {p.approval_status === 'approved' ? 'அங்கீகரிக்கப்பட்டது' : p.approval_status === 'suspended' ? 'நிறுத்தப்பட்டது' : 'அனுமதி நிலுவையில்'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{p.phone}</span>
                      {p.address && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{p.address}</span>}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {p.user_id ? (
                        <>
                          {p.approval_status !== 'approved' && <Button size="sm" className="h-8 text-xs" onClick={() => updateDeliveryPartner(p.id, { approval_status: 'approved' })}>அங்கீகரி</Button>}
                          {p.approval_status !== 'suspended' && <Button size="sm" variant="destructive" className="h-8 text-xs" onClick={() => updateDeliveryPartner(p.id, { approval_status: 'suspended' })}>நிறுத்து</Button>}
                          <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => updateDeliveryPartner(p.id, { is_available: !p.is_available })}>{p.is_available ? 'கிடைக்காது என அமை' : 'கிடைக்கும் என அமை'}</Button>
                        </>
                      ) : <p className="text-xs text-muted-foreground">இந்த பார்ட்னர் உள்நுழைந்த கணக்குடன் இன்னும் இணைக்கப்படவில்லை.</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Orphanages Tab */}
        {activeTab === "orphanages" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border">
              <h2 className="font-semibold text-foreground text-sm sm:text-base">அனாதை இல்லங்கள்</h2>
            </div>
            {orphanages.length === 0 ? (
              <div className="p-8 text-center"><Building2 className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">இல்லங்கள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {orphanages.map((org) => (
                  <div key={org.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Building2 className="w-4 h-4 text-primary" />
                      <span className="font-medium text-foreground text-sm">{org.name}</span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        org.verification_status === 'approved' ? 'bg-green-100 text-green-800' :
                        org.verification_status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {org.verification_status === 'approved' ? '✓ அங்கீகரிக்கப்பட்டது' :
                         org.verification_status === 'rejected' ? '✗ நிராகரிக்கப்பட்டது' : '⏳ நிலுவையில்'}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{org.phone}</span>
                      {org.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{org.email}</span>}
                      <span className="flex items-center gap-1"><User className="w-3 h-3" />{org.contact_person}</span>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{org.address}</p>
                    {org.verification_status === 'pending' && (
                      <div className="flex gap-2 pt-1">
                        <Button size="sm" variant="default" onClick={() => updateOrphanageStatus(org.id, "approved")} className="h-8 text-xs">
                          <Check className="w-3 h-3 mr-1" /> அங்கீகரி
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => updateOrphanageStatus(org.id, "rejected")} className="h-8 text-xs">
                          <XIcon className="w-3 h-3 mr-1" /> நிராகரி
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Needs Tab */}
        {activeTab === "needs" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border flex items-center justify-between">
              <h2 className="font-semibold text-foreground text-sm sm:text-base">அவசர தேவைகள்</h2>
              <Button size="sm" onClick={addUrgentNeed} className="h-8 text-xs">
                <AlertTriangle className="w-3 h-3 mr-1" /> தேவை சேர்
              </Button>
            </div>
            {urgentNeeds.length === 0 ? (
              <div className="p-8 text-center"><AlertTriangle className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">தேவைகள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {urgentNeeds.map((n) => (
                  <div key={n.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-foreground text-sm">{n.title}</span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${
                        n.priority === 'critical' ? 'bg-red-100 text-red-800' :
                        n.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                        n.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>{n.priority}</span>
                      <span className={`px-2 py-0.5 text-xs rounded-full ${n.status === 'active' ? 'bg-blue-100 text-blue-800' : 'bg-muted text-muted-foreground'}`}>{n.status}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{n.description}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>நிறைவு: {n.quantity_fulfilled}/{n.quantity_needed}</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-1.5">
                      <div className="bg-primary rounded-full h-1.5 transition-all" style={{ width: `${Math.min((n.quantity_fulfilled / n.quantity_needed) * 100, 100)}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Donations Tab */}
        {activeTab === "donations" && (
          <div className="bg-card rounded-xl sm:rounded-2xl border border-border overflow-hidden">
            <div className="p-3 sm:p-4 border-b border-border">
              <h2 className="font-semibold text-foreground text-sm sm:text-base">தானங்கள்</h2>
            </div>
            {donationRecords.length === 0 ? (
              <div className="p-8 text-center"><Heart className="w-10 h-10 text-muted-foreground/50 mx-auto mb-2" /><p className="text-sm text-muted-foreground">தானங்கள் இல்லை</p></div>
            ) : (
              <div className="divide-y divide-border">
                {donationRecords.map((d) => (
                  <div key={d.id} className="p-3 sm:p-4 hover:bg-muted/30 transition-colors space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-medium text-foreground text-sm">{d.donor_name}</span>
                          <span className={`px-2 py-0.5 text-xs rounded-full ${
                            d.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                            d.status === 'delivered' ? 'bg-green-100 text-green-800' :
                            d.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                            'bg-yellow-100 text-yellow-800'
                          }`}>{d.status}</span>
                        </div>
                        <p className="text-xs text-muted-foreground">{d.donation_type} {d.items_description && `- ${d.items_description}`}</p>
                        {d.amount && <p className="text-sm font-medium text-primary mt-0.5">₹{d.amount}</p>}
                        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
                          <span><Phone className="inline w-3 h-3 mr-1" />{d.donor_phone}</span>
                          {d.donor_email && <span><Mail className="inline w-3 h-3 mr-1" />{d.donor_email}</span>}
                          {d.donor_address && <span><MapPin className="inline w-3 h-3 mr-1" />{d.donor_address}</span>}
                        </div>
                        <div className="flex flex-wrap gap-2 mt-3">
                          {d.donor_photo_path && <Button type="button" variant="outline" size="sm" className="h-8 text-xs" onClick={() => viewDonationPhoto(d.donor_photo_path!)}><Image className="w-3.5 h-3.5 mr-1" />நன்கொடையாளர் படம்</Button>}
                          {d.family_photo_path && <Button type="button" variant="outline" size="sm" className="h-8 text-xs" onClick={() => viewDonationPhoto(d.family_photo_path!)}><Image className="w-3.5 h-3.5 mr-1" />குடும்பப் படம்</Button>}
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">{formatDate(d.created_at)}</span>
                    </div>
                    <Select onValueChange={(val) => updateDonationStatus(d.id, val)}>
                      <SelectTrigger className="w-full sm:w-[180px] h-8 text-xs"><SelectValue placeholder="நிலை மாற்று" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pledged">Pledged</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
