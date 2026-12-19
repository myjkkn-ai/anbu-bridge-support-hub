import { Heart, Facebook, Twitter, Instagram, Youtube, Shield } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/contexts/LanguageContext";

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();

  const quickLinks = [
    { labelKey: "nav.home", href: "#home" },
    { labelKey: "nav.services", href: "#services" },
    { labelKey: "nav.donate", href: "#donate" },
    { labelKey: "footer.volunteers", href: "#volunteer" },
    { labelKey: "nav.contact", href: "#contact" },
  ];

  const legalLinks = [
    { labelKey: "footer.privacy", href: "#" },
    { labelKey: "footer.terms", href: "#" },
    { labelKey: "footer.certificate", href: "#" },
  ];

  const socialLinks = [
    { icon: Facebook, href: "#", label: "Facebook" },
    { icon: Twitter, href: "#", label: "Twitter" },
    { icon: Instagram, href: "#", label: "Instagram" },
    { icon: Youtube, href: "#", label: "Youtube" },
  ];

  return (
    <footer className="site-footer text-background py-16">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-full gradient-hero flex items-center justify-center">
                <Heart className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-xl">Helping Hearts Children Home</span>
            </div>
            <p className="text-background/70 mb-2 text-sm">{t("footer.subtitle")}</p>
            <p className="text-background/70 mb-6 max-w-md">{t("footer.description")}</p>
            <div className="flex gap-3">
              {socialLinks.map((social, index) => (
                <a key={index} href={social.href} aria-label={social.label} className="w-10 h-10 rounded-full bg-background/10 hover:bg-primary flex items-center justify-center transition-colors duration-300">
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">{t("footer.quickLinks")}</h4>
            <ul className="space-y-2">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-background/70 hover:text-primary transition-colors duration-200">{t(link.labelKey)}</a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-lg mb-4">{t("footer.legal")}</h4>
            <ul className="space-y-2">
              {legalLinks.map((link, index) => (
                <li key={index}>
                  <a href={link.href} className="text-background/70 hover:text-primary transition-colors duration-200">{t(link.labelKey)}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-background/10 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-background/60 text-sm text-center md:text-left">
            © {currentYear} Helping Hearts Children Home. {t("footer.copyright")}
          </p>
          <div className="flex items-center gap-4">
            <Link to="/admin-access" className="text-background/40 hover:text-primary text-sm flex items-center gap-1 transition-colors duration-200">
              <Shield className="w-3 h-3" />
              {t("footer.admin")}
            </Link>
            <p className="text-background/60 text-sm flex items-center gap-1">
              <Heart className="w-4 h-4 text-primary" />
              {t("footer.madeWith")}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
