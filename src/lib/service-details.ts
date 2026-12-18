import type { Language } from "@/contexts/LanguageContext";

type LocalizedText = Record<Language, string>;

export interface ServiceTopic {
  title: LocalizedText;
  description: LocalizedText;
  icon: "book" | "heart" | "utensils" | "home" | "shield" | "brain" | "sparkles";
}

export interface ServiceDetail {
  slug: string;
  title: LocalizedText;
  introduction: LocalizedText;
  topics: ServiceTopic[];
  accent: "primary" | "secondary" | "accent";
  icon: "book" | "heart" | "utensils" | "home" | "shield" | "brain";
}

const text = (en: string, ta: string, hi = en): LocalizedText => ({ en, ta, hi });

const topic = (en: string, ta: string, descriptionEn: string, descriptionTa: string, icon: ServiceTopic["icon"]): ServiceTopic => ({
  title: text(en, ta),
  description: text(descriptionEn, descriptionTa),
  icon,
});

export const serviceDetailCopy = {
  back: text("Back to Services", "சேவைகளுக்குத் திரும்பு"),
  sectionLabel: text("Helping Hearts Services", "Helping Hearts சேவைகள்"),
  topicsTitle: text("Support areas you can ask about", "நீங்கள் கேட்கக்கூடிய ஆதரவு பகுதிகள்"),
  availabilityTitle: text("Availability and eligibility", "கிடைக்கும் நிலை மற்றும் தகுதி"),
  availabilityDescription: text(
    "These are areas of support you can discuss with Helping Hearts. Please contact the team to confirm current availability, eligibility, and the next suitable step.",
    "இவை Helping Hearts குழுவுடன் நீங்கள் பேசக்கூடிய ஆதரவு பகுதிகள். தற்போதைய கிடைக்கும் நிலை, தகுதி மற்றும் அடுத்த சரியான படியை உறுதிப்படுத்த குழுவைத் தொடர்புகொள்ளவும்.",
  ),
  requestHelp: text("Request help", "உதவி கோருங்கள்"),
  contactUs: text("Contact us", "எங்களைத் தொடர்புகொள்ளுங்கள்"),
  helpFormTitle: text("Request help", "உதவி கோருங்கள்"),
  helpFormDescription: text("Tell us what support you are looking for. The Helping Hearts team will review your request.", "உங்களுக்கு எந்த ஆதரவு தேவை என்பதை எங்களிடம் தெரிவியுங்கள். Helping Hearts குழு உங்கள் கோரிக்கையைப் பரிசீலிக்கும்."),
  name: text("Your name", "உங்கள் பெயர்"),
  phone: text("Phone number", "தொலைபேசி எண்"),
  email: text("Email (optional)", "மின்னஞ்சல் (விருப்பம்)"),
  message: text("How can we help?", "உங்களுக்கு எவ்வாறு உதவ முடியும்?"),
  submitHelp: text("Send help request", "உதவி கோரிக்கையை அனுப்புங்கள்"),
  sending: text("Sending…", "அனுப்புகிறது…"),
  requestSent: text("Help request sent", "உதவி கோரிக்கை அனுப்பப்பட்டது"),
  requestSentDescription: text("Your request has been saved for the Helping Hearts team to review.", "உங்கள் கோரிக்கை Helping Hearts குழு பரிசீலிக்கச் சேமிக்கப்பட்டுள்ளது."),
  requestError: text("Could not send your request", "உங்கள் கோரிக்கையை அனுப்ப முடியவில்லை"),
  requestErrorDescription: text("Please check the details and try again.", "தகவல்களைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்."),
  requestInvalid: text("Please enter a valid name, phone number, email, and request.", "சரியான பெயர், தொலைபேசி எண், மின்னஞ்சல் மற்றும் கோரிக்கையை உள்ளிடவும்."),
  notFoundTitle: text("Service not found", "சேவை கிடைக்கவில்லை"),
  notFoundDescription: text("Please return to the services section and choose an available service.", "சேவைகள் பகுதிக்குத் திரும்பி கிடைக்கும் சேவையைத் தேர்வு செய்யவும்."),
};

