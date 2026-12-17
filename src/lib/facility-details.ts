import type { Language } from "@/contexts/LanguageContext";

type LocalizedText = Record<Language, string>;

export interface FacilityDetail {
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  imagePrompt: LocalizedText;
  features: LocalizedText[];
}

const text = (en: string, ta: string, hi: string): LocalizedText => ({ en, ta, hi });
const feature = (en: string, ta: string, hi: string) => text(en, ta, hi);

const verifiedImage = text(
  "Add a verified, approved photo for this facility.",
  "இந்த வசதிக்கான உறுதிப்படுத்தப்பட்ட, அனுமதிக்கப்பட்ட புகைப்படத்தைச் சேர்க்கவும்.",
  "इस सुविधा का सत्यापित, स्वीकृत फोटो जोड़ें।",
);

export const facilityDetailCopy = {
  back: text("Back to Our Facilities", "எங்கள் வசதிகளுக்குத் திரும்பு", "हमारी सुविधाओं पर वापस जाएं"),
  imagePlaceholder: text("Facility image placeholder", "வசதி படத்திற்கான இடம்", "सुविधा चित्र के लिए स्थान"),
  sectionLabel: text("Our Facilities", "எங்கள் வசதிகள்", "हमारी सुविधाएं"),
  confirmTitle: text("Information to confirm", "உறுதிப்படுத்த வேண்டிய தகவல்கள்", "पुष्टि की जाने वाली जानकारी"),
  confirmDescription: text(
    "Each item below is ready to be updated with verified information about this facility.",
    "கீழே உள்ள ஒவ்வொரு குறிப்பிலும் இந்த வசதி பற்றிய உறுதிப்படுத்தப்பட்ட தகவலைச் சேர்க்கலாம்.",
    "नीचे दिया गया हर बिंदु इस सुविधा की सत्यापित जानकारी से अपडेट किया जा सकता है।",
  ),
  featurePrompt: text(
    "Add only verified local information about this feature before presenting it as available.",
    "இந்த அம்சம் கிடைக்கிறது என்று காட்டுவதற்கு முன், உறுதிப்படுத்தப்பட்ட உள்ளூர் தகவலை மட்டும் சேர்க்கவும்.",
    "इस सुविधा को उपलब्ध बताने से पहले इसके बारे में केवल सत्यापित स्थानीय जानकारी जोड़ें।",
  ),
  notFoundTitle: text("Facility not found", "வசதி கிடைக்கவில்லை", "सुविधा नहीं मिली"),
  notFoundDescription: text(
    "Please return to the facilities section and choose one of the available options.",
    "வசதிகள் பகுதிக்குத் திரும்பி கிடைக்கும் விருப்பங்களில் ஒன்றைத் தேர்வு செய்யவும்.",
    "कृपया सुविधाओं वाले भाग पर वापस जाएं और उपलब्ध विकल्पों में से एक चुनें।",
  ),
};

