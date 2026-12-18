import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Users, BookOpen, Utensils, Heart, MessageCircle, Phone } from "lucide-react";
import { useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { getErrorMessage } from "@/lib/errors";

const VolunteerSection = () => {
  const { toast } = useToast();
  const { t, language } = useLanguage();
  const [formData, setFormData] = useState({ name: "", phone: "", location: "", role: "", studentName: "", studentAge: "", classStandard: "", subjectRequired: "", supportType: "", familyMembers: "", foodAssistanceType: "", foodRequirements: "", personRequiringCare: "", age: "", careType: "", preferredTime: "", counselingType: "", preferredContactMethod: "", message: "", website: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const applicationFormRef = useRef<HTMLDivElement>(null);

  const volunteerRoles = [
    { icon: BookOpen, titleKey: "volunteer.teaching", descKey: "volunteer.teaching.desc", value: "teaching" },
    { icon: Utensils, titleKey: "volunteer.cooking", descKey: "volunteer.cooking.desc", value: "cooking" },
    { icon: Heart, titleKey: "volunteer.care", descKey: "volunteer.care.desc", value: "care" },
    { icon: MessageCircle, titleKey: "volunteer.counseling", descKey: "volunteer.counseling.desc", value: "counseling" },
  ];

  const copy = {
    ta: {
      formTitle: "உதவிக்கான விண்ணப்பம்", applicantName: "விண்ணப்பதாரர் பெயர் *", guardianName: "பெற்றோர் / பாதுகாவலர் பெயர் *", phone: "தொலைபேசி எண் *", location: "வசிப்பிடம் *", studentName: "மாணவர் பெயர் *", studentAge: "மாணவர் வயது *", classStandard: "வகுப்பு / தரம் *", subjectRequired: "தேவையான பாடம் *", supportType: "தேவையான கல்வி உதவி வகை *", familyMembers: "குடும்ப உறுப்பினர்கள் எண்ணிக்கை *", foodAssistanceType: "தேவையான உணவு உதவி வகை *", foodRequirements: "உணவு தேவைகள் *", personRequiringCare: "பராமரிப்பு தேவைப்படுபவர் *", age: "வயது *", careType: "தேவையான பராமரிப்பு வகை *", preferredTime: "விருப்பமான உதவி நேரம் *", counselingType: "தேவையான ஆலோசனை வகை *", preferredContactMethod: "விருப்பமான தொடர்பு முறை *", message: "கூடுதல் செய்தி", messagePlaceholder: "உங்கள் தேவையைப் பற்றி மேலும் எழுதுங்கள்...", selectRole: "சேவையைத் தேர்வு செய்யுங்கள்", submit: "விண்ணப்பத்தைச் சமர்ப்பிக்கவும்", submitting: "சமர்ப்பிக்கிறது...", success: "விண்ணப்பம் பெறப்பட்டது", successDescription: "உங்கள் விண்ணப்பம் பாதுகாப்பாகச் சேமிக்கப்பட்டுள்ளது. நிர்வாகக் குழு பரிசீலிக்கும்.", error: "விண்ணப்பத்தைச் சமர்ப்பிக்க முடியவில்லை", errorDescription: "தேவையான தகவல்களைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.", whatsapp: "WhatsApp மூலம் தொடர்பு", whatsappMessage: "வணக்கம்! உதவி விண்ணப்பம் குறித்து தொடர்புகொள்ள விரும்புகிறேன்.", chooseService: "முதலில் ஒரு சேவையைத் தேர்வு செய்யுங்கள்.", selected: "தேர்ந்தெடுக்கப்பட்ட சேவை",
    },
    en: {
      formTitle: "Help Application", applicantName: "Applicant name *", guardianName: "Parent / guardian name *", phone: "Phone number *", location: "Location *", studentName: "Student name *", studentAge: "Student age *", classStandard: "Class / standard *", subjectRequired: "Subject required *", supportType: "Type of educational support *", familyMembers: "Number of family members *", foodAssistanceType: "Type of food assistance required *", foodRequirements: "Food requirements *", personRequiringCare: "Person requiring care *", age: "Age *", careType: "Type of care required *", preferredTime: "Preferred assistance time *", counselingType: "Type of counselling required *", preferredContactMethod: "Preferred contact method *", message: "Additional message", messagePlaceholder: "Tell us more about your need...", selectRole: "Select a service", submit: "Submit application", submitting: "Submitting...", success: "Application received", successDescription: "Your application has been saved securely for the administration team to review.", error: "Could not submit application", errorDescription: "Please check the required details and try again.", whatsapp: "Contact via WhatsApp", whatsappMessage: "Hello! I would like to contact you about a help application.", chooseService: "Please choose a service first.", selected: "Selected service",
    },
    hi: {
      formTitle: "सहायता आवेदन", applicantName: "आवेदक का नाम *", guardianName: "अभिभावक का नाम *", phone: "फ़ोन नंबर *", location: "स्थान *", studentName: "छात्र का नाम *", studentAge: "छात्र की आयु *", classStandard: "कक्षा / स्तर *", subjectRequired: "विषय *", supportType: "शैक्षिक सहायता का प्रकार *", familyMembers: "परिवार के सदस्यों की संख्या *", foodAssistanceType: "खाद्य सहायता का प्रकार *", foodRequirements: "भोजन की आवश्यकताएं *", personRequiringCare: "देखभाल की आवश्यकता वाला व्यक्ति *", age: "आयु *", careType: "देखभाल का प्रकार *", preferredTime: "पसंदीदा सहायता समय *", counselingType: "परामर्श का प्रकार *", preferredContactMethod: "पसंदीदा संपर्क माध्यम *", message: "अतिरिक्त संदेश", messagePlaceholder: "अपनी आवश्यकता के बारे में और बताएं...", selectRole: "सेवा चुनें", submit: "आवेदन भेजें", submitting: "भेजा जा रहा है...", success: "आवेदन प्राप्त हुआ", successDescription: "आपका आवेदन सुरक्षित रूप से सहेज लिया गया है।", error: "आवेदन भेजा नहीं जा सका", errorDescription: "जानकारी जाँचकर फिर कोशिश करें।", whatsapp: "WhatsApp से संपर्क", whatsappMessage: "नमस्ते! मैं सहायता आवेदन के बारे में बात करना चाहता/चाहती हूं।", chooseService: "पहले एक सेवा चुनें।", selected: "चुनी गई सेवा",
    },
  }[language];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("submit-service-help", {
        body: {
          serviceKey: formData.role,
          applicationKind: "assistance",
          name: formData.name,
          phone: formData.phone,
          location: formData.location,
          studentName: formData.studentName,
          guardianName: formData.name,
          studentAge: formData.studentAge,
          classStandard: formData.classStandard,
          subjectRequired: formData.subjectRequired,
          supportType: formData.supportType,
          familyMembers: formData.familyMembers,
          foodAssistanceType: formData.foodAssistanceType,
          foodRequirements: formData.foodRequirements,
          personRequiringCare: formData.personRequiringCare,
          age: formData.age,
          careType: formData.careType,
          preferredTime: formData.preferredTime,
          counselingType: formData.counselingType,
          preferredContactMethod: formData.preferredContactMethod,
          message: formData.message || undefined,
          website: formData.website,
        },
      });
      if (error) throw error;

      toast({ title: copy.success, description: copy.successDescription });
      setFormData({ name: "", phone: "", location: "", role: "", studentName: "", studentAge: "", classStandard: "", subjectRequired: "", supportType: "", familyMembers: "", foodAssistanceType: "", foodRequirements: "", personRequiringCare: "", age: "", careType: "", preferredTime: "", counselingType: "", preferredContactMethod: "", message: "", website: "" });
    } catch (error: unknown) {
      toast({ title: copy.error, description: getErrorMessage(error, copy.errorDescription), variant: "destructive" });
    } finally { setIsSubmitting(false); }
  };

  const handleWhatsApp = () => {
    const message = encodeURIComponent(formData.role ? `${copy.whatsappMessage} ${t(`volunteer.${formData.role}`)}` : copy.whatsappMessage);
    window.open(`https://wa.me/919790613262?text=${message}`, "_blank");
  };

  const selectVolunteerRole = (role: string) => {
    setFormData((current) => ({ ...current, role }));
    applicationFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="volunteer" className="py-20 md:py-32 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary mb-4">
            <Users className="w-4 h-4" />
            <span className="text-sm font-medium">{t("volunteer.badge")}</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            {t("volunteer.title1")} <span className="text-gradient">{t("volunteer.title2")}</span>
          </h2>
          <p className="text-muted-foreground text-lg">{t("volunteer.subtitle")}</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {volunteerRoles.map((role, index) => (
            <button key={index} type="button" onClick={() => selectVolunteerRole(role.value)} aria-label={`${t(role.titleKey)} தேர்வு செய்யுங்கள்`} className="text-center p-6 bg-card rounded-2xl border border-border hover:shadow-card transition-all duration-300 w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2">
              <div className="w-16 h-16 rounded-full gradient-hope flex items-center justify-center mx-auto mb-4 shadow-soft">
                <role.icon className="w-8 h-8 text-secondary-foreground" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{t(role.titleKey)}</h3>
              <p className="text-sm text-muted-foreground">{t(role.descKey)}</p>
            </button>
          ))}
        </div>

        <div ref={applicationFormRef} className="max-w-2xl mx-auto mb-12" tabIndex={-1}>
          <div className="bg-card rounded-3xl border border-border p-8 shadow-soft">
            <h3 className="text-2xl font-bold text-foreground mb-6 text-center">{copy.formTitle}</h3>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{formData.role === "teaching" ? copy.guardianName : copy.applicantName}</label>
                  <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">{copy.phone}</label>
                  <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+91 98765 43210" required />
                </div>
              </div>
              <div>
                <label htmlFor="volunteer-role" className="block text-sm font-medium text-foreground mb-2">{copy.selected}</label>
                <select id="volunteer-role" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })} required className="w-full px-3 py-2 rounded-md border border-input bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                  <option value="">{copy.selectRole}</option>
                  <option value="teaching">{t("volunteer.teaching")}</option>
                  <option value="cooking">{t("volunteer.cooking")}</option>
                  <option value="care">{t("volunteer.care")}</option>
                  <option value="counseling">{t("volunteer.counseling")}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">{copy.location}</label>
                <Input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} required />
              </div>
              {formData.role === "teaching" && <>
                <div className="grid sm:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-foreground mb-2">{copy.studentName}</label><Input value={formData.studentName} onChange={(e) => setFormData({ ...formData, studentName: e.target.value })} required /></div><div><label className="block text-sm font-medium text-foreground mb-2">{copy.studentAge}</label><Input type="number" min="3" max="25" value={formData.studentAge} onChange={(e) => setFormData({ ...formData, studentAge: e.target.value })} required /></div></div>
                <div className="grid sm:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-foreground mb-2">{copy.classStandard}</label><Input value={formData.classStandard} onChange={(e) => setFormData({ ...formData, classStandard: e.target.value })} required /></div><div><label className="block text-sm font-medium text-foreground mb-2">{copy.subjectRequired}</label><Input value={formData.subjectRequired} onChange={(e) => setFormData({ ...formData, subjectRequired: e.target.value })} required /></div></div>
                <div><label className="block text-sm font-medium text-foreground mb-2">{copy.supportType}</label><Input value={formData.supportType} onChange={(e) => setFormData({ ...formData, supportType: e.target.value })} required /></div>
              </>}
              {formData.role === "cooking" && <>
                <div className="grid sm:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-foreground mb-2">{copy.familyMembers}</label><Input type="number" min="1" max="50" value={formData.familyMembers} onChange={(e) => setFormData({ ...formData, familyMembers: e.target.value })} required /></div><div><label className="block text-sm font-medium text-foreground mb-2">{copy.foodAssistanceType}</label><Input value={formData.foodAssistanceType} onChange={(e) => setFormData({ ...formData, foodAssistanceType: e.target.value })} required /></div></div>
                <div><label className="block text-sm font-medium text-foreground mb-2">{copy.foodRequirements}</label><Textarea value={formData.foodRequirements} onChange={(e) => setFormData({ ...formData, foodRequirements: e.target.value })} required rows={3} /></div>
              </>}
              {formData.role === "care" && <>
                <div className="grid sm:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-foreground mb-2">{copy.personRequiringCare}</label><Input value={formData.personRequiringCare} onChange={(e) => setFormData({ ...formData, personRequiringCare: e.target.value })} required /></div><div><label className="block text-sm font-medium text-foreground mb-2">{copy.age}</label><Input type="number" min="0" max="120" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} required /></div></div>
                <div className="grid sm:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-foreground mb-2">{copy.careType}</label><Input value={formData.careType} onChange={(e) => setFormData({ ...formData, careType: e.target.value })} required /></div><div><label className="block text-sm font-medium text-foreground mb-2">{copy.preferredTime}</label><Input value={formData.preferredTime} onChange={(e) => setFormData({ ...formData, preferredTime: e.target.value })} required /></div></div>
              </>}
              {formData.role === "counseling" && <>
                <div className="grid sm:grid-cols-2 gap-4"><div><label className="block text-sm font-medium text-foreground mb-2">{copy.age}</label><Input type="number" min="0" max="120" value={formData.age} onChange={(e) => setFormData({ ...formData, age: e.target.value })} required /></div><div><label className="block text-sm font-medium text-foreground mb-2">{copy.preferredContactMethod}</label><Input value={formData.preferredContactMethod} onChange={(e) => setFormData({ ...formData, preferredContactMethod: e.target.value })} required /></div></div>
                <div><label className="block text-sm font-medium text-foreground mb-2">{copy.counselingType}</label><Input value={formData.counselingType} onChange={(e) => setFormData({ ...formData, counselingType: e.target.value })} required /></div>
              </>}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="application-website">Website</label>
                <input id="application-website" tabIndex={-1} autoComplete="off" value={formData.website} onChange={(event) => setFormData({ ...formData, website: event.target.value })} />
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">{copy.message}</label>
                <Textarea value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} placeholder={copy.messagePlaceholder} rows={3} />
              </div>
              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Button type="submit" size="lg" className="flex-1" disabled={isSubmitting}>
                  <Users className="w-5 h-5 mr-2" />
                  {isSubmitting ? copy.submitting : copy.submit}
                </Button>
                <Button type="button" variant="outline" size="lg" onClick={handleWhatsApp} className="flex-1 bg-green-500/10 border-green-500/30 text-green-600 hover:bg-green-500 hover:text-white">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  {copy.whatsapp}
                </Button>
              </div>
            </form>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-3xl gradient-hero p-8 md:p-12">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
          <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl md:text-3xl font-bold text-primary-foreground mb-4">{t("volunteer.ctaTitle")}</h3>
              <p className="text-primary-foreground/80 mb-6">{t("volunteer.ctaDesc")}</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="outline" size="lg" onClick={handleWhatsApp} className="bg-green-500/20 border-green-400/50 text-primary-foreground hover:bg-green-500 hover:text-white">
                  <MessageCircle className="w-5 h-5" />
                  {t("volunteer.whatsappContact")}
                </Button>
                <Button variant="ghost" size="lg" className="text-primary-foreground hover:bg-primary-foreground/10" asChild>
                  <a href="tel:+919790613262">
                    <Phone className="w-5 h-5" />
                    {t("volunteer.directCall")}
                  </a>
                </Button>
              </div>
            </div>
            <div className="hidden md:flex justify-center">
              <div className="relative">
                <div className="w-48 h-48 rounded-full bg-primary-foreground/20 flex items-center justify-center">
                  <div className="w-36 h-36 rounded-full bg-primary-foreground/30 flex items-center justify-center">
                    <Users className="w-16 h-16 text-primary-foreground" />
                  </div>
                </div>
                <div className="absolute -top-4 -right-4 w-16 h-16 rounded-full bg-primary-foreground/20 flex items-center justify-center animate-float">
                  <Heart className="w-8 h-8 text-primary-foreground" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VolunteerSection;
