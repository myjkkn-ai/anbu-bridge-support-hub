import { Button } from "@/components/ui/button";
import { Heart, Menu, X, User, AlertTriangle, LogIn, MessageCircleHeart } from "lucide-react";
import { useState, useEffect } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import GlobalSearch from "@/components/GlobalSearch";
import { guestSessionEvent, isGuestMode } from "@/lib/guest-session";

interface HeaderProps {
  onDonateClick?: () => void;
}

const Header = ({ onDonateClick }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session?.user);
      setIsGuest(!session?.user && isGuestMode());
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setIsLoggedIn(!!session?.user);
      setIsGuest(!session?.user && isGuestMode());
    });
    const updateGuestStatus = () => setIsGuest(isGuestMode());
    window.addEventListener(guestSessionEvent, updateGuestStatus);
    return () => {
      subscription.unsubscribe();
      window.removeEventListener(guestSessionEvent, updateGuestStatus);
    };
  }, []);

  // Close menu on route change / scroll
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isMenuOpen]);

  const navItems = [
    { label: t("nav.home"), href: "#home" },
    { label: t("nav.services"), href: "#services" },
    { label: t("nav.facilities"), href: "#facilities" },
    { label: t("nav.gallery"), href: "#gallery" },
    { label: t("nav.news"), href: "#news" },
    { label: t("nav.needs"), href: "/needs", isRoute: true },
    { label: t("nav.donate"), href: "#donate" },
    { label: t("nav.courier"), href: "#courier" },
    { label: t("nav.contact"), href: "#contact" },
  ];

  return (
    <header className="site-header fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-3 sm:px-4">
        <div className="flex items-center justify-between h-14 sm:h-16 md:h-20">
          <a href="#home" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full gradient-hero flex items-center justify-center shadow-soft">
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-base sm:text-lg md:text-xl text-foreground truncate max-w-[140px] sm:max-w-none">
              Helping Hearts
            </span>
          </a>

          <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {navItems.map((item) =>
              item.isRoute ? (
                <button
                  key={item.href}
                  onClick={() => navigate(item.href)}
                  className="px-2.5 py-2 text-muted-foreground hover:text-foreground transition-colors duration-200 rounded-lg hover:bg-muted text-sm whitespace-nowrap"
                >
                  {item.label}
                </button>
              ) : (
                <a
                  key={item.href}
                  href={item.href}
                  className="px-2.5 py-2 text-muted-foreground hover:text-foreground transition-colors duration-200 rounded-lg hover:bg-muted text-sm whitespace-nowrap"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="hidden lg:flex items-center gap-2">
            <LanguageSwitcher />
            <GlobalSearch />
            {isGuest && <span className="text-xs font-medium text-muted-foreground px-2 py-1 rounded-full bg-muted">Guest</span>}
            <Button variant="outline" size="sm" onClick={() => navigate(isLoggedIn ? "/donor-dashboard" : "/login")}>
              <User className="w-4 h-4" />
              {isLoggedIn ? t("nav.dashboard") : isGuest ? "Sign in" : t("nav.login")}
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate("/chat")}>
              <MessageCircleHeart className="w-4 h-4" />
              AI உதவி
            </Button>
            <Button variant="hero" size="default" onClick={onDonateClick}>
              <Heart className="w-4 h-4" />
              {t("nav.help")}
            </Button>
          </div>

          {/* Mobile actions */}
          <div className="flex lg:hidden items-center gap-1">
            <LanguageSwitcher />
            <GlobalSearch />
            <button
              className="p-2 rounded-lg hover:bg-muted transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5 sm:w-6 sm:h-6 text-foreground" />
              ) : (
                <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu - Full screen overlay */}
        {isMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-14 sm:top-16 bg-background/98 backdrop-blur-lg z-40 animate-fade-in overflow-y-auto">
            <nav className="flex flex-col p-4 pb-8 gap-1">
              {navItems.map((item) =>
                item.isRoute ? (
                  <button
                    key={item.href}
                    onClick={() => {
                      setIsMenuOpen(false);
                      navigate(item.href);
                    }}
                    className="px-4 py-3.5 text-foreground hover:text-primary transition-colors duration-200 rounded-xl hover:bg-muted text-left text-base font-medium"
                  >
                    {item.label}
                  </button>
                ) : (
                  <a
                    key={item.href}
                    href={item.href}
                    className="px-4 py-3.5 text-foreground hover:text-primary transition-colors duration-200 rounded-xl hover:bg-muted text-base font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                )
              )}
              <div className="border-t border-border my-3" />
              <div className="px-1 pb-2">
                <GlobalSearch />
              </div>
              {isGuest && <p className="px-3 text-xs text-muted-foreground">Browsing as Guest — sign in for account-only features.</p>}
              <Button
                variant="outline"
                size="lg"
                className="w-full justify-center"
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate(isLoggedIn ? "/donor-dashboard" : "/login");
                }}
              >
                <LogIn className="w-4 h-4" />
                {isLoggedIn ? t("nav.dashboard") : isGuest ? "Sign in" : t("nav.login")}
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="w-full justify-center mt-2"
                onClick={() => {
                  setIsMenuOpen(false);
                  navigate("/chat");
                }}
              >
                <MessageCircleHeart className="w-4 h-4" />
                AI உதவி
              </Button>
              <Button
                variant="hero"
                size="lg"
                className="w-full justify-center mt-2"
                onClick={() => {
                  setIsMenuOpen(false);
                  onDonateClick?.();
                }}
              >
                <Heart className="w-4 h-4" />
                {t("nav.help")}
              </Button>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
