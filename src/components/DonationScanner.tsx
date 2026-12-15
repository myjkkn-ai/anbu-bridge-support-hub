import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { QrCode, IndianRupee, Copy, Check, Smartphone, Info, Camera, Users, MapPin, ShieldCheck, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { createUpiPaymentUrl, UPI_RECIPIENT_ID } from "@/lib/upi";
import { canSubmitDonation } from "@/lib/donation-submission";
import verifiedKotakUpiQr from "@/assets/verified-kotak-upi-qr.png.asset.json";
import { supabase } from "@/integrations/supabase/client";

const predefinedAmounts = [100, 500, 1000, 2500, 5000, 10000];

const DonationScanner = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [amount, setAmount] = useState<string>("");
  const [qrCodeSource, setQrCodeSource] = useState(verifiedKotakUpiQr.url);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [donationType, setDonationType] = useState("money");
  const [itemDetails, setItemDetails] = useState("");
  const [donorPhoto, setDonorPhoto] = useState<File | null>(null);
  const [familyPhoto, setFamilyPhoto] = useState<File | null>(null);
  const [hasConsent, setHasConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const recipientMobileNumber = "9655604795";

  useEffect(() => {
    let isActive = true;
    const normalizedAmount = amount.trim();

    if (!normalizedAmount || Number(normalizedAmount) <= 0) {
      setQrCodeSource(verifiedKotakUpiQr.url);
      return () => {
        isActive = false;
      };
    }

    QRCode.toDataURL(createUpiPaymentUrl(normalizedAmount), {
      width: 384,
      margin: 1,
      errorCorrectionLevel: "M",
    })
      .then((value) => {
        if (isActive) setQrCodeSource(value);
      })
      .catch(() => {
        if (isActive) setQrCodeSource(verifiedKotakUpiQr.url);
      });

    return () => {
      isActive = false;
    };
  }, [amount]);

  const copyUpiId = () => {
    navigator.clipboard.writeText(UPI_RECIPIENT_ID);
    setCopied(true);
    toast({ title: t("upi.copied"), description: t("upi.copiedDesc") });
    setTimeout(() => setCopied(false), 2000);
  };

  const isAllowedImage = (file: File) => ["image/jpeg", "image/png", "image/webp"].includes(file.type) && file.size <= 5 * 1024 * 1024;

  const selectImage = (file: File | undefined, setter: (value: File | null) => void) => {
    if (!file) return;
    if (!isAllowedImage(file)) {
      toast({ title: t("donationDetails.photoError"), description: t("donationDetails.photoErrorDesc"), variant: "destructive" });
      return;
    }
    setter(file);
  };

  const uploadImage = async (file: File, folder: string, userId: string) => {
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `${userId}/${crypto.randomUUID()}-${folder}.${extension}`;
    const { error } = await supabase.storage.from("donor-documents").upload(path, file, { contentType: file.type, upsert: false });
    if (error) throw error;
    return path;
  };

  const submitDonation = async () => {
    const isReady = canSubmitDonation({
      name, phone, email, address, donationType, amount,
      hasDonorPhoto: Boolean(donorPhoto), hasConsent,
    });
    if (!isReady || !donorPhoto) {
      toast({ title: t("donationDetails.completeTitle"), description: t("donationDetails.completeDesc"), variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    const uploadedPaths: string[] = [];
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) throw new Error("No signed-in user");

      const donorPhotoPath = await uploadImage(donorPhoto, "donor", session.user.id);
      uploadedPaths.push(donorPhotoPath);
      const familyPhotoPath = familyPhoto ? await uploadImage(familyPhoto, "family", session.user.id) : null;
      if (familyPhotoPath) uploadedPaths.push(familyPhotoPath);

      const { error } = await supabase.from("donations").insert({
        donor_name: name.trim(),
        donor_phone: phone.trim(),
        donor_email: email.trim(),
        donor_address: address.trim(),
        donor_user_id: session.user.id,
        donation_type: donationType,
        amount: donationType === "money" ? Number(amount) : null,
        items_description: itemDetails.trim() || null,
        donor_photo_path: donorPhotoPath,
        family_photo_path: familyPhotoPath,
        photo_consent: true,
        status: donationType === "money" ? "payment_initiated" : "pledged",
      });
      if (error) throw error;

      if (donationType === "money") {
        window.location.href = createUpiPaymentUrl(amount);
      } else {
        toast({ title: t("donationDetails.savedTitle"), description: t("donationDetails.savedDesc") });
      }
    } catch (error) {
      await Promise.all(uploadedPaths.map((path) => supabase.storage.from("donor-documents").remove([path])));
      toast({ title: t("donationDetails.saveError"), description: t("donationDetails.saveErrorDesc"), variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="upi-donate" className="py-20 md:py-32 bg-gradient-to-b from-primary/5 to-background">
      <div className="container mx-auto px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
              <QrCode className="w-4 h-4" />
              <span className="text-sm font-medium">{t("upi.badge")}</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t("upi.title1")} <span className="text-gradient">{t("upi.title2")}</span>
            </h2>
            <p className="text-muted-foreground text-lg">{t("upi.subtitle")}</p>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6 md:p-8 shadow-card">
            <div className="text-center mb-8">
              <div className="inline-block p-4 bg-background rounded-2xl border border-border shadow-soft">
                <img src={qrCodeSource} alt={t("upi.qrAlt")} className="w-48 h-48 rounded-xl" />
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                {amount.trim() && Number(amount) > 0 ? t("upi.qrAmountReady") : t("upi.qrAmountHint")}
              </p>
            </div>

            <div className="mb-8">
              <label className="block text-sm font-medium text-foreground mb-2">{t("upi.recipientUpiId")}</label>
              <div className="flex items-center gap-2">
                <div className="flex-1 px-4 py-3 rounded-lg border border-border bg-muted/50 text-foreground font-mono">{UPI_RECIPIENT_ID}</div>
                <Button variant="outline" size="icon" onClick={copyUpiId}>
                  {copied ? <Check className="w-4 h-4 text-secondary" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{t("upi.recipientPhone")}: {recipientMobileNumber}</p>
            </div>

            <div className="mb-8">
              <h3 className="text-lg font-semibold text-foreground mb-1">{t("donationDetails.title")}</h3>
              <p className="text-sm text-muted-foreground mb-5">{t("donationDetails.subtitle")}</p>

              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("donationDetails.name")}</label>
                  <Input value={name} onChange={(event) => setName(event.target.value)} placeholder={t("donationDetails.namePlaceholder")} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("donationDetails.phone")}</label>
                  <Input value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" inputMode="tel" placeholder="9876543210" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("donationDetails.email")}</label>
                  <Input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="email@example.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("donationDetails.type")}</label>
                  <select value={donationType} onChange={(event) => setDonationType(event.target.value)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                    <option value="money">{t("donationForm.money")}</option>
                    <option value="books">{t("donationForm.books")}</option>
                    <option value="clothes">{t("donationForm.clothes")}</option>
                    <option value="medical">{t("donationForm.medical")}</option>
                    <option value="toys">{t("donationForm.toys")}</option>
                    <option value="food">{t("donationForm.food")}</option>
                    <option value="other">{t("donationForm.other")}</option>
                  </select>
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-foreground mb-2"><MapPin className="inline w-4 h-4 mr-1" />{t("donationDetails.address")}</label>
                <Textarea value={address} onChange={(event) => setAddress(event.target.value)} placeholder={t("donationDetails.addressPlaceholder")} rows={2} />
              </div>
              {donationType !== "money" && (
                <div className="mb-4">
                  <label className="block text-sm font-medium text-foreground mb-2">{t("donationDetails.itemDetails")}</label>
                  <Textarea value={itemDetails} onChange={(event) => setItemDetails(event.target.value)} placeholder={t("donationDetails.itemDetailsPlaceholder")} rows={2} />
                </div>
              )}
              <div className="grid sm:grid-cols-2 gap-4 mb-4">
                <label className="block rounded-lg border border-dashed border-border p-4 cursor-pointer hover:border-primary/50 transition-colors">
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground"><Camera className="w-4 h-4 text-primary" />{t("donationDetails.donorPhoto")}</span>
                  <span className="block text-xs text-muted-foreground mt-1">{donorPhoto?.name || t("donationDetails.photoHint")}</span>
                  <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectImage(event.target.files?.[0], setDonorPhoto)} />
                </label>
                <label className="block rounded-lg border border-dashed border-border p-4 cursor-pointer hover:border-primary/50 transition-colors">
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground"><Users className="w-4 h-4 text-primary" />{t("donationDetails.familyPhoto")}</span>
                  <span className="block text-xs text-muted-foreground mt-1">{familyPhoto?.name || t("donationDetails.optional")}</span>
                  <input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => selectImage(event.target.files?.[0], setFamilyPhoto)} />
                </label>
              </div>
              <label className="flex items-start gap-3 rounded-lg bg-muted/50 p-4 cursor-pointer">
                <input type="checkbox" checked={hasConsent} onChange={(event) => setHasConsent(event.target.checked)} className="mt-1 h-4 w-4 accent-primary" />
                <span className="text-sm text-muted-foreground"><ShieldCheck className="inline w-4 h-4 mr-1 text-primary" />{t("donationDetails.consent")}</span>
              </label>
            </div>

            {donationType === "money" && <div className="mb-8">
              <label className="block text-sm font-medium text-foreground mb-3">{t("upi.selectAmount")}</label>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {predefinedAmounts.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => setAmount(preset.toString())}
                    className={`py-3 px-4 rounded-lg border transition-all ${
                      amount === preset.toString()
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-background border-border hover:border-primary/50"
                    }`}
                  >
                    <span className="flex items-center justify-center gap-1 font-semibold">
                      <IndianRupee className="w-4 h-4" />
                      {preset.toLocaleString("en-IN")}
                    </span>
                  </button>
                ))}
              </div>

              <div className="relative">
                <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 rounded-lg border border-border bg-background text-foreground text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
                  placeholder={t("upi.otherAmount")}
                  min="1"
                />
              </div>
            </div>}

            <div className="mb-4 rounded-lg border border-border bg-muted/50 p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">{t("upi.paymentNotice")}</p>
            </div>

            <Button variant="hero" size="xl" className="w-full" onClick={submitDonation} disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Smartphone className="w-5 h-5" />}
              {isSubmitting ? t("donationDetails.saving") : donationType === "money" ? t("upi.payButton") : t("donationDetails.submitPledge")}
            </Button>

            <p className="text-center text-xs text-muted-foreground mt-4">{t("upi.appsNote")}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DonationScanner;
