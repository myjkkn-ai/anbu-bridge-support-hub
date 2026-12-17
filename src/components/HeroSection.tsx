import { Button } from "@/components/ui/button";
import { Heart, Users, HandHeart, Sparkles, MessageCircleHeart } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useNavigate } from "react-router-dom";
import VisitorCounter from "@/components/VisitorCounter";

interface HeroSectionProps {
  onDonateClick?: () => void;
}

const HeroSection = ({ onDonateClick }: HeroSectionProps) => {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <section id="home" className="relative min-h-screen flex items-center pt-20 overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-pulse-soft" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-pulse-soft animation-delay-400" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-6 animate-fade-up">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">{t("hero.badge")}</span>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 animate-fade-up animation-delay-200">
              {t("hero.title1")}{" "}
              <span className="text-gradient">{t("hero.title2")}</span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0 animate-fade-up animation-delay-400">
              {t("hero.description")}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start animate-fade-up animation-delay-600">
              <Button variant="hero" size="xl" onClick={onDonateClick}>
                <Heart className="w-5 h-5" />
                {t("hero.donateNow")}
              </Button>
              <Button variant="outline" size="xl" onClick={() => document.getElementById('volunteer')?.scrollIntoView({ behavior: 'smooth' })}>
                <Users className="w-5 h-5" />
                {t("hero.joinVolunteer")}
              </Button>
              <Button variant="default" size="xl" onClick={() => navigate("/chat")}>
                <MessageCircleHeart className="w-5 h-5" />
                AI உதவி
              </Button>
            </div>

            <div className="mt-6 animate-fade-up animation-delay-600">
              <VisitorCounter />
            </div>

            <div className="grid grid-cols-4 gap-4 mt-6 animate-fade-up animation-delay-600">
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-primary">500+</div>
                <div className="text-xs text-muted-foreground">{t("hero.children")}</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-secondary">200+</div>
                <div className="text-xs text-muted-foreground">{t("hero.elderly")}</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-accent">150+</div>
                <div className="text-xs text-muted-foreground">{t("hero.volunteers")}</div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl md:text-3xl font-bold text-primary">10+</div>
                <div className="text-xs text-muted-foreground">{t("hero.years")}</div>
              </div>
            </div>
          </div>

          <div className="relative hidden lg:block pointer-events-none">
            <div className="relative w-full aspect-square max-w-lg mx-auto">
              <div className="absolute inset-0 rounded-full gradient-hero opacity-20 animate-pulse-soft" />
              <div className="absolute top-10 left-10 p-4 bg-card rounded-2xl shadow-card animate-float">
                <Heart className="w-8 h-8 text-primary mb-2" />
                <div className="text-sm font-medium text-foreground">{t("hero.education")}</div>
              </div>
              <div className="absolute top-1/3 right-0 p-4 bg-card rounded-2xl shadow-card animate-float animation-delay-200">
                <Users className="w-8 h-8 text-secondary mb-2" />
                <div className="text-sm font-medium text-foreground">{t("hero.care")}</div>
              </div>
              <div className="absolute bottom-20 left-5 p-4 bg-card rounded-2xl shadow-card animate-float animation-delay-400">
                <HandHeart className="w-8 h-8 text-accent mb-2" />
                <div className="text-sm font-medium text-foreground">{t("hero.donation")}</div>
              </div>
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full gradient-hero flex items-center justify-center shadow-glow">
                <Heart className="w-16 h-16 text-primary-foreground" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
