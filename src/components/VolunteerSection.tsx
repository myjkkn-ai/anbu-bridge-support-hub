import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Users, BookOpen, Utensils, Heart, Calendar, MessageCircle, Phone } from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { getErrorMessage } from "@/lib/errors";

const VolunteerSection = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ name: "", phone: "", address: "", age: "", role: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const applicationFormRef = useRef<HTMLDivElement>(null);

  const volunteerRoles = [
    { icon: BookOpen, titleKey: "volunteer.teaching", descKey: "volunteer.teaching.desc", value: "teaching" },
    { icon: Utensils, titleKey: "volunteer.cooking", descKey: "volunteer.cooking.desc", value: "cooking" },
    { icon: Heart, titleKey: "volunteer.care", descKey: "volunteer.care.desc", value: "care" },
    { icon: MessageCircle, titleKey: "volunteer.counseling", descKey: "volunteer.counseling.desc", value: "counseling" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("submit-volunteer", {
        body: {
          name: formData.name,
          phone: formData.phone,
          address: formData.address,
          age: formData.age,
          role: formData.role,
          message: formData.message || undefined,
        },
      });
      if (error) throw error;

      toast({ title: t("volunteer.success"), description: t("volunteer.successDesc") });
      setFormData({ name: "", phone: "", address: "", age: "", role: "", message: "" });
    } catch (error: unknown) {
      toast({ title: t("volunteer.error"), description: getErrorMessage(error, t("volunteer.errorDesc")), variant: "destructive" });
    } finally { setIsSubmitting(false); }
  };

  const handleWhatsApp = () => {
    const message = encodeURIComponent(t("volunteer.whatsappMsg"));
    window.open(`https://wa.me/919790613262?text=${message}`, "_blank");
  };

  const selectVolunteerRole = (role: string) => {
    setFormData((current) => ({ ...current, role }));
    applicationFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="volunteer" className="py-20 md:py-32 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary mb-4">
            <Users className="w-4 h-4" />
            <span className="text-sm font-medium">{t("volunteer.badge")}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("volunteer.title1")} <span className="text-gradient">{t("volunteer.title2")}</span>
          </h2>
          <p className="text-muted-foreground text-lg">{t("volunteer.subtitle")}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {volunteerRoles.map((role, index) => (
            <button key={index} type="button" onClick={() => selectVolunteerRole(role.value)} aria-label={`${t(role.titleKey)} தேர்வு செய்யுங்கள்`} className="text-center p-6 bg-card rounded-2xl border border-border hover:shadow-card transition-all duration-300 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              <div className="w-16 h-16 rounded-full gradient-hope flex items-center justify-center mx-auto mb-4 shadow-soft">
                <role.icon className="w-8 h-8 text-secondary-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{t(role.titleKey)}</h3>
              <p className="text-sm text-muted-foreground">{t(role.descKey)}</p>
            </button>
          ))}
        </div>

        <div ref={applicationFormRef} className="max-w-2xl mx-auto mb-12" tabIndex={-1}>
          <div className="bg-card rounded-3xl border border-border p-8 shadow-soft">
            <h3 className="text-2xl font-bold text-foreground mb-6 text-center">{t("volunteer.registerTitle")}</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("volunteer.name")}</label>
                  <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder={t("volunteer.namePlaceholder")} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("volunteer.phone")}</label>
                  <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+91 98765 43210" required />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("volunteer.address")}</label>
                  <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder={t("volunteer.addressPlaceholder")} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("volunteer.age")}</label>
                  <Input type="number" min="15" max="100" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} placeholder={t("volunteer.agePlaceholder")} required />
                </div>
              </div>
              <div>
                <label htmlFor="volunteer-role" className="block text-sm font-medium text-foreground mb-2">{t("volunteer.role")}</label>
                <select id="volunteer-role" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} required className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                  <option value="">{t("volunteer.selectRole")}</option>
                  <option value="teaching">{t("volunteer.teaching")}</option>
                  <option value="cooking">{t("volunteer.cooking")}</option>
                  <option value="care">{t("volunteer.care")}</option>
                  <option value="counseling">{t("volunteer.counseling")}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">{t("volunteer.message")}</label>
                <Textarea value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder={t("volunteer.messagePlaceholder")} rows={3} />
              </div>
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Button type="submit" size="lg" className="flex-1" disabled={isSubmitting}>
                  <Users className="w-5 h-5 mr-2" />
                  {isSubmitting ? t("volunteer.submitting") : t("volunteer.submit")}
                </Button>
                <Button type="button" variant="outline" size="lg" onClick={handleWhatsApp} className="flex-1 bg-green-500/10 border-green-500/30 text-green-600 hover:bg-green-500 hover:text-white">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  {t("volunteer.whatsapp")}
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl gradient-hero p-8 md:p-12">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-4">{t("volunteer.ctaTitle")}</h3>
              <p className="text-primary-foreground/80 mb-6">{t("volunteer.ctaDesc")}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="outline" size="lg" onClick={handleWhatsApp} className="bg-green-500/20 border-green-400/50 text-primary-foreground hover:bg-green-500 hover:text-white">
                  <MessageCircle className="w-5 h-5" />
                  {t("volunteer.whatsappContact")}
                </Button>
                <Button variant="ghost" size="lg" className="text-primary-foreground hover:bg-primary-foreground/10" asChild>
                  <a href="tel:+919790613262">
                    <Phone className="w-5 h-5" />
                    {t("volunteer.directCall")}
                  </a>
                </Button>
              </div>
            </div>
            <div className="hidden md:flex justify-center">
              <div className="relative">
                <div className="w-48 h-48 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <div className="w-36 h-36 rounded-full bg-primary-foreground/30 flex items-center justify-center">
                    <Users className="w-16 h-16 text-primary-foreground" />
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-primary-foreground/20 flex items-center justify-center animate-float">
                  <Heart className="w-8 h-8 text-primary-foreground" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VolunteerSection;
