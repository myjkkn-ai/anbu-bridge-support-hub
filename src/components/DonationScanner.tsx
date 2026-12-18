import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { QrCode, IndianRupee, Copy, Check, Smartphone, Info, AlertTriangle, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { createUpiPaymentUrl, normalizeUpiAmount, UPI_RECIPIENT_ID } from "@/lib/upi";
import { canStartUpiDonation } from "@/lib/donation-submission";
import verifiedKotakUpiQr from "@/assets/verified-kotak-upi-qr.png.asset.json";

const predefinedAmounts = [100, 500, 1000, 2500, 5000, 10000];

const DonationScanner = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [amount, setAmount] = useState<string>("");
  const [qrCodeSource, setQrCodeSource] = useState(verifiedKotakUpiQr.url);
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState("");
  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const recipientMobileNumber = "9655604795";

  useEffect(() => {
    let isActive = true;
    const normalizedAmount = amount.trim();

    if (!normalizeUpiAmount(normalizedAmount)) {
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

  const startPayment = async () => {
    if (!name.trim()) {
      toast({ title: t("upi.nameAmountRequired"), description: t("upi.nameAmountRequiredDesc"), variant: "destructive" });
      return;
    }

    if (isStartingPayment) return;

    const normalizedAmount = normalizeUpiAmount(amount);
    if (!canStartUpiDonation({ name, amount }) || !normalizedAmount) {
      toast({ title: t("upi.invalidAmount"), description: t("upi.invalidAmountDesc"), variant: "destructive" });
      return;
    }

    setIsStartingPayment(true);
    const { error } = await supabase.from("upi_payment_starts").insert({
      donor_name: name.trim(),
      amount: Number(normalizedAmount),
    });

    if (error) {
      console.error("Unable to record UPI payment start:", error.message);
      setIsStartingPayment(false);
      toast({ title: t("upi.startFailed"), description: t("upi.startFailedDesc"), variant: "destructive" });
      return;
    }

    window.location.assign(createUpiPaymentUrl(normalizedAmount));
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
              <label htmlFor="donor-name" className="block text-sm font-medium text-foreground mb-2">{t("upi.donorName")}</label>
              <Input id="donor-name" value={name} onChange={(event) => setName(event.target.value)} placeholder={t("donationDetails.namePlaceholder")} />
            </div>

            <div className="mb-8">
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
            </div>

            <div className="mb-4 rounded-lg border border-border bg-muted/50 p-4 flex items-start gap-3">
              <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <p className="text-sm text-muted-foreground">{t("upi.paymentNotice")}</p>
            </div>

            <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-50/70 p-4 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm text-amber-950">
                <p className="font-medium">{t("upi.declineHelpTitle")}</p>
                <p>{t("upi.declineHelp")}</p>
              </div>
            </div>

            <Button variant="hero" size="xl" className="w-full" onClick={startPayment} disabled={isStartingPayment}>
              {isStartingPayment ? <Loader2 className="w-5 h-5 animate-spin" /> : <Smartphone className="w-5 h-5" />}
              {isStartingPayment ? t("upi.openingApp") : t("upi.payButton")}
            </Button>

            <p className="text-center text-xs text-muted-foreground mt-4">{t("upi.appsNote")}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default DonationScanner;
