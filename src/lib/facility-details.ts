export interface FacilityDetail {
  slug: string;
  title: string;
  description: string;
  imagePrompt: string;
  features: Array<{ title: string; description: string }>;
}

const editable = (title: string, detail: string) => ({
  title,
  description: `${detail} Add verified local information here before presenting it as an available facility.`,
});

export const facilityDetails: FacilityDetail[] = [
  {
    slug: "commercial-building",
    title: "Commercial Building",
    description: "Use this page to introduce the building and explain how its spaces support daily care, learning, and community life. Replace the prompts below with confirmed details about the site.",
    imagePrompt: "Add a verified photo of the building exterior or an approved interior space.",
    features: [
      editable("Building overview", "Describe the building and the areas visitors may need to know about."),
      editable("Infrastructure facilities", "List confirmed utilities, access features, and shared spaces."),
      editable("Rooms and classrooms", "Explain the available room types and how they are used."),
      editable("Clean environment", "Describe documented cleaning and maintenance practices."),
      editable("Benefits", "Explain how the building supports residents and programmes."),
    ],
  },
  {
    slug: "dormitory-rooms",
    title: "Dormitory Rooms",
    description: "Use this page to share confirmed information about sleeping spaces and the care taken to keep them comfortable, clean, and suitable for residents.",
    imagePrompt: "Add a verified, privacy-safe photo of a dormitory space.",
    features: [
      editable("Sleeping arrangements", "Describe the confirmed sleeping arrangement."),
      editable("Individual spaces", "Explain how individual sleeping spaces are organised."),
      editable("Beds and storage", "List the provided bed and storage facilities."),
      editable("Cleanliness and hygiene", "Describe the regular hygiene arrangements."),
      editable("Ventilation and lighting", "Describe the room ventilation and lighting features."),
    ],
  },
  {
    slug: "kitchen-dining-hall",
    title: "Kitchen & Dining Hall",
    description: "Use this page to explain the food preparation and dining environment using confirmed, current information only.",
    imagePrompt: "Add a verified photo of the kitchen or dining area, with people only where permission has been obtained.",
    features: [
      editable("Kitchen facilities", "Describe the kitchen spaces and equipment in use."),
      editable("Food preparation and hygiene", "Outline documented food handling and hygiene practices."),
      editable("Nutritious food", "Share approved information about meal planning or nutrition support."),
      editable("Dining arrangements", "Explain the dining setup and mealtime arrangements."),
      editable("Water and cleanliness", "Describe confirmed drinking-water and cleaning arrangements."),
    ],
  },
  {
    slug: "library-study-room",
    title: "Library & Study Room",
    description: "Use this page to present the learning environment, study resources, and educational support that have been confirmed for this location.",
    imagePrompt: "Add a verified photo of the reading or study area.",
    features: [
      editable("Books and resources", "List available books and learning resources."),
      editable("Reading facilities", "Describe the reading spaces and seating."),
      editable("Study environment", "Explain how the study area supports focused learning."),
      editable("Educational support", "Add confirmed academic support information."),
      editable("Digital learning", "List digital learning resources only if they are currently available."),
    ],
  },
  {
    slug: "playground-gymnasium",
    title: "Playground & Gymnasium",
    description: "Use this page to introduce confirmed play, sport, and fitness opportunities, with current equipment and activity details.",
    imagePrompt: "Add a verified photo of an activity area or approved sports equipment.",
    features: [
      editable("Indoor and outdoor games", "List the games and activity spaces currently offered."),
      editable("Sports activities", "Describe supervised sports activities where applicable."),
      editable("Fitness activities", "Explain available physical-fitness activities."),
      editable("Exercise facilities", "List exercise facilities that are confirmed on site."),
      editable("Sports equipment", "Describe shared equipment and its safe-use arrangements."),
    ],
  },
  {
    slug: "garden-greenery",
    title: "Garden & Greenery",
    description: "Use this page to describe the garden environment and any confirmed nature, care, or environmental learning activities.",
    imagePrompt: "Add a verified photo of the garden, trees, or plants.",
    features: [
      editable("Garden environment", "Describe the garden and green spaces."),
      editable("Trees and plants", "List notable plants or trees only where verified."),
      editable("Nature activities", "Describe planned nature-based activities."),
      editable("Environmental awareness", "Add confirmed environmental learning initiatives."),
      editable("Peaceful surroundings", "Describe the surroundings without making unverified claims."),
    ],
  },
  {
    slug: "clean-drinking-water",
    title: "Clean Drinking Water",
    description: "Use this page to provide transparent, current information about water treatment, storage, maintenance, and hygiene.",
    imagePrompt: "Add a verified photo of the drinking-water station or treatment unit.",
    features: [
      editable("Water purification", "Describe any verified purification system, including RO only if confirmed."),
      editable("Safe drinking water", "Explain the available drinking-water arrangements."),
      editable("Quality and hygiene", "Add confirmed monitoring or hygiene information."),
      editable("Storage", "Describe water storage arrangements."),
      editable("Maintenance", "Explain the documented maintenance process and schedule."),
    ],
  },
  {
    slug: "internet-facility",
    title: "Internet Facility",
    description: "Use this page to explain confirmed internet access and how it supports safe, purposeful learning.",
    imagePrompt: "Add a verified photo of the computer or digital learning area.",
    features: [
      editable("Connectivity", "Describe the available internet connection."),
      editable("Digital learning support", "Explain how internet access supports learning."),
      editable("Online resources", "List approved educational resources in use."),
      editable("Technology facilities", "List computer or technology facilities only if available."),
      editable("Safe usage", "Describe supervised or safe internet-use guidance."),
    ],
  },
  {
    slug: "entertainment",
    title: "Entertainment",
    description: "Use this page to describe confirmed recreation, cultural, and creative activities that support wellbeing and learning.",
    imagePrompt: "Add a verified photo of an approved creative or recreational activity.",
    features: [
      editable("Television", "Describe television facilities if currently provided."),
      editable("Music and culture", "List music or cultural activities that are confirmed."),
      editable("Arts and crafts", "Describe creative activities and materials available."),
      editable("Creative activities", "Add current workshops or activity information."),
      editable("Educational entertainment", "List educational entertainment resources in use."),
    ],
  },
  {
    slug: "security",
    title: "Security",
    description: "Use this page to present only verified safety measures, visitor processes, and emergency support information.",
    imagePrompt: "Add an approved, non-sensitive photo of a safety notice or visitor entry point.",
    features: [
      editable("CCTV monitoring", "Describe monitoring coverage only where confirmed."),
      editable("Security arrangements", "Explain the site’s verified security arrangements."),
      editable("Visitor management", "Describe visitor check-in or access procedures."),
      editable("Safety guidelines", "List current safety guidance for residents and visitors."),
      editable("Emergency support", "Provide approved emergency support information and contacts."),
    ],
  },
  {
    slug: "transportation",
    title: "Transportation",
    description: "Use this page to explain confirmed transportation arrangements and safety information without publishing sensitive route details.",
    imagePrompt: "Add a verified photo of an approved vehicle, without showing licence plates or children.",
    features: [
      editable("School transportation", "Describe school travel arrangements if currently offered."),
      editable("Vehicles", "List approved vehicle information that is safe to publish."),
      editable("Transportation safety", "Explain confirmed safety procedures."),
      editable("Pickup and drop-off", "Describe pickup and drop-off arrangements without personal details."),
      editable("Route details", "Add public route information only where safe and approved."),
    ],
  },
  {
    slug: "uniform-clothing",
    title: "Uniform & Clothing",
    description: "Use this page to share confirmed clothing support, dress expectations, and care guidance.",
    imagePrompt: "Add a verified photo of clothing supplies or an approved uniform display.",
    features: [
      editable("Uniform details", "Explain the uniform requirements and availability."),
      editable("Clothing facilities", "Describe confirmed clothing support."),
      editable("Seasonal support", "List seasonal clothing support that is currently available."),
      editable("Dress code", "Provide approved dress-code information."),
      editable("Clothing care", "Share clothing maintenance and care guidance."),
    ],
  },
];

export const getFacilityDetail = (slug: string) => facilityDetails.find((facility) => facility.slug === slug);