export const facilityDetails: FacilityDetail[] = [
  {
    slug: "commercial-building",
    title: text("Commercial Building", "வணிகக் கட்டிடம்", "व्यावसायिक भवन"),
    description: text(
      "Use this page to introduce the building and explain how its spaces support daily care, learning, and community life. Replace the prompts below with confirmed details about the site.",
      "இந்தப் பக்கத்தில் கட்டிடத்தை அறிமுகப்படுத்தி, அதன் இடங்கள் தினசரி பராமரிப்பு, கற்றல் மற்றும் சமூக வாழ்க்கைக்கு எவ்வாறு உதவுகின்றன என்பதை உறுதிப்படுத்தப்பட்ட தகவல்களுடன் விளக்கலாம்.",
      "इस पृष्ठ पर भवन का परिचय दें और सत्यापित जानकारी के साथ बताएं कि इसके स्थान दैनिक देखभाल, सीखने और सामुदायिक जीवन में कैसे सहायक हैं।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Building overview", "கட்டிட கண்ணோட்டம்", "भवन का परिचय"),
      feature("Infrastructure facilities", "உள்கட்டமைப்பு வசதிகள்", "बुनियादी ढांचा सुविधाएं"),
      feature("Rooms and classrooms", "அறைகள் மற்றும் வகுப்பறைகள்", "कमरे और कक्षाएं"),
      feature("Clean environment", "சுத்தமான சூழல்", "स्वच्छ वातावरण"),
      feature("Benefits", "பயன்கள்", "लाभ"),
    ],
  },
  {
    slug: "dormitory-rooms",
    title: text("Dormitory Rooms", "தங்கும் அறைகள்", "छात्रावास कक्ष"),
    description: text(
      "Use this page to share confirmed information about sleeping spaces and the care taken to keep them comfortable, clean, and suitable for residents.",
      "உறங்கும் இடங்கள் மற்றும் அவற்றை வசதியாகவும் சுத்தமாகவும் பராமரிக்க எடுக்கப்படும் நடவடிக்கைகள் பற்றிய உறுதிப்படுத்தப்பட்ட தகவலை இங்கே பகிரலாம்.",
      "यहां सोने की जगहों और उन्हें आरामदायक, साफ तथा निवासियों के अनुकूल रखने के लिए किए गए उपायों की सत्यापित जानकारी साझा करें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Sleeping arrangements", "உறங்கும் ஏற்பாடுகள்", "सोने की व्यवस्था"),
      feature("Individual spaces", "தனிப்பட்ட இடங்கள்", "व्यक्तिगत स्थान"),
      feature("Beds and storage", "படுக்கைகள் மற்றும் சேமிப்பு", "बिस्तर और भंडारण"),
      feature("Cleanliness and hygiene", "சுத்தம் மற்றும் சுகாதாரம்", "स्वच्छता और सफाई"),
      feature("Ventilation and lighting", "காற்றோட்டம் மற்றும் வெளிச்சம்", "हवादारी और प्रकाश"),
    ],
  },
  {
    slug: "kitchen-dining-hall",
    title: text("Kitchen & Dining Hall", "சமையலறை மற்றும் உணவருந்தும் அறை", "रसोई और भोजन कक्ष"),
    description: text(
      "Use this page to explain the food preparation and dining environment using confirmed, current information only.",
      "உறுதிப்படுத்தப்பட்ட தற்போதைய தகவல்களை மட்டும் பயன்படுத்தி உணவு தயாரிப்பு மற்றும் உணவருந்தும் சூழலை இங்கே விளக்கலாம்.",
      "इस पृष्ठ पर केवल सत्यापित वर्तमान जानकारी के साथ भोजन तैयारी और भोजन वातावरण का विवरण दें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Kitchen facilities", "சமையலறை வசதிகள்", "रसोई सुविधाएं"),
      feature("Food preparation and hygiene", "உணவு தயாரிப்பு மற்றும் சுகாதாரம்", "भोजन तैयारी और स्वच्छता"),
      feature("Nutritious food", "சத்தான உணவு", "पौष्टिक भोजन"),
      feature("Dining arrangements", "உணவருந்தும் ஏற்பாடுகள்", "भोजन की व्यवस्था"),
      feature("Water and cleanliness", "தண்ணீர் மற்றும் சுத்தம்", "पानी और स्वच्छता"),
    ],
  },
  {
    slug: "library-study-room",
    title: text("Library & Study Room", "நூலகம் மற்றும் படிப்பு அறை", "पुस्तकालय और अध्ययन कक्ष"),
    description: text(
      "Use this page to present the learning environment, study resources, and educational support that have been confirmed for this location.",
      "இந்த இடத்தில் உறுதிப்படுத்தப்பட்ட கற்றல் சூழல், படிப்பு வளங்கள் மற்றும் கல்வி ஆதரவு பற்றிய தகவலை இங்கே வழங்கலாம்.",
      "इस स्थान के लिए सत्यापित सीखने के वातावरण, अध्ययन संसाधनों और शैक्षिक सहायता की जानकारी यहां प्रस्तुत करें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Books and resources", "புத்தகங்கள் மற்றும் வளங்கள்", "पुस्तकें और संसाधन"),
      feature("Reading facilities", "வாசிப்பு வசதிகள்", "पढ़ने की सुविधाएं"),
      feature("Study environment", "படிப்பு சூழல்", "अध्ययन वातावरण"),
      feature("Educational support", "கல்வி ஆதரவு", "शैक्षिक सहायता"),
      feature("Digital learning", "டிஜிட்டல் கற்றல்", "डिजिटल शिक्षा"),
    ],
  },
  {
    slug: "playground-gymnasium",
    title: text("Playground & Gymnasium", "விளையாட்டு மைதானம் மற்றும் உடற்பயிற்சி கூடம்", "खेल का मैदान और व्यायामशाला"),
    description: text(
      "Use this page to introduce confirmed play, sport, and fitness opportunities, with current equipment and activity details.",
      "தற்போதுள்ள உபகரணங்கள் மற்றும் செயல்பாடுகளின் உறுதிப்படுத்தப்பட்ட தகவல்களுடன் விளையாட்டு மற்றும் உடற்பயிற்சி வாய்ப்புகளை இங்கே அறிமுகப்படுத்தலாம்.",
      "वर्तमान उपकरण और गतिविधि विवरण के साथ सत्यापित खेल, क्रीड़ा और फिटनेस अवसरों का परिचय यहां दें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Indoor and outdoor games", "உள்ளரங்கு மற்றும் வெளிப்புற விளையாட்டுகள்", "इनडोर और आउटडोर खेल"),
      feature("Sports activities", "விளையாட்டு செயல்பாடுகள்", "खेल गतिविधियां"),
      feature("Fitness activities", "உடற்தகுதி செயல்பாடுகள்", "फिटनेस गतिविधियां"),
      feature("Exercise facilities", "உடற்பயிற்சி வசதிகள்", "व्यायाम सुविधाएं"),
      feature("Sports equipment", "விளையாட்டு உபகரணங்கள்", "खेल उपकरण"),
    ],
  },
  {
    slug: "garden-greenery",
    title: text("Garden & Greenery", "தோட்டம் மற்றும் பசுமை", "बगीचा और हरियाली"),
    description: text(
      "Use this page to describe the garden environment and any confirmed nature, care, or environmental learning activities.",
      "தோட்டச் சூழல் மற்றும் உறுதிப்படுத்தப்பட்ட இயற்கை, பராமரிப்பு அல்லது சுற்றுச்சூழல் கற்றல் செயல்பாடுகளை இங்கே விளக்கலாம்.",
      "बगीचे के वातावरण और सत्यापित प्रकृति, देखभाल या पर्यावरण सीखने की गतिविधियों का विवरण यहां दें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Garden environment", "தோட்டச் சூழல்", "बगीचे का वातावरण"),
      feature("Trees and plants", "மரங்கள் மற்றும் செடிகள்", "पेड़ और पौधे"),
      feature("Nature activities", "இயற்கை செயல்பாடுகள்", "प्रकृति गतिविधियां"),
      feature("Environmental awareness", "சுற்றுச்சூழல் விழிப்புணர்வு", "पर्यावरण जागरूकता"),
      feature("Peaceful surroundings", "அமைதியான சுற்றுப்புறம்", "शांत परिवेश"),
    ],
  },
  {
    slug: "clean-drinking-water",
    title: text("Clean Drinking Water", "சுத்தமான குடிநீர்", "स्वच्छ पेयजल"),
    description: text(
      "Use this page to provide transparent, current information about water treatment, storage, maintenance, and hygiene.",
      "நீர் சுத்திகரிப்பு, சேமிப்பு, பராமரிப்பு மற்றும் சுகாதாரம் பற்றிய வெளிப்படையான தற்போதைய தகவலை இங்கே வழங்கலாம்.",
      "जल शोधन, भंडारण, रखरखाव और स्वच्छता के बारे में पारदर्शी, वर्तमान जानकारी यहां दें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Water purification", "நீர் சுத்திகரிப்பு", "जल शोधन"),
      feature("Safe drinking water", "பாதுகாப்பான குடிநீர்", "सुरक्षित पेयजल"),
      feature("Quality and hygiene", "தரம் மற்றும் சுகாதாரம்", "गुणवत्ता और स्वच्छता"),
      feature("Storage", "சேமிப்பு", "भंडारण"),
      feature("Maintenance", "பராமரிப்பு", "रखरखाव"),
    ],
  },
  {
    slug: "internet-facility",
    title: text("Internet Facility", "இணைய வசதி", "इंटरनेट सुविधा"),
    description: text(
      "Use this page to explain confirmed internet access and how it supports safe, purposeful learning.",
      "உறுதிப்படுத்தப்பட்ட இணைய அணுகல் மற்றும் அது பாதுகாப்பான, பயனுள்ள கற்றலை எவ்வாறு ஆதரிக்கிறது என்பதை இங்கே விளக்கலாம்.",
      "सत्यापित इंटरनेट पहुंच और यह सुरक्षित, उद्देश्यपूर्ण शिक्षा को कैसे सहारा देती है, इसका विवरण यहां दें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Connectivity", "இணைப்பு", "कनेक्टिविटी"),
      feature("Digital learning support", "டிஜிட்டல் கற்றல் ஆதரவு", "डिजिटल शिक्षा सहायता"),
      feature("Online resources", "ஆன்லைன் வளங்கள்", "ऑनलाइन संसाधन"),
      feature("Technology facilities", "தொழில்நுட்ப வசதிகள்", "तकनीकी सुविधाएं"),
      feature("Safe usage", "பாதுகாப்பான பயன்பாடு", "सुरक्षित उपयोग"),
    ],
  },
  {
    slug: "entertainment",
    title: text("Entertainment", "பொழுதுபோக்கு", "मनोरंजन"),
    description: text(
      "Use this page to describe confirmed recreation, cultural, and creative activities that support wellbeing and learning.",
      "நல்வாழ்வு மற்றும் கற்றலை ஆதரிக்கும் உறுதிப்படுத்தப்பட்ட பொழுதுபோக்கு, கலாச்சார மற்றும் படைப்பாற்றல் செயல்பாடுகளை இங்கே விளக்கலாம்.",
      "कल्याण और सीखने में सहायक सत्यापित मनोरंजन, सांस्कृतिक और रचनात्मक गतिविधियों का विवरण यहां दें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Television", "தொலைக்காட்சி", "टेलीविजन"),
      feature("Music and culture", "இசை மற்றும் கலாச்சாரம்", "संगीत और संस्कृति"),
      feature("Arts and crafts", "கலை மற்றும் கைவினை", "कला और शिल्प"),
      feature("Creative activities", "படைப்பாற்றல் செயல்பாடுகள்", "रचनात्मक गतिविधियां"),
      feature("Educational entertainment", "கல்வி சார்ந்த பொழுதுபோக்கு", "शैक्षिक मनोरंजन"),
    ],
  },
  {
    slug: "security",
    title: text("Security", "பாதுகாப்பு", "सुरक्षा"),
    description: text(
      "Use this page to present only verified safety measures, visitor processes, and emergency support information.",
      "உறுதிப்படுத்தப்பட்ட பாதுகாப்பு நடவடிக்கைகள், வருகையாளர் நடைமுறைகள் மற்றும் அவசர ஆதரவு தகவல்களை மட்டும் இங்கே வழங்கலாம்.",
      "इस पृष्ठ पर केवल सत्यापित सुरक्षा उपाय, आगंतुक प्रक्रियाएं और आपातकालीन सहायता जानकारी प्रस्तुत करें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("CCTV monitoring", "CCTV கண்காணிப்பு", "CCTV निगरानी"),
      feature("Security arrangements", "பாதுகாப்பு ஏற்பாடுகள்", "सुरक्षा व्यवस्थाएं"),
      feature("Visitor management", "வருகையாளர் நிர்வாகம்", "आगंतुक प्रबंधन"),
      feature("Safety guidelines", "பாதுகாப்பு வழிகாட்டுதல்கள்", "सुरक्षा दिशानिर्देश"),
      feature("Emergency support", "அவசர ஆதரவு", "आपातकालीन सहायता"),
    ],
  },
  {
    slug: "transportation",
    title: text("Transportation", "போக்குவரத்து", "परिवहन"),
    description: text(
      "Use this page to explain confirmed transportation arrangements and safety information without publishing sensitive route details.",
      "முக்கியமான பாதை விவரங்களை வெளியிடாமல், உறுதிப்படுத்தப்பட்ட போக்குவரத்து ஏற்பாடுகள் மற்றும் பாதுகாப்பு தகவலை இங்கே விளக்கலாம்.",
      "संवेदनशील मार्ग विवरण प्रकाशित किए बिना, सत्यापित परिवहन व्यवस्थाओं और सुरक्षा जानकारी का वर्णन यहां करें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("School transportation", "பள்ளிப் போக்குவரத்து", "स्कूल परिवहन"),
      feature("Vehicles", "வாகனங்கள்", "वाहन"),
      feature("Transportation safety", "போக்குவரத்து பாதுகாப்பு", "परिवहन सुरक्षा"),
      feature("Pickup and drop-off", "ஏற்றுதல் மற்றும் இறக்குதல்", "पिकअप और ड्रॉप-ऑफ"),
      feature("Route details", "பாதை விவரங்கள்", "मार्ग विवरण"),
    ],
  },
  {
    slug: "uniform-clothing",
    title: text("Uniform & Clothing", "சீருடை மற்றும் உடை", "वर्दी और कपड़े"),
    description: text(
      "Use this page to share confirmed clothing support, dress expectations, and care guidance.",
      "உறுதிப்படுத்தப்பட்ட உடை ஆதரவு, உடை தொடர்பான எதிர்பார்ப்புகள் மற்றும் பராமரிப்பு வழிகாட்டுதல்களை இங்கே பகிரலாம்.",
      "सत्यापित कपड़ा सहायता, पहनावे की अपेक्षाएं और देखभाल मार्गदर्शन यहां साझा करें।",
    ),
    imagePrompt: verifiedImage,
    features: [
      feature("Uniform details", "சீருடை விவரங்கள்", "वर्दी विवरण"),
      feature("Clothing facilities", "உடை வசதிகள்", "कपड़ा सुविधाएं"),
      feature("Seasonal support", "பருவகால ஆதரவு", "मौसमी सहायता"),
      feature("Dress code", "உடை விதிமுறை", "पहनावे के नियम"),
      feature("Clothing care", "உடை பராமரிப்பு", "कपड़ों की देखभाल"),
    ],
  },
];

export const getFacilityDetail = (slug: string) => facilityDetails.find((facility) => facility.slug === slug);
