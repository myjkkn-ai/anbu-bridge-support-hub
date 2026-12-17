import type { Language } from "@/contexts/LanguageContext";

export type ModuleKey = "books" | "clothes" | "medical-aid" | "toys" | "food-items" | "financial-aid";
type Localized = Record<Language, string>;

const text = (en: string, ta: string, hi: string): Localized => ({ en, ta, hi });

export interface ModuleDefinition {
  key: ModuleKey;
  title: Localized;
  eyebrow: Localized;
  description: Localized;
  requestLabel: Localized;
  donateLabel?: Localized;
  categories: Localized[];
}

export const facilityModules: Record<ModuleKey, ModuleDefinition> = {
  books: {
    key: "books", eyebrow: text("Digital Library", "டிஜிட்டல் நூலகம்", "डिजिटल लाइब्रेरी"), title: text("Books & Learning", "புத்தகங்கள் மற்றும் கற்றல்", "पुस्तकें और सीखना"),
    description: text("Browse published learning materials and stories. Administrators publish every book and chapter before it appears here.", "வெளியிடப்பட்ட கற்றல் பொருட்கள் மற்றும் கதைகளைப் பாருங்கள். நிர்வாகி வெளியிடும் புத்தகங்களும் அத்தியாயங்களும் மட்டுமே இங்கே காணப்படும்.", "प्रकाशित सीखने की सामग्री और कहानियां देखें। व्यवस्थापक द्वारा प्रकाशित पुस्तकें और अध्याय ही यहां दिखाई देंगे।"),
    requestLabel: text("Request learning material", "கற்றல் பொருளைக் கோருங்கள்", "सीखने की सामग्री का अनुरोध करें"), donateLabel: text("Donate books", "புத்தகங்கள் வழங்குங்கள்", "पुस्तकें दान करें"),
    categories: [text("School Books", "பள்ளிப் புத்தகங்கள்", "स्कूल पुस्तकें"), text("College Books", "கல்லூரி புத்தகங்கள்", "कॉलेज पुस्तकें"), text("Story Books", "கதை புத்தகங்கள்", "कहानी की किताबें"), text("General Knowledge", "பொது அறிவு", "सामान्य ज्ञान"), text("Motivational Books", "ஊக்கப் புத்தகங்கள்", "प्रेरक पुस्तकें"), text("Competitive Exams", "போட்டி தேர்வுகள்", "प्रतियोगी परीक्षाएं"), text("Language Learning", "மொழி கற்றல்", "भाषा सीखना")],
  },
  clothes: {
    key: "clothes", eyebrow: text("Clothing Collection", "உடை சேகரிப்பு", "कपड़ों का संग्रह"), title: text("Clothes", "உடைகள்", "कपड़े"),
    description: text("Find administrator-published clothing listings. Each listing can include age, size, condition, quantity, and availability.", "நிர்வாகி வெளியிட்ட உடை பட்டியல்களைப் பாருங்கள். ஒவ்வொரு பட்டியலிலும் வயது, அளவு, நிலை, அளவு மற்றும் இருப்பு விவரங்கள் இருக்கும்.", "व्यवस्थापक द्वारा प्रकाशित कपड़ों की सूची देखें। हर सूची में आयु, आकार, स्थिति, मात्रा और उपलब्धता हो सकती है।"),
    requestLabel: text("Request clothes", "உடைகளைக் கோருங்கள்", "कपड़ों का अनुरोध करें"), donateLabel: text("Donate clothes", "உடைகள் வழங்குங்கள்", "कपड़े दान करें"),
    categories: [text("Boys Clothing", "ஆண் குழந்தை உடைகள்", "लड़कों के कपड़े"), text("Girls Clothing", "பெண் குழந்தை உடைகள்", "लड़कियों के कपड़े"), text("Men's Clothing", "ஆண்கள் உடைகள்", "पुरुषों के कपड़े"), text("Women's Clothing", "பெண்கள் உடைகள்", "महिलाओं के कपड़े"), text("School Uniforms", "பள்ளிச் சீருடைகள்", "स्कूल यूनिफॉर्म"), text("Winter Clothing", "குளிர்கால உடைகள்", "सर्दियों के कपड़े"), text("Special Needs Clothing", "சிறப்பு தேவைக்கான உடைகள்", "विशेष जरूरत के कपड़े")],
  },
  "medical-aid": {
    key: "medical-aid", eyebrow: text("Healthcare Support Centre", "சுகாதார ஆதரவு மையம்", "स्वास्थ्य सहायता केंद्र"), title: text("Medical Aid", "மருத்துவ உதவி", "चिकित्सा सहायता"),
    description: text("Read published support information and submit a private assistance request. This service does not provide medical diagnosis or treatment instructions.", "வெளியிடப்பட்ட ஆதரவு தகவலைப் படித்து தனிப்பட்ட உதவி கோரிக்கையை சமர்ப்பிக்கவும். இச்சேவை மருத்துவ நோயறிதல் அல்லது சிகிச்சை வழிமுறைகளை வழங்காது.", "प्रकाशित सहायता जानकारी पढ़ें और निजी सहायता अनुरोध भेजें। यह सेवा चिकित्सा निदान या उपचार निर्देश नहीं देती।"),
    requestLabel: text("Request medical support", "மருத்துவ ஆதரவு கோருங்கள்", "चिकित्सा सहायता का अनुरोध करें"),
    categories: [text("Hospital Assistance", "மருத்துவமனை உதவி", "अस्पताल सहायता"), text("Medical Expense Support", "மருத்துவச் செலவு உதவி", "चिकित्सा खर्च सहायता"), text("Medical Equipment", "மருத்துவ உபகரணங்கள்", "चिकित्सा उपकरण"), text("Health Check-up Support", "உடல்நல பரிசோதனை உதவி", "स्वास्थ्य जांच सहायता"), text("Blood Donation Information", "ரத்த தான தகவல்", "रक्तदान जानकारी"), text("Emergency Medical Assistance", "அவசர மருத்துவ உதவி", "आपातकालीन चिकित्सा सहायता")],
  },
  toys: {
    key: "toys", eyebrow: text("Learning & Play Zone", "கற்றல் மற்றும் விளையாட்டு பகுதி", "सीखने और खेलने का क्षेत्र"), title: text("Toys & Games", "பொம்மைகள் மற்றும் விளையாட்டுகள்", "खिलौने और खेल"),
    description: text("Explore published toys and activities with age guidance, play instructions, and learning benefits.", "வயது வழிகாட்டுதல், விளையாட்டு வழிமுறைகள் மற்றும் கற்றல் பயன்களுடன் வெளியிடப்பட்ட பொம்மைகள் மற்றும் செயல்பாடுகளைப் பாருங்கள்.", "आयु मार्गदर्शन, खेलने के निर्देश और सीखने के लाभों के साथ प्रकाशित खिलौने और गतिविधियां देखें।"),
    requestLabel: text("Request toys", "பொம்மைகளைக் கோருங்கள்", "खिलौनों का अनुरोध करें"), donateLabel: text("Donate toys", "பொம்மைகள் வழங்குங்கள்", "खिलौने दान करें"),
    categories: [text("Educational Toys", "கல்வி பொம்மைகள்", "शैक्षिक खिलौने"), text("Puzzle Games", "புதிர் விளையாட்டுகள்", "पहेली खेल"), text("Indoor Games", "உள்ளரங்கு விளையாட்டுகள்", "इनडोर खेल"), text("Outdoor Games", "வெளிப்புற விளையாட்டுகள்", "आउटडोर खेल"), text("Drawing & Creativity", "வரைதல் மற்றும் படைப்பாற்றல்", "चित्रकारी और रचनात्मकता"), text("Sports Equipment", "விளையாட்டு உபகரணங்கள்", "खेल उपकरण"), text("Learning Kits", "கற்றல் தொகுப்புகள்", "लर्निंग किट")],
  },
  "food-items": {
    key: "food-items", eyebrow: text("Food Support Centre", "உணவு ஆதரவு மையம்", "खाद्य सहायता केंद्र"), title: text("Food Items", "உணவுப் பொருட்கள்", "खाद्य सामग्री"),
    description: text("View published food support listings and submit a private request. Only safe, properly stored, unexpired items should be added by administrators.", "வெளியிடப்பட்ட உணவு ஆதரவு பட்டியல்களைப் பார்த்து தனிப்பட்ட கோரிக்கையை சமர்ப்பிக்கவும். பாதுகாப்பான, சரியாகச் சேமிக்கப்பட்ட, காலாவதி ஆகாத பொருட்களை மட்டுமே நிர்வாகி சேர்க்க வேண்டும்.", "प्रकाशित खाद्य सहायता सूची देखें और निजी अनुरोध भेजें। केवल सुरक्षित, ठीक से रखे गए और समाप्ति-रहित वस्तुएं ही व्यवस्थापक जोड़े।"),
    requestLabel: text("Request food support", "உணவு ஆதரவு கோருங்கள்", "खाद्य सहायता का अनुरोध करें"), donateLabel: text("Donate food", "உணவு வழங்குங்கள்", "भोजन दान करें"),
    categories: [text("Rice & Grains", "அரிசி மற்றும் தானியங்கள்", "चावल और अनाज"), text("Pulses & Lentils", "பருப்பு வகைகள்", "दालें"), text("Vegetables", "காய்கறிகள்", "सब्जियां"), text("Fruits", "பழங்கள்", "फल"), text("Cooking Oil", "சமையல் எண்ணெய்", "खाना पकाने का तेल"), text("Grocery Kits", "மளிகைத் தொகுப்புகள்", "किराना किट"), text("Essential Food Items", "அத்தியாவசிய உணவுப் பொருட்கள்", "आवश्यक खाद्य सामग्री"), text("Baby Food Support", "குழந்தை உணவு உதவி", "शिशु भोजन सहायता")],
  },
  "financial-aid": {
    key: "financial-aid", eyebrow: text("Financial Assistance Centre", "நிதி உதவி மையம்", "वित्तीय सहायता केंद्र"), title: text("Financial Aid", "நிதி உதவி", "आर्थिक सहायता"),
    description: text("Read the published criteria and submit a private financial assistance application. Applicant financial information is not public.", "வெளியிடப்பட்ட தகுதி விவரங்களைப் படித்து தனிப்பட்ட நிதி உதவி விண்ணப்பத்தைச் சமர்ப்பிக்கவும். விண்ணப்பதாரரின் நிதி தகவல் பொதுவில் இருக்காது.", "प्रकाशित मानदंड पढ़ें और निजी वित्तीय सहायता आवेदन भेजें। आवेदक की वित्तीय जानकारी सार्वजनिक नहीं होती।"),
    requestLabel: text("Apply for financial aid", "நிதி உதவிக்கு விண்ணப்பிக்கவும்", "वित्तीय सहायता के लिए आवेदन करें"),
    categories: [text("Education Scholarship", "கல்வி உதவித்தொகை", "शिक्षा छात्रवृत्ति"), text("School Fee Assistance", "பள்ளிக் கட்டண உதவி", "स्कूल शुल्क सहायता"), text("College Fee Assistance", "கல்லூரிக் கட்டண உதவி", "कॉलेज शुल्क सहायता"), text("Family Financial Support", "குடும்ப நிதி உதவி", "पारिवारिक आर्थिक सहायता"), text("Emergency Financial Support", "அவசர நிதி உதவி", "आपातकालीन आर्थिक सहायता"), text("Food Assistance", "உணவு உதவி", "खाद्य सहायता"), text("Other Essential Support", "மற்ற அத்தியாவசிய உதவி", "अन्य आवश्यक सहायता")],
  },
};

export const moduleKeys = Object.keys(facilityModules) as ModuleKey[];
export const isModuleKey = (value: string | undefined): value is ModuleKey => !!value && moduleKeys.includes(value as ModuleKey);
