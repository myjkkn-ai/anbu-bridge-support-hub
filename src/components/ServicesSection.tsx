import { GraduationCap, HeartPulse, Home, Utensils, Shield, Brain } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

const ServicesSection = () => {
  const { t } = useLanguage();

  const services = [
    { icon: GraduationCap, titleKey: "services.education.title", descKey: "services.education.desc", color: "primary", slug: "education" },
    { icon: HeartPulse, titleKey: "services.health.title", descKey: "services.health.desc", color: "secondary", slug: "healthcare" },
    { icon: Utensils, titleKey: "services.food.title", descKey: "services.food.desc", color: "accent", slug: "food" },
    { icon: Home, titleKey: "services.shelter.title", descKey: "services.shelter.desc", color: "primary", slug: "shelter" },
    { icon: Shield, titleKey: "services.protection.title", descKey: "services.protection.desc", color: "secondary", slug: "protection" },
    { icon: Brain, titleKey: "services.mental.title", descKey: "services.mental.desc", color: "accent", slug: "mental-health" },
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case "primary": return "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground";
      case "secondary": return "bg-secondary/10 text-secondary group-hover:bg-secondary group-hover:text-secondary-foreground";
      case "accent": return "bg-accent/10 text-accent group-hover:bg-accent group-hover:text-accent-foreground";
      default: return "bg-primary/10 text-primary";
    }
  };

  return (
    <section id="services" className="py-20 md:py-32 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary mb-4">
            <span className="text-sm font-medium">{t("services.badge")}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("services.title1")} <span className="text-gradient">{t("services.title2")}</span>
          </h2>
          <p className="text-muted-foreground text-lg">{t("services.subtitle")}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <Link key={index} to={`/services/${service.slug}`} aria-label={`View details for ${t(service.titleKey)}`} className="group block p-6 bg-card rounded-2xl border border-border hover:shadow-card transition-all duration-300 hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 ${getColorClasses(service.color)}`}>
                <service.icon className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-semibold text-foreground mb-2">{t(service.titleKey)}</h3>
              <p className="text-muted-foreground">{t(service.descKey)}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
