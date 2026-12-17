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

const Index = () => {
  const openUpiDonation = () => document.getElementById("upi-donate")?.scrollIntoView({ behavior: "smooth" });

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
        <FeedbackSection />
        <ContactSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
