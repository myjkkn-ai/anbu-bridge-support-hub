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
import FeedbackSection from "@/components/FeedbackSection";
import Footer from "@/components/Footer";
import { useEffect } from "react";

const Index = () => {
  const openUpiDonation = () => document.getElementById("upi-donate")?.scrollIntoView({ behavior: "smooth" });

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash) requestAnimationFrame(() => document.getElementById(hash)?.scrollIntoView());
  }, []);

  return (
    <div className="min-h-screen bg-background confetti-bg">
      <Header onDonateClick={openUpiDonation} />
      <main className="home-sections">
        <HeroSection onDonateClick={openUpiDonation} />
        <ServicesSection />
        <FacilitiesSection />
        <GallerySection />
        <NewsSection />
        <DonationSection onDonateClick={openUpiDonation} />
        <DonationScanner />
        <VolunteerSection />
        <CourierSection />
        <FeedbackSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
