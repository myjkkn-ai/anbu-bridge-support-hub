import { Button } from "@/components/ui/button";
import { Phone, Mail, MapPin, Clock, Send, Loader2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";

const ContactSection = () => {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [formData, setFormData] = useState({ name: "", phone: "", email: "", message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("submit-contact", {
        body: {
          name: formData.name,
          phone: formData.phone,
          email: formData.email || undefined,
          message: formData.message,
        },
      });
      if (error) throw error;

      toast({ title: t("contact.thanks"), description: t("contact.thanksDesc") });
      setFormData({ name: "", phone: "", email: "", message: "" });
    } catch (error) {
      toast({ title: t("contact.errorTitle"), description: t("contact.errorDesc"), variant: "destructive" });
    } finally { setIsSubmitting(false); }
  };

  const contactInfo = [
    { icon: Phone, titleKey: "contact.phone", details: ["+91 97906 13262"], link: "tel:+919790613262" },
    { icon: Mail, titleKey: "contact.email", details: ["lokeshperumals25ucs@jkkn.ac.in"], link: "mailto:lokeshperumals25ucs@jkkn.ac.in" },
    { icon: MapPin, titleKey: "contact.address", details: ["210 Bala Dandayudham Street", "KAS Theatre Road, Gandhipuram", "Erode, Tamil Nadu 638002"] },
    { icon: Clock, titleKey: "contact.hours", details: [t("contact.monSat"), t("contact.timing")] },
  ];

  return (
    <section id="contact" className="py-20 md:py-32">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/10 text-accent mb-4">
            <Phone className="w-4 h-4" />
            <span className="text-sm font-medium">{t("contact.badge")}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("contact.title1")} <span className="text-gradient">{t("contact.title2")}</span>
          </h2>
          <p className="text-muted-foreground text-lg">{t("contact.subtitle")}</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              {contactInfo.map((item, index) => {
                const content = (
                  <>
                    <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                      <item.icon className="w-6 h-6" />
                    </div>
                    <h4 className="font-semibold text-foreground mb-2">{t(item.titleKey)}</h4>
                    {item.details.map((detail, i) => (
                      <p key={i} className="text-sm text-muted-foreground">{detail}</p>
                    ))}
                  </>
                );
                return item.link ? (
                  <a key={index} href={item.link} className="p-5 bg-card rounded-xl border border-border hover:shadow-soft hover:border-primary/30 transition-all duration-300 block cursor-pointer">{content}</a>
                ) : (
                  <div key={index} className="p-5 bg-card rounded-xl border border-border hover:shadow-soft transition-all duration-300">{content}</div>
                );
              })}
            </div>

            <div className="p-6 bg-destructive/10 rounded-xl border border-destructive/20">
              <h4 className="font-semibold text-destructive mb-2">{t("contact.emergency")}</h4>
              <p className="text-muted-foreground text-sm mb-3">{t("contact.emergencyDesc")}</p>
              <div className="flex gap-4">
                <span className="font-bold text-destructive">Childline: 1098</span>
                <span className="font-bold text-destructive">Police: 100</span>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden border border-border shadow-soft">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3912.1!2d77.7208!3d11.3528!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba96f46adcd0001%3A0x7c59e5e5e5e5e5e5!2sGandhipuram%2C%20Erode%2C%20Tamil%20Nadu%20638002!5e0!3m2!1sen!2sin!4v1703000000000"
                width="100%" height="250" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                title="Helping Hearts Children Home - Erode Location"
              />
            </div>
          </div>

          <div className="p-6 md:p-8 bg-card rounded-2xl border border-border shadow-card">
            <h3 className="text-xl font-semibold text-foreground mb-6">{t("contact.sendMessage")}</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">{t("contact.name")}</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" placeholder={t("contact.namePlaceholder")} />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("contact.phone")} *</label>
                  <input type="tel" required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" placeholder={t("contact.phonePlaceholder")} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{t("contact.email")}</label>
                  <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all" placeholder={t("contact.emailPlaceholder")} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">{t("contact.message")}</label>
                <textarea required rows={4} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-4 py-3 rounded-lg border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all resize-none" placeholder={t("contact.messagePlaceholder")} />
              </div>
              <Button variant="hero" size="lg" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                {isSubmitting ? t("contact.sending") : t("contact.send")}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
