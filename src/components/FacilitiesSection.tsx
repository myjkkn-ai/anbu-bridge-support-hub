import { Building2, Utensils, Droplets, Wifi, Car, Shield, Bed, BookOpen, Dumbbell, Trees, Tv, Shirt } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";

const FacilitiesSection = () => {
  const { t } = useLanguage();

  const facilities = [
    { icon: Building2, titleKey: "facilities.building", descKey: "facilities.building.desc", slug: "commercial-building" },
    { icon: Bed, titleKey: "facilities.bedrooms", descKey: "facilities.bedrooms.desc", slug: "dormitory-rooms" },
    { icon: Utensils, titleKey: "facilities.kitchen", descKey: "facilities.kitchen.desc", slug: "kitchen-dining-hall" },
    { icon: BookOpen, titleKey: "facilities.library", descKey: "facilities.library.desc", slug: "library-study-room" },
    { icon: Dumbbell, titleKey: "facilities.playground", descKey: "facilities.playground.desc", slug: "playground-gymnasium" },
    { icon: Trees, titleKey: "facilities.garden", descKey: "facilities.garden.desc", slug: "garden-greenery" },
    { icon: Droplets, titleKey: "facilities.water", descKey: "facilities.water.desc", slug: "clean-drinking-water" },
    { icon: Wifi, titleKey: "facilities.internet", descKey: "facilities.internet.desc", slug: "internet-facility" },
    { icon: Tv, titleKey: "facilities.entertainment", descKey: "facilities.entertainment.desc", slug: "entertainment" },
    { icon: Shield, titleKey: "facilities.security", descKey: "facilities.security.desc", slug: "security" },
    { icon: Car, titleKey: "facilities.transport", descKey: "facilities.transport.desc", slug: "transportation" },
    { icon: Shirt, titleKey: "facilities.uniform", descKey: "facilities.uniform.desc", slug: "uniform-clothing" },
  ];

  return (
    <section id="facilities" className="py-20 md:py-32">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary mb-4">
            <Building2 className="w-4 h-4" />
            <span className="text-sm font-medium">{t("facilities.badge")}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("facilities.title1")} <span className="text-gradient">{t("facilities.title2")}</span>
          </h2>
          <p className="text-muted-foreground text-lg">{t("facilities.subtitle")}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {facilities.map((facility) => (
            <Link
              key={facility.slug}
              to={`/facilities/${facility.slug}`}
              aria-label={`View details for ${t(facility.titleKey)}`}
              className="group block p-5 bg-card rounded-xl border border-border hover:shadow-soft hover:border-primary/30 transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <facility.icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">{t(facility.titleKey)}</h3>
              <p className="text-sm text-muted-foreground">{t(facility.descKey)}</p>
            </Link>
          ))}
        </div>

        <div className="mt-16 grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="text-center p-6 bg-primary/5 rounded-2xl">
            <p className="text-4xl font-bold text-primary mb-2">50+</p>
            <p className="text-muted-foreground">{t("facilities.stat.children")}</p>
          </div>
          <div className="text-center p-6 bg-secondary/5 rounded-2xl">
            <p className="text-4xl font-bold text-secondary mb-2">15+</p>
            <p className="text-muted-foreground">{t("facilities.stat.staff")}</p>
          </div>
          <div className="text-center p-6 bg-accent/5 rounded-2xl">
            <p className="text-4xl font-bold text-accent mb-2">10+</p>
            <p className="text-muted-foreground">{t("facilities.stat.experience")}</p>
          </div>
          <div className="text-center p-6 bg-primary/5 rounded-2xl">
            <p className="text-4xl font-bold text-primary mb-2">100%</p>
            <p className="text-muted-foreground">{t("facilities.stat.transparency")}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FacilitiesSection;
