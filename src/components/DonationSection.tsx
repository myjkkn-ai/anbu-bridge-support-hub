import { Button } from "@/components/ui/button";
import { Heart, BookOpen, Shirt, Stethoscope, Wallet, Gift } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Link } from "react-router-dom";

interface DonationSectionProps {
  onDonateClick?: () => void;
}

const DonationSection = ({ onDonateClick }: DonationSectionProps) => {
  const { t } = useLanguage();

  const donationTypes = [
    { icon: Wallet, titleKey: "donate.financial", descKey: "donate.financial.desc", modulePath: "/support/financial-aid" },
    { icon: BookOpen, titleKey: "donate.books", descKey: "donate.books.desc", modulePath: "/support/books" },
    { icon: Shirt, titleKey: "donate.clothes", descKey: "donate.clothes.desc", modulePath: "/support/clothes" },
    { icon: Stethoscope, titleKey: "donate.medical", descKey: "donate.medical.desc", modulePath: "/support/medical-aid" },
    { icon: Gift, titleKey: "donate.toys", descKey: "donate.toys.desc", modulePath: "/support/toys" },
    { icon: Heart, titleKey: "donate.foodItems", descKey: "donate.foodItems.desc", modulePath: "/support/food-items" },
  ];

  return (
    <section id="donate" className="py-20 md:py-32">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
              <Heart className="w-4 h-4" />
              <span className="text-sm font-medium">{t("donate.badge")}</span>
            </div>
            
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              {t("donate.title1")} <span className="text-gradient">{t("donate.title2")}</span>
            </h2>
            
            <p className="text-muted-foreground text-lg mb-6">{t("donate.description")}</p>

            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <div className="w-2 h-2 rounded-full bg-secondary" />
                </div>
                <p className="text-muted-foreground">
                  <span className="font-medium text-foreground">{t("donate.transparency")}</span> {t("donate.transparency.desc")}
                </p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <div className="w-2 h-2 rounded-full bg-secondary" />
                </div>
                <p className="text-muted-foreground">
                  <span className="font-medium text-foreground">{t("donate.taxExempt")}</span> {t("donate.taxExempt.desc")}
                </p>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-secondary/20 flex items-center justify-center flex-shrink-0 mt-1">
                  <div className="w-2 h-2 rounded-full bg-secondary" />
                </div>
                <p className="text-muted-foreground">
                  <span className="font-medium text-foreground">{t("donate.directImpact")}</span> {t("donate.directImpact.desc")}
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Button variant="hero" size="xl" onClick={() => document.getElementById('upi-donate')?.scrollIntoView({ behavior: 'smooth' })}>
                <Heart className="w-5 h-5" />
                {t("hero.donateNow")}
              </Button>
              <Button variant="outline" size="lg" onClick={() => document.getElementById('upi-donate')?.scrollIntoView({ behavior: 'smooth' })}>
                {t("donate.learnMore")}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {donationTypes.map((type, index) => (
              <Link
                key={index}
                to={type.modulePath}
                className="group block p-4 bg-card rounded-xl border border-border hover:border-primary/30 hover:shadow-soft transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                  <type.icon className="w-6 h-6" />
                </div>
                <h4 className="font-semibold text-foreground text-sm mb-1">{t(type.titleKey)}</h4>
                <p className="text-xs text-muted-foreground">{t(type.descKey)}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DonationSection;
