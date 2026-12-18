import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Truck, Package, MapPin, Phone, User, Hash, ClipboardList, UserPlus, Search, CheckCircle2, Circle, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { getErrorMessage } from "@/lib/errors";

type CourierTab = "request" | "partner" | "track";
type CourierTrackingResult = {
  id: string;
  item_type: string;
  quantity: number;
  delivery_address: string;
  status: string;
};

const statusSteps = [
  { key: "requested", icon: ClipboardList },
  { key: "accepted", icon: CheckCircle2 },
  { key: "picked_up", icon: Package },
  { key: "out_for_delivery", icon: Truck },
  { key: "delivered", icon: CheckCircle2 },
];

const CourierSection = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<CourierTab>("request");

  // Request form state
  const [requestForm, setRequestForm] = useState({
    senderName: "", senderPhone: "", pickupAddress: "",
    itemType: "", quantity: "1", deliveryAddress: "",
    receiverName: "", receiverPhone: "", notes: "",
  });
  const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);

  // Partner registration state
  const [partnerForm, setPartnerForm] = useState({
    name: "", phone: "", address: "",
  });
  const [isSubmittingPartner, setIsSubmittingPartner] = useState(false);

  // Tracking state
  const [trackingPhone, setTrackingPhone] = useState("");
  const [trackingResults, setTrackingResults] = useState<CourierTrackingResult[]>([]);
  const [isTracking, setIsTracking] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  // OTP verification state
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [verifyingOtp, setVerifyingOtp] = useState<string | null>(null);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingRequest(true);
    try {
      const { error } = await supabase.functions.invoke("submit-courier-request", {
        body: {
          senderName: requestForm.senderName,
          senderPhone: requestForm.senderPhone,
          pickupAddress: requestForm.pickupAddress,
          itemType: requestForm.itemType,
          quantity: parseInt(requestForm.quantity, 10) || 1,
          deliveryAddress: requestForm.deliveryAddress,
          receiverName: requestForm.receiverName || undefined,
          receiverPhone: requestForm.receiverPhone || undefined,
          notes: requestForm.notes || undefined,
        },
      });
      if (error) throw error;
      toast({ title: t("courier.requestSuccess"), description: t("courier.requestSuccessDesc") });
      setRequestForm({ senderName: "", senderPhone: "", pickupAddress: "", itemType: "", quantity: "1", deliveryAddress: "", receiverName: "", receiverPhone: "", notes: "" });
    } catch (error: unknown) {
      toast({ title: t("courier.error"), description: getErrorMessage(error, t("courier.errorDesc")), variant: "destructive" });
    } finally {
      setIsSubmittingRequest(false);
    }
  };

  const handlePartnerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingPartner(true);
    try {
      const { error } = await supabase.functions.invoke("submit-delivery-partner", {
        body: {
          name: partnerForm.name,
          phone: partnerForm.phone,
          address: partnerForm.address || undefined,
        },
      });
      if (error) throw error;
      toast({ title: t("courier.partnerSuccess"), description: t("courier.partnerSuccessDesc") });
      setPartnerForm({ name: "", phone: "", address: "" });
    } catch (error: unknown) {
      toast({ title: t("courier.error"), description: getErrorMessage(error, t("courier.errorDesc")), variant: "destructive" });
    } finally {
      setIsSubmittingPartner(false);
    }
  };

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTracking(true);
    setHasSearched(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) {
        setTrackingResults([]);
        toast({ title: t("courier.error"), description: t("courier.trackLoginRequired"), variant: "destructive" });
        return;
      }
      const { data, error } = await supabase.rpc("get_my_courier_requests", { _phone: trackingPhone.trim() });
      if (error) throw error;
      setTrackingResults(Array.isArray(data) ? data as CourierTrackingResult[] : []);
    } catch (error: unknown) {
      toast({ title: t("courier.error"), description: getErrorMessage(error, t("courier.errorDesc")), variant: "destructive" });
    } finally {
      setIsTracking(false);
    }
  };

  const handleVerifyOtp = async (requestId: string) => {
    const otp = otpInputs[requestId];
    if (!otp || otp.length !== 6) return;
    setVerifyingOtp(requestId);
    try {
      const { data, error } = await supabase.functions.invoke("verify-delivery-otp", { body: { requestId, otp } });
      if (error) throw error;
      if (data?.success) {
        toast({ title: t("courier.otpSuccess"), description: t("courier.otpSuccessDesc") });
        setOtpInputs((prev) => { const n = { ...prev }; delete n[requestId]; return n; });
        // Refresh tracking
        const { data: refreshed } = await supabase.rpc("get_my_courier_requests", { _phone: trackingPhone.trim() });
        setTrackingResults(Array.isArray(refreshed) ? refreshed as CourierTrackingResult[] : []);
      } else throw new Error(data?.error || t("courier.otpErrorDesc"));
    } catch (error: unknown) {
      toast({ title: t("courier.error"), description: getErrorMessage(error, t("courier.errorDesc")), variant: "destructive" });
    } finally {
      setVerifyingOtp(null);
    }
  };

  const getStatusIndex = (status: string) => {
    return statusSteps.findIndex(s => s.key === status);
  };

  const tabs = [
    { key: "request" as CourierTab, icon: Package, label: t("courier.tabRequest") },
    { key: "partner" as CourierTab, icon: UserPlus, label: t("courier.tabPartner") },
    { key: "track" as CourierTab, icon: Search, label: t("courier.tabTrack") },
  ];

  return (
    <section id="courier" className="py-20 md:py-32 bg-muted/20">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Truck className="w-4 h-4" />
            <span className="text-sm font-medium">{t("courier.badge")}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("courier.title1")} <span className="text-gradient">{t("courier.title2")}</span>
          </h2>
          <p className="text-muted-foreground text-lg">{t("courier.subtitle")}</p>
        </div>

        {/* How it works */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { icon: ClipboardList, label: t("courier.step1"), desc: t("courier.step1Desc") },
            { icon: UserPlus, label: t("courier.step2"), desc: t("courier.step2Desc") },
            { icon: Truck, label: t("courier.step3"), desc: t("courier.step3Desc") },
            { icon: CheckCircle2, label: t("courier.step4"), desc: t("courier.step4Desc") },
          ].map((step, i) => (
            <button key={i} type="button" onClick={() => navigate(["/courier/requests", "/courier/arrangements", "/courier/delivery", "/courier/verification"][i])} className="text-center p-4 bg-card rounded-2xl border border-border hover:border-primary/50 hover:shadow-soft transition-all">
              <div className="w-12 h-12 rounded-full gradient-hero flex items-center justify-center mx-auto mb-3 shadow-soft">
                <step.icon className="w-6 h-6 text-primary-foreground" />
              </div>
              <h4 className="font-semibold text-foreground text-sm mb-1">{step.label}</h4>
              <p className="text-xs text-muted-foreground">{step.desc}</p>
            </button>
          ))}
        </div>

        {/* Tabs */}
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-2 mb-6 justify-center">
            {tabs.map((tab) => (
              <Button
                key={tab.key}
                variant={activeTab === tab.key ? "default" : "outline"}
                onClick={() => setActiveTab(tab.key)}
                className="flex-1 max-w-[200px]"
              >
                <tab.icon className="w-4 h-4 mr-2" />
                {tab.label}
              </Button>
            ))}
          </div>

          {/* Request Courier Form */}
          {activeTab === "request" && (
            <div className="bg-card rounded-3xl border border-border p-8 shadow-soft">
              <h3 className="text-2xl font-bold text-foreground mb-6 text-center">{t("courier.requestTitle")}</h3>
              <form onSubmit={handleRequestSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="courier-sender-name" className="block text-sm font-medium text-foreground mb-2">{t("courier.senderName")}</label>
                    <Input id="courier-sender-name" value={requestForm.senderName} onChange={(e) => setRequestForm({ ...requestForm, senderName: e.target.value })} placeholder={t("courier.senderNamePlaceholder")} required />
                  </div>
                  <div>
                    <label htmlFor="courier-sender-phone" className="block text-sm font-medium text-foreground mb-2">{t("courier.senderPhone")}</label>
                    <Input id="courier-sender-phone" value={requestForm.senderPhone} onChange={(e) => setRequestForm({ ...requestForm, senderPhone: e.target.value })} placeholder="+91 98765 43210" required />
                  </div>
                </div>
                <div>
                  <label htmlFor="courier-pickup-address" className="block text-sm font-medium text-foreground mb-2">{t("courier.pickupAddress")}</label>
                  <Textarea id="courier-pickup-address" value={requestForm.pickupAddress} onChange={(e) => setRequestForm({ ...requestForm, pickupAddress: e.target.value })} placeholder={t("courier.pickupAddressPlaceholder")} rows={2} required />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="courier-item-type" className="block text-sm font-medium text-foreground mb-2">{t("courier.itemType")}</label>
                    <select id="courier-item-type" value={requestForm.itemType} onChange={(e) => setRequestForm({ ...requestForm, itemType: e.target.value })} required className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                      <option value="">{t("courier.selectItemType")}</option>
                      <option value="food">{t("courier.itemFood")}</option>
                      <option value="clothes">{t("courier.itemClothes")}</option>
                      <option value="books">{t("courier.itemBooks")}</option>
                      <option value="toys">{t("courier.itemToys")}</option>
                      <option value="stationery">{t("courier.itemStationery")}</option>
                      <option value="school_supplies">{t("courier.itemSchoolSupplies")}</option>
                      <option value="hygiene_kits">{t("courier.itemHygieneKits")}</option>
                      <option value="bedding">{t("courier.itemBedding")}</option>
                      <option value="household_items">{t("courier.itemHouseholdItems")}</option>
                      <option value="medicines">{t("courier.itemMedicines")}</option>
                      <option value="other">{t("courier.itemOther")}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="courier-quantity" className="block text-sm font-medium text-foreground mb-2">{t("courier.quantity")}</label>
                    <Input id="courier-quantity" type="number" min="1" value={requestForm.quantity} onChange={(e) => setRequestForm({ ...requestForm, quantity: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <label htmlFor="courier-delivery-address" className="block text-sm font-medium text-foreground mb-2">{t("courier.deliveryAddress")}</label>
                  <Textarea id="courier-delivery-address" value={requestForm.deliveryAddress} onChange={(e) => setRequestForm({ ...requestForm, deliveryAddress: e.target.value })} placeholder={t("courier.deliveryAddressPlaceholder")} rows={2} required />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t("courier.receiverName")}</label>
                    <Input value={requestForm.receiverName} onChange={(e) => setRequestForm({ ...requestForm, receiverName: e.target.value })} placeholder={t("courier.receiverNamePlaceholder")} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-foreground mb-2">{t("courier.receiverPhone")}</label>
                    <Input value={requestForm.receiverPhone} onChange={(e) => setRequestForm({ ...requestForm, receiverPhone: e.target.value })} placeholder="+91 98765 43210" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("courier.notes")}</label>
                  <Textarea value={requestForm.notes} onChange={(e) => setRequestForm({ ...requestForm, notes: e.target.value })} placeholder={t("courier.notesPlaceholder")} rows={2} />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={isSubmittingRequest}>
                  <Truck className="w-5 h-5 mr-2" />
                  {isSubmittingRequest ? t("courier.submitting") : t("courier.submitRequest")}
                </Button>
              </form>
            </div>
          )}

          {/* Delivery Partner Registration */}
          {activeTab === "partner" && (
            <div className="bg-card rounded-3xl border border-border p-8 shadow-soft">
              <h3 className="text-2xl font-bold text-foreground mb-6 text-center">{t("courier.partnerTitle")}</h3>
              <p className="text-center text-muted-foreground mb-6">{t("courier.partnerDesc")}</p>
              <form onSubmit={handlePartnerSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("courier.partnerName")}</label>
                  <Input value={partnerForm.name} onChange={(e) => setPartnerForm({ ...partnerForm, name: e.target.value })} placeholder={t("courier.partnerNamePlaceholder")} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("courier.partnerPhone")}</label>
                  <Input value={partnerForm.phone} onChange={(e) => setPartnerForm({ ...partnerForm, phone: e.target.value })} placeholder="+91 98765 43210" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("courier.partnerAddress")}</label>
                  <Textarea value={partnerForm.address} onChange={(e) => setPartnerForm({ ...partnerForm, address: e.target.value })} placeholder={t("courier.partnerAddressPlaceholder")} rows={2} />
                </div>
                <Button type="submit" size="lg" className="w-full" disabled={isSubmittingPartner}>
                  <UserPlus className="w-5 h-5 mr-2" />
                  {isSubmittingPartner ? t("courier.submitting") : t("courier.submitPartner")}
                </Button>
              </form>
            </div>
          )}

          {/* Track Courier */}
          {activeTab === "track" && (
            <div className="bg-card rounded-3xl border border-border p-8 shadow-soft">
              <h3 className="text-2xl font-bold text-foreground mb-6 text-center">{t("courier.trackTitle")}</h3>
              <form onSubmit={handleTrack} className="flex gap-3 mb-6">
                <Input
                  value={trackingPhone}
                  onChange={(e) => setTrackingPhone(e.target.value)}
                  placeholder={t("courier.trackPlaceholder")}
                  required
                  className="flex-1"
                />
                <Button type="submit" disabled={isTracking}>
                  <Search className="w-4 h-4 mr-2" />
                  {t("courier.trackBtn")}
                </Button>
              </form>

              {hasSearched && trackingResults.length === 0 && (
                <div className="text-center py-8">
                  <Package className="w-12 h-12 text-muted-foreground/50 mx-auto mb-2" />
                  <p className="text-muted-foreground">{t("courier.noResults")}</p>
                </div>
              )}

              {trackingResults.map((req) => (
                <div key={req.id} className="mb-6 p-6 bg-muted/30 rounded-2xl border border-border">
                  <div className="flex flex-wrap gap-4 mb-4">
                    <div className="flex-1 min-w-[150px]">
                      <p className="text-xs text-muted-foreground">{t("courier.itemType")}</p>
                      <p className="font-medium text-foreground capitalize">{t(`courier.item${req.item_type.charAt(0).toUpperCase() + req.item_type.slice(1)}`)}</p>
                    </div>
                    <div className="flex-1 min-w-[150px]">
                      <p className="text-xs text-muted-foreground">{t("courier.quantity")}</p>
                      <p className="font-medium text-foreground">{req.quantity}</p>
                    </div>
                    <div className="flex-1 min-w-[150px]">
                      <p className="text-xs text-muted-foreground">{t("courier.deliveryAddress")}</p>
                      <p className="font-medium text-foreground text-sm">{req.delivery_address}</p>
                    </div>
                  </div>

                  {/* Status tracker */}
                  <div className="flex items-center gap-1 overflow-x-auto pb-2">
                    {statusSteps.map((step, i) => {
                      const currentIdx = getStatusIndex(req.status);
                      const isCompleted = i <= currentIdx;
                      const isCurrent = i === currentIdx;
                      return (
                        <div key={step.key} className="flex items-center">
                          <div className={`flex flex-col items-center min-w-[60px] ${isCurrent ? 'scale-110' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isCompleted ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'} transition-all`}>
                              <step.icon className="w-4 h-4" />
                            </div>
                            <span className={`text-[10px] mt-1 text-center ${isCompleted ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
                              {t(`courier.status_${step.key}`)}
                            </span>
                          </div>
                          {i < statusSteps.length - 1 && (
                            <ArrowRight className={`w-3 h-3 mx-1 ${i < currentIdx ? 'text-primary' : 'text-muted-foreground/30'}`} />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* OTP Verification for out_for_delivery */}
                  {req.status === "out_for_delivery" && (
                    <div className="mt-4 p-4 bg-primary/5 rounded-xl border border-primary/20">
                      <h4 className="text-sm font-semibold text-foreground mb-2">{t("courier.otpTitle")}</h4>
                      <p className="text-xs text-muted-foreground mb-3">{t("courier.otpDesc")}</p>
                      <div className="flex gap-2">
                        <Input
                          value={otpInputs[req.id] || ""}
                          onChange={(e) => setOtpInputs((prev) => ({ ...prev, [req.id]: e.target.value.replace(/\D/g, "").slice(0, 6) }))}
                          placeholder={t("courier.otpPlaceholder")}
                          maxLength={6}
                          className="flex-1 tracking-widest text-center font-mono text-lg"
                        />
                        <Button
                          onClick={() => handleVerifyOtp(req.id)}
                          disabled={verifyingOtp === req.id || (otpInputs[req.id] || "").length !== 6}
                          size="sm"
                        >
                          {verifyingOtp === req.id ? t("courier.verifying") : t("courier.verifyOtp")}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default CourierSection;