export const serviceDetails: ServiceDetail[] = [
  {
    slug: "education",
    title: text("Educational Support", "கல்வி உதவி"),
    introduction: text("Information and guidance for children and families navigating learning, admissions, study resources, and future planning.", "கற்றல், சேர்க்கை, படிப்பு வளங்கள் மற்றும் எதிர்காலத் திட்டமிடலில் குழந்தைகள் மற்றும் குடும்பங்களுக்கு உதவும் தகவல் மற்றும் வழிகாட்டுதல்."),
    accent: "primary",
    icon: "book",
    topics: [
      topic("School Admission Assistance", "பள்ளி சேர்க்கை உதவி", "Guidance can help families understand admission documents, school choices, and the steps to prepare before applying.", "சேர்க்கைக்குத் தேவையான ஆவணங்கள், பள்ளித் தேர்வுகள் மற்றும் விண்ணப்பத்திற்கு முன் தயாராக வேண்டிய படிகளை குடும்பங்கள் புரிந்துகொள்ள வழிகாட்டுதல் உதவும்.", "book"),
      topic("College Admission Guidance", "கல்லூரி சேர்க்கை வழிகாட்டுதல்", "Students can ask about course exploration, application preparation, and where to seek verified admission information.", "பாடத் தேர்வு, விண்ணப்பத் தயாரிப்பு மற்றும் உறுதிப்படுத்தப்பட்ட சேர்க்கை தகவலை எங்கு பெறுவது குறித்து மாணவர்கள் கேட்கலாம்.", "book"),
      topic("Free Educational Materials", "இலவச கல்விப் பொருட்கள்", "Discuss the learning materials a child needs and whether an appropriate support route is currently available.", "குழந்தைக்கு தேவையான கற்றல் பொருட்கள் மற்றும் பொருத்தமான உதவி வழி தற்போது உள்ளதா என்பதைப் பற்றி பேசலாம்.", "sparkles"),
      topic("Textbooks and Notebooks", "பாடப்புத்தகங்கள் மற்றும் நோட்டுப் புத்தகங்கள்", "Help requests can include the subject, class level, and essential stationery needed for regular study.", "பாடம், வகுப்பு நிலை மற்றும் தினசரி படிப்பிற்குத் தேவையான முக்கிய எழுத்துப்பொருட்களை உதவி கோரிக்கையில் குறிப்பிடலாம்.", "book"),
      topic("Uniform and School Bag Assistance", "சீருடை மற்றும் பள்ளிப்பை உதவி", "Families may ask about essential school-use items and receive guidance on sharing accurate size and school details.", "முக்கிய பள்ளி பயன்பாட்டுப் பொருட்கள் குறித்து குடும்பங்கள் கேட்கலாம்; சரியான அளவு மற்றும் பள்ளி விவரங்களைப் பகிர்வதற்கான வழிகாட்டுதலும் பெறலாம்.", "sparkles"),
      topic("Scholarship Guidance", "உதவித்தொகை வழிகாட்டுதல்", "Understand how to look for legitimate scholarship opportunities and organize required academic documents.", "சரியான உதவித்தொகை வாய்ப்புகளை எவ்வாறு தேடுவது மற்றும் கல்வி ஆவணங்களை எவ்வாறு ஒழுங்குபடுத்துவது என்பதை அறியலாம்.", "book"),
      topic("Financial Support for Poor Students", "ஏழை மாணவர்களுக்கு நிதி உதவி", "Discuss education-related needs clearly so the team can advise on suitable next steps without promising funding.", "நிதி உதவியை உறுதியளிக்காமல், பொருத்தமான அடுத்த படியை குழு வழிகாட்ட கல்வி சார்ந்த தேவைகளைத் தெளிவாகப் பகிரலாம்.", "heart"),
      topic("Digital Learning Facilities", "டிஜிட்டல் கற்றல் வசதிகள்", "Ask about safe ways to access learning content, devices, or supervised digital study support.", "கற்றல் உள்ளடக்கம், சாதனங்கள் அல்லது கண்காணிப்புடன் கூடிய டிஜிட்டல் படிப்பு ஆதரவை பாதுகாப்பாக அணுகும் வழிகளைப் பற்றி கேட்கலாம்.", "sparkles"),
      topic("Computer Education", "கணினி கல்வி", "Explore foundational computer-learning topics and resources that can support a child’s confidence with technology.", "குழந்தையின் தொழில்நுட்ப நம்பிக்கையை வளர்க்க உதவும் அடிப்படை கணினிக் கற்றல் தலைப்புகள் மற்றும் வளங்களை அறியலாம்.", "book"),
      topic("Career Guidance", "தொழில் வழிகாட்டுதல்", "Students can discuss interests, learning pathways, and reliable sources for future education and career planning.", "மாணவர்கள் விருப்பங்கள், கற்றல் பாதைகள் மற்றும் எதிர்கால கல்வி மற்றும் தொழில் திட்டமிடலுக்கான நம்பகமான ஆதாரங்களைப் பற்றி பேசலாம்.", "sparkles"),
      topic("Special Educational Support for Children", "குழந்தைகளுக்கான சிறப்பு கல்வி ஆதரவு", "Families can seek sensitive guidance on learning needs and suitable professional or school-based support options.", "கற்றல் தேவைகள் மற்றும் பொருத்தமான நிபுணர் அல்லது பள்ளி சார்ந்த ஆதரவு விருப்பங்கள் குறித்து குடும்பங்கள் அக்கறையுடன் வழிகாட்டுதல் பெறலாம்.", "heart"),
    ],
  },
  {
    slug: "healthcare",
    title: text("Healthcare Support", "சுகாதார பராமரிப்பு"),
    introduction: text("Helpful information for families seeking safe, appropriate health guidance, preventive care awareness, and support pathways.", "பாதுகாப்பான மற்றும் பொருத்தமான சுகாதார வழிகாட்டுதல், தடுப்பு பராமரிப்பு விழிப்புணர்வு மற்றும் ஆதரவு வழிகளைத் தேடும் குடும்பங்களுக்கு உதவும் தகவல்கள்."),
    accent: "secondary",
    icon: "heart",
    topics: [
      topic("Free Medical Camps", "இலவச மருத்துவ முகாம்கள்", "Ask about health-camp information and how to confirm dates, location, eligibility, and any required registration.", "மருத்துவ முகாம் தகவல்கள், தேதி, இடம், தகுதி மற்றும் பதிவு தேவைகளை எவ்வாறு உறுதிப்படுத்துவது என்று கேட்கலாம்.", "heart"),
      topic("General Health Check-ups", "பொது உடல்நல பரிசோதனைகள்", "Learn how regular check-ups support early conversations about health concerns with qualified medical professionals.", "தகுதியான மருத்துவ நிபுணர்களுடன் உடல்நலக் கவலைகளை ஆரம்பத்திலேயே பேசுவதற்கு வழக்கமான பரிசோதனைகள் எவ்வாறு உதவுகின்றன என்பதை அறியலாம்.", "heart"),
      topic("Medical Consultation Assistance", "மருத்துவ ஆலோசனை உதவி", "Guidance can help families prepare key questions and records before speaking with a licensed healthcare professional.", "உரிமம் பெற்ற சுகாதார நிபுணருடன் பேசுவதற்கு முன் முக்கிய கேள்விகள் மற்றும் பதிவுகளைத் தயாரிக்க வழிகாட்டுதல் உதவும்.", "heart"),
      topic("Medicine Assistance", "மருந்து உதவி", "Share only prescribed medicine needs and seek guidance; medicines should always be used under a qualified professional’s advice.", "மருத்துவர் பரிந்துரைத்த மருந்து தேவைகளை மட்டும் பகிர்ந்து வழிகாட்டுதல் பெறவும்; தகுதியான நிபுணரின் ஆலோசனையுடன் மட்டுமே மருந்துகளைப் பயன்படுத்த வேண்டும்.", "heart"),
      topic("Hospital Admission Guidance", "மருத்துவமனை சேர்க்கை வழிகாட்டுதல்", "Families can ask what documents, referral information, and hospital contacts may be useful when seeking admission.", "சேர்க்கையை நாடும்போது தேவையான ஆவணங்கள், பரிந்துரை தகவல் மற்றும் மருத்துவமனை தொடர்புகள் என்னவாக இருக்கலாம் என்று குடும்பங்கள் கேட்கலாம்.", "heart"),
      topic("Emergency Medical Support", "அவசர மருத்துவ ஆதரவு", "For urgent danger or a medical emergency, contact emergency services or the nearest hospital immediately; the team can help explain other support steps when safe.", "அவசர ஆபத்து அல்லது மருத்துவ அவசரநிலையில் உடனடியாக அவசர சேவை அல்லது அருகிலுள்ள மருத்துவமனையைத் தொடர்புகொள்ளவும்; பாதுகாப்பான நிலையில் பிற ஆதரவு படிகளை குழு விளக்க உதவும்.", "heart"),
      topic("Eye Check-up Camps", "கண் பரிசோதனை முகாம்கள்", "Ask about vision-screening awareness and how to seek an appropriate eye-care referral when needed.", "பார்வை பரிசோதனை விழிப்புணர்வு மற்றும் தேவைப்பட்டால் பொருத்தமான கண் பராமரிப்பு பரிந்துரையை எவ்வாறு பெறுவது என்று கேட்கலாம்.", "heart"),
      topic("Dental Care Awareness", "பல் பராமரிப்பு விழிப்புணர்வு", "Simple preventive habits and regular professional check-ups can be discussed for better oral health awareness.", "சிறந்த வாய்ச் சுகாதார விழிப்புணர்விற்காக எளிய தடுப்பு பழக்கங்கள் மற்றும் வழக்கமான நிபுணர் பரிசோதனைகள் பற்றி பேசலாம்.", "heart"),
      topic("Nutrition and Health Awareness", "ஊட்டச்சத்து மற்றும் உடல்நல விழிப்புணர்வு", "Explore balanced-food awareness and questions to take to a qualified nutrition or healthcare professional.", "சமச்சீர் உணவு விழிப்புணர்வு மற்றும் தகுதியான ஊட்டச்சத்து அல்லது சுகாதார நிபுணரிடம் கேட்க வேண்டிய கேள்விகளை அறியலாம்.", "utensils"),
      topic("Support for Elderly People", "முதியோருக்கான ஆதரவு", "Families can discuss the practical health concerns of older adults and suitable local care pathways.", "முதியோரின் நடைமுறை உடல்நலக் கவலைகள் மற்றும் பொருத்தமான உள்ளூர் பராமரிப்பு வழிகளைப் பற்றி குடும்பங்கள் பேசலாம்.", "heart"),
      topic("Preventive Healthcare Awareness", "தடுப்பு சுகாதார விழிப்புணர்வு", "Learn about routine hygiene, screening conversations, and when to seek professional medical advice.", "வழக்கமான சுகாதாரம், பரிசோதனை உரையாடல்கள் மற்றும் எப்போது நிபுணர் மருத்துவ ஆலோசனையைப் பெற வேண்டும் என்பதை அறியலாம்.", "heart"),
    ],
  },
  {
    slug: "food",
    title: text("Food Distribution", "உணவு வழங்கல்"),
    introduction: text("Support information for individuals and families seeking help with food needs, nutrition awareness, and community meal pathways.", "உணவுத் தேவைகள், ஊட்டச்சத்து விழிப்புணர்வு மற்றும் சமூக உணவு உதவி வழிகளைத் தேடும் தனிநபர்கள் மற்றும் குடும்பங்களுக்கு ஆதரவு தகவல்கள்."),
    accent: "accent",
    icon: "utensils",
    topics: [
      topic("Daily Food Distribution", "தினசரி உணவு வழங்கல்", "Discuss the current food need and household situation so the team can advise on an appropriate path.", "தற்போதைய உணவுத் தேவை மற்றும் குடும்ப நிலையைப் பற்றி பேசுங்கள்; பொருத்தமான வழியை குழு வழிகாட்ட உதவும்.", "utensils"),
      topic("Free Meal Programmes", "இலவச உணவுத் திட்டங்கள்", "Ask how to confirm whether a meal programme is currently operating and what participation details are needed.", "உணவுத் திட்டம் தற்போது நடைபெறுகிறதா, பங்கேற்பதற்கு என்ன விவரங்கள் தேவை என்பதை எவ்வாறு உறுதிப்படுத்துவது என்று கேட்கலாம்.", "utensils"),
      topic("Food Kits for Poor Families", "ஏழை குடும்பங்களுக்கான உணவுப் பொதிகள்", "Families can describe essential food needs and ask about appropriate community-support options.", "அத்தியாவசிய உணவுத் தேவைகளை குடும்பங்கள் விவரித்து, பொருத்தமான சமூக ஆதரவு விருப்பங்களைப் பற்றி கேட்கலாம்.", "utensils"),
      topic("Nutritious Food for Children", "குழந்தைகளுக்கான சத்தான உணவு", "Discuss age-appropriate nutrition concerns with a qualified health professional and ask about safe support pathways.", "வயதுக்கு ஏற்ற ஊட்டச்சத்து கவலைகளை தகுதியான சுகாதார நிபுணரிடம் பேசுங்கள்; பாதுகாப்பான ஆதரவு வழிகளைப் பற்றி கேட்கலாம்.", "utensils"),
      topic("Food Support for Elderly People", "முதியோருக்கான உணவு ஆதரவு", "Share practical needs such as mobility, dietary restrictions, and household support requirements when asking for guidance.", "வழிகாட்டுதல் கேட்கும்போது நடமாட்டம், உணவுக் கட்டுப்பாடுகள் மற்றும் குடும்ப ஆதரவு தேவைகள் போன்ற நடைமுறை விபரங்களைப் பகிரலாம்.", "utensils"),
      topic("Emergency Food Assistance", "அவசர உணவு உதவி", "Explain the immediate food situation clearly so the team can point to safe local next steps where possible.", "உடனடி உணவு நிலையைத் தெளிவாக விளக்கவும்; முடிந்தவரை பாதுகாப்பான உள்ளூர் அடுத்த படிகளை குழு சுட்டிக்காட்ட உதவும்.", "utensils"),
      topic("Drinking Water Distribution", "குடிநீர் வழங்கல்", "Ask about safe drinking-water support routes and describe the household’s current access issue.", "பாதுகாப்பான குடிநீர் ஆதரவு வழிகளைப் பற்றி கேளுங்கள்; குடும்பத்தின் தற்போதைய அணுகல் சிக்கலை விவரிக்கவும்.", "utensils"),
      topic("Community Food Programmes", "சமூக உணவுத் திட்டங்கள்", "Learn how community meal efforts can be coordinated responsibly, with current details confirmed by the team.", "தற்போதைய விவரங்களை குழுவிடம் உறுதிப்படுத்தி, சமூக உணவு முயற்சிகளை பொறுப்புடன் எவ்வாறு ஒருங்கிணைக்கலாம் என்பதை அறியலாம்.", "utensils"),
      topic("Special Festival Food Distribution", "சிறப்பு விழா உணவு வழங்கல்", "Ask about any verified seasonal or festival support activity instead of assuming it is available.", "அது கிடைக்கும் எனக் கருதாமல், உறுதிப்படுத்தப்பட்ட பருவகால அல்லது விழா ஆதரவு செயல்பாடுகளைப் பற்றி கேட்கலாம்.", "utensils"),
    ],
  },
  {
    slug: "shelter",
    title: text("Shelter Support", "தங்குமிட வசதி"),
    introduction: text("Clear information for people seeking safe accommodation guidance, essential living support, and suitable referral options.", "பாதுகாப்பான தங்குமிட வழிகாட்டுதல், அடிப்படை வாழ்வாதார ஆதரவு மற்றும் பொருத்தமான பரிந்துரை விருப்பங்களைத் தேடுபவர்களுக்கு தெளிவான தகவல்கள்."),
    accent: "primary",
    icon: "home",
    topics: [
      topic("Temporary Shelter Assistance", "தற்காலிக தங்குமிட உதவி", "Explain the immediate accommodation situation so the team can guide you toward appropriate, safe next steps.", "உடனடி தங்குமிட நிலையை விளக்குங்கள்; பொருத்தமான மற்றும் பாதுகாப்பான அடுத்த படிகளுக்கு குழு வழிகாட்ட உதவும்.", "home"),
      topic("Safe Accommodation for Children", "குழந்தைகளுக்கான பாதுகாப்பான தங்குமிடம்", "For a child’s safety concern, use recognised child-protection channels and ask the team for safe reporting guidance.", "குழந்தையின் பாதுகாப்பு கவலைக்கு அங்கீகரிக்கப்பட்ட குழந்தை பாதுகாப்பு வழிகளைப் பயன்படுத்தி, பாதுகாப்பான புகாரளிப்பு வழிகாட்டுதலை குழுவிடம் கேளுங்கள்.", "shield"),
      topic("Shelter for Homeless People", "வீடற்றோருக்கான தங்குமிடம்", "Share the person’s current safety needs and location only through safe, appropriate channels when requesting guidance.", "வழிகாட்டுதல் கேட்கும்போது பாதுகாப்பான மற்றும் பொருத்தமான வழிகளில் மட்டுமே நபரின் தற்போதைய பாதுகாப்புத் தேவைகள் மற்றும் இருப்பிடத்தைப் பகிரவும்.", "home"),
      topic("Support for Elderly People", "முதியோருக்கான ஆதரவு", "Discuss safe accommodation needs for older adults and possible family, community, or care-service pathways.", "முதியோரின் பாதுகாப்பான தங்குமிட தேவைகள் மற்றும் சாத்தியமான குடும்ப, சமூக அல்லது பராமரிப்பு சேவை வழிகளைப் பற்றி பேசலாம்.", "home"),
      topic("Emergency Accommodation", "அவசர தங்குமிடம்", "If anyone is in immediate danger, contact emergency services first; ask for additional guidance when the situation is safe.", "யாராவது உடனடி ஆபத்தில் இருந்தால் முதலில் அவசர சேவைகளைத் தொடர்புகொள்ளவும்; நிலைமை பாதுகாப்பான பிறகு கூடுதல் வழிகாட்டுதலைக் கேளுங்கள்.", "shield"),
      topic("Basic Living Facilities", "அடிப்படை வாழ்வாதார வசதிகள்", "Ask about essential day-to-day needs and the responsible support options that may be relevant.", "அத்தியாவசிய தினசரி தேவைகள் மற்றும் பொருந்தக்கூடிய பொறுப்பான ஆதரவு விருப்பங்களைப் பற்றி கேட்கலாம்.", "home"),
      topic("Clean Drinking Water", "சுத்தமான குடிநீர்", "Discuss safe drinking-water access as part of a wider accommodation or household support request.", "விரிவான தங்குமிடம் அல்லது குடும்ப ஆதரவு கோரிக்கையின் ஒரு பகுதியாக பாதுகாப்பான குடிநீர் அணுகலைப் பற்றி பேசலாம்.", "utensils"),
      topic("Hygiene and Sanitation Facilities", "சுகாதாரம் மற்றும் கழிப்பிட வசதிகள்", "Learn what hygiene concerns to describe when seeking safe accommodation or community-support guidance.", "பாதுகாப்பான தங்குமிடம் அல்லது சமூக ஆதரவு வழிகாட்டுதலை நாடும்போது எந்த சுகாதாரக் கவலைகளை விவரிக்க வேண்டும் என்பதை அறியலாம்.", "home"),
      topic("Family Rehabilitation Support", "குடும்ப மறுவாழ்வு ஆதரவு", "Explore respectful, long-term planning conversations that prioritise safety, stability, and the family’s informed choices.", "பாதுகாப்பு, நிலைத்தன்மை மற்றும் குடும்பத்தின் தகவலறிந்த தேர்வுகளுக்கு முன்னுரிமை அளிக்கும் மரியாதையான நீண்டகால திட்டமிடல் உரையாடல்களை ஆராயலாம்.", "heart"),
    ],
  },
  {
    slug: "protection",
    title: text("Protection and Safety", "பாதுகாப்பு"),
    introduction: text("Practical safety-awareness information and guidance for recognising concerns, seeking help, and using responsible reporting channels.", "கவலைகளை அடையாளம் காணுதல், உதவி தேடுதல் மற்றும் பொறுப்பான புகாரளிப்பு வழிகளைப் பயன்படுத்துவதற்கான நடைமுறை பாதுகாப்பு விழிப்புணர்வு மற்றும் வழிகாட்டுதல்."),
    accent: "secondary",
    icon: "shield",
    topics: [
      topic("Child Protection Awareness", "குழந்தை பாதுகாப்பு விழிப்புணர்வு", "Learn how attentive adults can recognise concerns and respond calmly through appropriate safeguarding channels.", "கவனமுள்ள பெரியவர்கள் கவலைகளை எவ்வாறு அடையாளம் கண்டு, பொருத்தமான பாதுகாப்பு வழிகள் மூலம் அமைதியாக செயல்படலாம் என்பதை அறியலாம்.", "shield"),
      topic("POCSO Act Awareness", "POCSO சட்ட விழிப்புணர்வு", "Understand the importance of child-safe conduct and seeking qualified legal or protection guidance when a concern arises.", "குழந்தை பாதுகாப்பான நடத்தை மற்றும் கவலை எழும்போது தகுதியான சட்ட அல்லது பாதுகாப்பு வழிகாட்டுதலைப் பெறுவதன் முக்கியத்துவத்தைப் புரிந்துகொள்ளலாம்.", "shield"),
      topic("Juvenile Justice Act Awareness", "சிறார் நீதி சட்ட விழிப்புணர்வு", "Ask for trustworthy sources that explain child-care and protection processes in clear, age-appropriate language.", "குழந்தை பராமரிப்பு மற்றும் பாதுகாப்பு நடைமுறைகளை தெளிவான, வயதுக்கு ஏற்ற மொழியில் விளக்கும் நம்பகமான ஆதாரங்களைப் பற்றி கேட்கலாம்.", "shield"),
      topic("Child Rights and Responsibilities", "குழந்தை உரிமைகள் மற்றும் பொறுப்புகள்", "Support conversations can help children understand dignity, safety, participation, and where to ask for help.", "மரியாதை, பாதுகாப்பு, பங்கேற்பு மற்றும் எங்கு உதவி கேட்க வேண்டும் என்பதை குழந்தைகள் புரிந்துகொள்ள ஆதரவு உரையாடல்கள் உதவும்.", "shield"),
      topic("Women and Child Safety Awareness", "பெண்கள் மற்றும் குழந்தை பாதுகாப்பு விழிப்புணர்வு", "Explore practical safety planning, trusted-adult networks, and responsible local support contacts.", "நடைமுறை பாதுகாப்புத் திட்டமிடல், நம்பகமான பெரியவர் வலையமைப்புகள் மற்றும் பொறுப்பான உள்ளூர் ஆதரவு தொடர்புகளை அறியலாம்.", "shield"),
      topic("Prevention of Child Labour", "குழந்தைத் தொழில் தடுப்பு", "Learn to recognise concerns and seek advice from appropriate child-protection authorities or trusted support services.", "கவலைகளை அடையாளம் கண்டு, பொருத்தமான குழந்தை பாதுகாப்பு அதிகாரிகள் அல்லது நம்பகமான ஆதரவு சேவைகளிடம் ஆலோசனை பெற கற்றுக்கொள்ளலாம்.", "shield"),
      topic("Prevention of Child Marriage", "குழந்தை திருமண தடுப்பு", "Discuss safe, respectful ways to seek timely help from recognised protection channels if a child may be at risk.", "குழந்தை ஆபத்தில் இருக்கக்கூடும் என்றால் அங்கீகரிக்கப்பட்ட பாதுகாப்பு வழிகளில் சரியான நேரத்தில் உதவி பெறுவதற்கான பாதுகாப்பான, மரியாதையான வழிகளைப் பற்றி பேசலாம்.", "shield"),
      topic("Anti-Trafficking Awareness", "மனிதக் கடத்தல் தடுப்பு விழிப்புணர்வு", "Recognise warning signs and seek immediate help through official emergency or protection channels when safety is at risk.", "எச்சரிக்கை அறிகுறிகளை அடையாளம் கண்டு, பாதுகாப்பு ஆபத்தில் இருந்தால் அதிகாரப்பூர்வ அவசர அல்லது பாதுகாப்பு வழிகளில் உடனடி உதவி பெறவும்.", "shield"),
      topic("Emergency Protection Assistance", "அவசர பாதுகாப்பு உதவி", "In immediate danger, contact emergency services first; do not rely on a web form for urgent protection.", "உடனடி ஆபத்தில் முதலில் அவசர சேவைகளைத் தொடர்புகொள்ளவும்; அவசர பாதுகாப்பிற்கு இணையப் படிவத்தை மட்டும் நம்ப வேண்டாம்.", "shield"),
      topic("Legal Awareness and Guidance", "சட்ட விழிப்புணர்வு மற்றும் வழிகாட்டுதல்", "Ask for reliable referral information rather than treating this page as legal advice.", "இந்தப் பக்கத்தை சட்ட ஆலோசனையாகக் கருதாமல், நம்பகமான பரிந்துரை தகவலைப் பற்றி கேளுங்கள்.", "shield"),
      topic("Safe Reporting and Complaint Assistance", "பாதுகாப்பான புகாரளிப்பு உதவி", "Learn how to share only necessary details through secure, recognised reporting channels and protect a child’s privacy.", "அங்கீகரிக்கப்பட்ட பாதுகாப்பான புகாரளிப்பு வழிகளில் தேவையான விவரங்களை மட்டுமே பகிர்ந்து, குழந்தையின் தனியுரிமையை எவ்வாறு பாதுகாப்பது என்பதை அறியலாம்.", "shield"),
    ],
  },
  {
    slug: "mental-health",
    title: text("Mental Health Support", "மனநல ஆதரவு"),
    introduction: text("Gentle, wellbeing-focused information for children, families, and caregivers seeking supportive next steps and appropriate professional guidance.", "ஆதரவு அடுத்த படிகள் மற்றும் பொருத்தமான நிபுணர் வழிகாட்டுதலைத் தேடும் குழந்தைகள், குடும்பங்கள் மற்றும் பராமரிப்பாளர்களுக்கான மென்மையான நல்வாழ்வு தகவல்கள்."),
    accent: "accent",
    icon: "brain",
    topics: [
      topic("Emotional Support", "உணர்வு ஆதரவு", "A trusted adult can listen without judgement and help identify a safe next conversation or source of support.", "நம்பகமான பெரியவர் தீர்ப்பளிக்காமல் கேட்டு, பாதுகாப்பான அடுத்த உரையாடல் அல்லது ஆதரவு மூலத்தை அடையாளம் காண உதவலாம்.", "heart"),
      topic("Stress Management Awareness", "மனஅழுத்த மேலாண்மை விழிப்புணர்வு", "Learn simple, healthy ways to recognise stress and discuss concerns with a trusted adult or qualified professional.", "மனஅழுத்தத்தை அடையாளம் கண்டு, நம்பகமான பெரியவர் அல்லது தகுதியான நிபுணரிடம் கவலைகளைப் பேச எளிய, ஆரோக்கியமான வழிகளை அறியலாம்.", "brain"),
      topic("Counselling Guidance", "ஆலோசனை வழிகாட்டுதல்", "This page can help explain how to look for an appropriate qualified counsellor; it is not a substitute for professional care.", "பொருத்தமான தகுதியான ஆலோசகரை எவ்வாறு தேடுவது என்பதை இந்தப் பக்கம் விளக்க உதவும்; இது நிபுணர் பராமரிப்புக்கு மாற்றாகாது.", "brain"),
      topic("Confidence Development", "தன்னம்பிக்கை வளர்ச்சி", "Explore supportive activities that encourage children to recognise strengths, practise skills, and celebrate steady progress.", "குழந்தைகள் தங்கள் பலங்களை அறிந்து, திறன்களைப் பயிற்சி செய்து, நிலையான முன்னேற்றத்தை கொண்டாட உதவும் ஆதரவு செயல்பாடுகளை அறியலாம்.", "sparkles"),
      topic("Self-Esteem Development", "சுயமரியாதை வளர்ச்சி", "Respectful encouragement and realistic goals can help young people build a kinder view of themselves.", "மரியாதையான ஊக்கமும் யதார்த்தமான இலக்குகளும் இளைஞர்கள் தங்களைப் பற்றிய கனிவான பார்வையை வளர்க்க உதவும்.", "heart"),
      topic("Mental Health Awareness", "மனநல விழிப்புணர்வு", "Understand that emotional wellbeing matters and that asking for support is a positive, responsible step.", "உணர்ச்சி நல்வாழ்வு முக்கியம் என்பதையும், ஆதரவு கேட்பது நேர்மறையான, பொறுப்பான படி என்பதையும் புரிந்துகொள்ளலாம்.", "brain"),
      topic("Family Counselling Guidance", "குடும்ப ஆலோசனை வழிகாட்டுதல்", "Families can explore calm, respectful communication and suitable qualified support options when relationships feel difficult.", "உறவுகள் சிரமமாக இருக்கும் போது குடும்பங்கள் அமைதியான, மரியாதையான தொடர்பு மற்றும் பொருத்தமான தகுதியான ஆதரவு விருப்பங்களை ஆராயலாம்.", "heart"),
      topic("Student Well-being Support", "மாணவர் நல்வாழ்வு ஆதரவு", "Discuss study pressure, routines, and school-support conversations that may help a student feel heard and supported.", "ஒரு மாணவர் கேட்கப்பட்டதாகவும் ஆதரிக்கப்படுவதாகவும் உணர உதவும் படிப்பு அழுத்தம், நடைமுறைகள் மற்றும் பள்ளி ஆதரவு உரையாடல்களைப் பற்றி பேசலாம்.", "book"),
      topic("Positive Thinking Activities", "நேர்மறை சிந்தனை செயல்பாடுகள்", "Simple activities can build reflection, gratitude, connection, and hopeful problem-solving without ignoring real difficulties.", "உண்மையான சிரமங்களை புறக்கணிக்காமல், சிந்தனை, நன்றியுணர்வு, இணைப்பு மற்றும் நம்பிக்கையான பிரச்சினைத் தீர்வை எளிய செயல்பாடுகள் வளர்க்கும்.", "sparkles"),
      topic("Social and Emotional Development", "சமூக மற்றும் உணர்ச்சி வளர்ச்சி", "Explore age-appropriate ways to practise communication, empathy, boundaries, and healthy peer relationships.", "தொடர்பு, பரிவு, எல்லைகள் மற்றும் ஆரோக்கியமான நண்பர் உறவுகளை வயதுக்கு ஏற்ற வகையில் பயிற்சி செய்யும் வழிகளை அறியலாம்.", "brain"),
    ],
  },
];

export const getServiceDetail = (slug: string) => serviceDetails.find((service) => service.slug === slug);