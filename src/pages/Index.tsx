import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import ServicesSection from "@/components/ServicesSection";
import FacilitiesSection from "@/components/FacilitiesSection";
import GallerySection from "@/components/GallerySection";
import NewsSection from "@/components/NewsSection";
import DonationSection from "@/components/DonationSection";
import DonationScanner from "@/components/DonationScanner";
import VolunteerSection from "@/components/VolunteerSection";
import CourierSection from "@/components/CourierSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import Login from "@/pages/Login";

const Index = () => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);

  const openUpiDonation = () => document.getElementById("upi-donate")?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setIsLoggedIn(!!session?.user);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setIsLoggedIn(!!session?.user);
    });
    return () => subscription.unsubscribe();
  }, []);

  // Show loading while checking auth
  if (isLoggedIn === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Not logged in → show login page
  if (!isLoggedIn) {
    return <Login />;
  }

  return (
    <div className="min-h-screen bg-background confetti-bg">
      <Header onDonateClick={openUpiDonation} />
      <main>
        <HeroSection onDonateClick={openUpiDonation} />
        <ServicesSection />
        <FacilitiesSection />
        <GallerySection />
        <NewsSection />
        <DonationSection onDonateClick={openUpiDonation} />
        <DonationScanner />
        <VolunteerSection />
        <CourierSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
