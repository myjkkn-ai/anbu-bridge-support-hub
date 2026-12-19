import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Heart, IndianRupee, User, Phone, Mail, MessageSquare, Gift, Download, CheckCircle2, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

const donationFormSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(10).max(15),
  email: z.string().trim().email().max(255).optional().or(z.literal("")),
  donationType: z.string().min(1),
  amount: z.string().optional(),
  message: z.string().trim().max(500).optional(),
});

type DonationFormData = z.infer<typeof donationFormSchema>;

const predefinedAmounts = [100, 500, 1000, 2500, 5000, 10000];

interface DonationFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ReceiptData {
  receiptNo: string;
  date: string;
  name: string;
  phone: string;
  email: string;
  donationType: string;
  amount: string;
  message: string;
}

const generateReceiptNo = () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(Math.random() * 10000).toString().padStart(4, "0");
  return `HH-${dateStr}-${rand}`;
};

const escapeReceiptHtml = (value: string) => value
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

const generateReceiptPDF = (data: ReceiptData, t: (key: string) => string) => {
  const receipt = {
    receiptNo: escapeReceiptHtml(data.receiptNo),
    date: escapeReceiptHtml(data.date),
    name: escapeReceiptHtml(data.name),
    phone: escapeReceiptHtml(data.phone),
    email: escapeReceiptHtml(data.email),
    donationType: escapeReceiptHtml(data.donationType),
    amount: data.amount,
    message: escapeReceiptHtml(data.message),
  };
  const html = `
<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<title>${t("donationForm.receiptTitle")}</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; margin: 0; padding: 40px; background: #fff; color: #1a1a2e; }
  .receipt { max-width: 600px; margin: 0 auto; border: 2px solid #e67e22; border-radius: 12px; padding: 40px; }
  .header { text-align: center; border-bottom: 2px solid #e67e22; padding-bottom: 20px; margin-bottom: 24px; }
  .header h1 { color: #e67e22; font-size: 24px; margin: 0 0 4px; }
  .header h2 { color: #555; font-size: 14px; margin: 0; font-weight: normal; }
  .receipt-no { text-align: right; font-size: 13px; color: #888; margin-bottom: 20px; }
  .details { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  .details td { padding: 10px 12px; border-bottom: 1px solid #eee; font-size: 14px; }
  .details td:first-child { color: #888; width: 40%; }
  .details td:last-child { font-weight: 600; }
  .amount-row td { font-size: 18px !important; color: #e67e22 !important; border-bottom: 2px solid #e67e22; }
  .thank-you { text-align: center; padding: 20px; background: #fef9f0; border-radius: 8px; margin-top: 20px; }
  .thank-you p { color: #e67e22; font-size: 16px; font-weight: 600; margin: 0; }
  .footer { text-align: center; margin-top: 24px; font-size: 11px; color: #aaa; }
</style>
</head>
<body>
<div class="receipt">
  <div class="header">
    <h1>❤️ Helping Hearts Children Home</h1>
    <h2>${t("donationForm.receiptTitle")}</h2>
  </div>
  <div class="receipt-no">
    <strong>${escapeReceiptHtml(t("donationForm.receiptNo"))}:</strong> ${receipt.receiptNo}<br>
    <strong>${escapeReceiptHtml(t("donationForm.receiptDate"))}:</strong> ${receipt.date}
  </div>
  <table class="details">
    <tr><td>${escapeReceiptHtml(t("donationForm.receiptDonor"))}</td><td>${receipt.name}</td></tr>
    <tr><td>${escapeReceiptHtml(t("donationForm.phone"))}</td><td>${receipt.phone}</td></tr>
    ${receipt.email ? `<tr><td>${escapeReceiptHtml(t("donationForm.email"))}</td><td>${receipt.email}</td></tr>` : ""}
    <tr><td>${escapeReceiptHtml(t("donationForm.receiptType"))}</td><td>${receipt.donationType}</td></tr>
    ${receipt.amount ? `<tr class="amount-row"><td>${escapeReceiptHtml(t("donationForm.receiptAmount"))}</td><td>₹${Number(receipt.amount).toLocaleString("en-IN")}</td></tr>` : ""}
    ${receipt.message ? `<tr><td>${escapeReceiptHtml(t("donationForm.note"))}</td><td>${receipt.message}</td></tr>` : ""}
  </table>
  <div class="thank-you">
    <p>${t("donationForm.receiptThankYou")}</p>
  </div>
  <div class="footer">
    <p>Helping Hearts Children Home | helpingheartstrust.org</p>
  </div>
</div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `donation-receipt-${data.receiptNo}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

const DonationForm = ({ open, onOpenChange }: DonationFormProps) => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<string>("");
  const [receiptData, setReceiptData] = useState<ReceiptData | null>(null);

  const donationOptions = [
    { value: "money", labelKey: "donationForm.money" },
    { value: "books", labelKey: "donationForm.books" },
    { value: "clothes", labelKey: "donationForm.clothes" },
    { value: "medical", labelKey: "donationForm.medical" },
    { value: "toys", labelKey: "donationForm.toys" },
    { value: "food", labelKey: "donationForm.food" },
    { value: "other", labelKey: "donationForm.other" },
  ];

  const form = useForm<DonationFormData>({
    resolver: zodResolver(donationFormSchema),
    defaultValues: { name: "", phone: "", email: "", donationType: "", amount: "", message: "" },
  });

  const watchDonationType = form.watch("donationType");

  const onSubmit = async (data: DonationFormData) => {
    setIsSubmitting(true);
    try {
      const donationTypeLabel = donationOptions.find(d => d.value === data.donationType)?.labelKey || data.donationType;
      const label = t(donationTypeLabel);
      const donationMessage = `தான வகை: ${label}${data.amount ? ` | தொகை: ₹${data.amount}` : ""}${data.message ? ` | குறிப்பு: ${data.message}` : ""}`;
      
      const { error } = await supabase.functions.invoke("submit-contact", {
        body: {
          name: data.name,
          phone: data.phone,
          email: data.email || undefined,
          message: donationMessage,
        },
      });
      if (error) throw error;

      try {
        await supabase.functions.invoke("send-donation-notification", {
          body: { donorName: data.name, donorEmail: data.email || "", donorPhone: data.phone,
            amount: data.amount || "", donationType: label, message: data.message || "" },
        });
      } catch (emailError) { console.error("Email notification failed:", emailError); }

      // Set receipt data for success screen
      setReceiptData({
        receiptNo: generateReceiptNo(),
        date: new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "long", year: "numeric" }),
        name: data.name,
        phone: data.phone,
        email: data.email || "",
        donationType: label,
        amount: data.amount || "",
        message: data.message || "",
      });

      toast({ title: t("donationForm.thanks"), description: t("donationForm.thanksDesc") });
    } catch (error) {
      toast({ title: t("donationForm.error"), description: t("donationForm.errorDesc"), variant: "destructive" });
    } finally { setIsSubmitting(false); }
  };

  const handleAmountSelect = (amount: number) => {
    setSelectedAmount(amount.toString());
    form.setValue("amount", amount.toString());
  };

  const handleDonateAgain = () => {
    setReceiptData(null);
    form.reset();
    setSelectedAmount("");
  };

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      setReceiptData(null);
      form.reset();
      setSelectedAmount("");
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        {receiptData ? (
          // Success screen with receipt
          <div className="py-4 text-center space-y-6">
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-full bg-secondary/20 flex items-center justify-center animate-fade-up">
                <CheckCircle2 className="w-10 h-10 text-secondary" />
              </div>
            </div>

            <div className="space-y-2 animate-fade-up" style={{ animationDelay: "100ms" }}>
              <h2 className="text-2xl font-bold text-foreground">{t("donationForm.thanks")}</h2>
              <p className="text-muted-foreground">{t("donationForm.thanksDesc")}</p>
            </div>

            <div className="bg-muted/50 rounded-xl p-5 text-left space-y-3 animate-fade-up" style={{ animationDelay: "200ms" }}>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("donationForm.receiptNo")}</span>
                <span className="font-mono font-semibold text-foreground">{receiptData.receiptNo}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("donationForm.receiptDate")}</span>
                <span className="font-medium text-foreground">{receiptData.date}</span>
              </div>
              <div className="border-t border-border my-2" />
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("donationForm.receiptDonor")}</span>
                <span className="font-medium text-foreground">{receiptData.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t("donationForm.receiptType")}</span>
                <span className="font-medium text-foreground">{receiptData.donationType}</span>
              </div>
              {receiptData.amount && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{t("donationForm.receiptAmount")}</span>
                  <span className="font-bold text-primary text-lg">₹{Number(receiptData.amount).toLocaleString("en-IN")}</span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-3 animate-fade-up" style={{ animationDelay: "300ms" }}>
              <Button variant="hero" size="xl" className="w-full" onClick={() => generateReceiptPDF(receiptData, t)}>
                <Download className="w-5 h-5" />
                {t("donationForm.downloadReceipt")}
              </Button>
              <Button variant="outline" size="lg" className="w-full" onClick={handleDonateAgain}>
                <RefreshCw className="w-4 h-4" />
                {t("donationForm.donateAgain")}
              </Button>
            </div>
          </div>
        ) : (
          // Donation form
          <>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                <Heart className="w-6 h-6 text-primary" />
                {t("donationForm.title")}
              </DialogTitle>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><User className="w-4 h-4" />{t("donationForm.name")}</FormLabel>
                    <FormControl><Input placeholder={t("volunteer.namePlaceholder")} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Phone className="w-4 h-4" />{t("donationForm.phone")}</FormLabel>
                    <FormControl><Input placeholder="9876543210" type="tel" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Mail className="w-4 h-4" />{t("donationForm.email")}</FormLabel>
                    <FormControl><Input placeholder="email@example.com" type="email" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="donationType" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><Gift className="w-4 h-4" />{t("donationForm.type")}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder={t("donationForm.selectType")} /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {donationOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>{t(option.labelKey)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                {watchDonationType === "money" && (
                  <FormField control={form.control} name="amount" render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><IndianRupee className="w-4 h-4" />{t("donationForm.amount")}</FormLabel>
                      <div className="grid grid-cols-3 gap-2 mb-3">
                        {predefinedAmounts.map((amount) => (
                          <button key={amount} type="button" onClick={() => handleAmountSelect(amount)}
                            className={`py-2 px-3 rounded-lg border text-sm font-medium transition-all ${
                              selectedAmount === amount.toString() ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border hover:border-primary/50"
                            }`}>₹{amount.toLocaleString()}</button>
                        ))}
                      </div>
                      <FormControl>
                        <div className="relative">
                          <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                          <Input placeholder={t("donationForm.otherAmount")} type="number" className="pl-10" {...field}
                            onChange={(e) => { field.onChange(e); setSelectedAmount(e.target.value); }} />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                )}

                <FormField control={form.control} name="message" render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2"><MessageSquare className="w-4 h-4" />{t("donationForm.note")}</FormLabel>
                    <FormControl><Textarea placeholder={t("donationForm.notePlaceholder")} rows={3} {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <Button type="submit" variant="hero" size="xl" className="w-full" disabled={isSubmitting}>
                  <Heart className="w-5 h-5" />
                  {isSubmitting ? t("donationForm.submitting") : t("donationForm.submit")}
                </Button>

                <p className="text-xs text-center text-muted-foreground">{t("donationForm.footer")}</p>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DonationForm;
