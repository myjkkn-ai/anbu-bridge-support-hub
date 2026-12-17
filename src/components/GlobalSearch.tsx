import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarDays,
  HandHeart,
  Heart,
  HelpCircle,
  House,
  Images,
  MapPin,
  MessageCircleHeart,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { DialogTitle } from "@/components/ui/dialog";
import { useLanguage } from "@/contexts/LanguageContext";

type SearchCategory = "pages" | "services" | "donations" | "events";

interface SearchEntry {
  title: string;
  description: string;
  destination: string;
  category: SearchCategory;
  icon: typeof Search;
}

const categoryLabels: Record<SearchCategory | "all", string> = {
  all: "அனைத்தும்",
  pages: "பக்கங்கள்",
  services: "சேவைகள்",
  donations: "நன்கொடை",
  events: "நிகழ்வுகள்",
};

const GlobalSearch = () => {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<SearchCategory | "all">("all");
  const { t } = useLanguage();
  const navigate = useNavigate();

  const entries = useMemo<SearchEntry[]>(() => [
    { title: t("nav.home"), description: "Helping Hearts முகப்புப் பக்கம்", destination: "/#home", category: "pages", icon: House },
    { title: t("nav.services"), description: "கல்வி, சுகாதாரம், உணவு மற்றும் பாதுகாப்பு", destination: "/#services", category: "services", icon: HandHeart },
    { title: t("nav.facilities"), description: "இல்ல வசதிகள் மற்றும் குழந்தைகளுக்கான சூழல்", destination: "/#facilities", category: "pages", icon: House },
    { title: t("nav.gallery"), description: "இல்லத்தின் படங்கள் மற்றும் நினைவுகள்", destination: "/#gallery", category: "pages", icon: Images },
    { title: t("nav.news"), description: "செய்திகள் மற்றும் நிகழ்வு அறிவிப்புகள்", destination: "/#news", category: "events", icon: Sparkles },
    { title: "அவசரத் தேவைகள்", description: "தேவைப்படும் பொருட்களைத் தேடி நிறைவேற்றுங்கள்", destination: "/needs", category: "donations", icon: Heart },
    { title: t("nav.donate"), description: "பணம், புத்தகங்கள், உடைகள், மருத்துவம், பொம்மைகள், உணவு", destination: "/#donate", category: "donations", icon: Heart },
    { title: "UPI நன்கொடை", description: "UPI செயலி அல்லது QR மூலம் நன்கொடை அளியுங்கள்", destination: "/#upi-donate", category: "donations", icon: HandHeart },
    { title: "தன்னார்வலர்", description: "உங்கள் நேரத்தையும் திறமையையும் பகிருங்கள்", destination: "/#volunteer", category: "pages", icon: Users },
    { title: t("nav.courier"), description: "பொருட்களை அனுப்பவும் கூரியரைப் பின்தொடரவும்", destination: "/#courier", category: "pages", icon: MapPin },
    { title: "பார்வையாளர் கருத்து", description: "உங்கள் மதிப்பீடு மற்றும் கருத்தைப் பகிருங்கள்", destination: "/#feedback", category: "pages", icon: MessageCircleHeart },
    { title: t("nav.contact"), description: "தொலைபேசி, மின்னஞ்சல், முகவரி மற்றும் செய்தி", destination: "/#contact", category: "pages", icon: MapPin },
    { title: "AI உதவி", description: "குரலிலும் எழுத்திலும் உதவி பெறுங்கள்", destination: "/chat", category: "pages", icon: MessageCircleHeart },
    { title: "குழந்தைகள் தினம்", description: "குழந்தைகள் தின நிகழ்வு", destination: "/events/childrens-day", category: "events", icon: CalendarDays },
    { title: "பொங்கல் விழா", description: "பொங்கல் கொண்டாட்ட நிகழ்வு", destination: "/events/pongal", category: "events", icon: CalendarDays },
    { title: "குடியரசு தினம்", description: "குடியரசு தின நிகழ்வு", destination: "/events/republic-day", category: "events", icon: CalendarDays },
    { title: "பிளாக் தண்டர் பயணம்", description: "குழந்தைகளின் பொழுதுபோக்கு பூங்கா பயணம்", destination: "/events/black-thunder-trip", category: "events", icon: CalendarDays },
    { title: "ஆண்டு விழா", description: "ஆண்டு விழா கொண்டாட்டம்", destination: "/events/annual-day", category: "events", icon: CalendarDays },
    { title: "விளையாட்டு தினம்", description: "விளையாட்டுத் தின நிகழ்வு", destination: "/events/sports-day", category: "events", icon: CalendarDays },
    { title: "உள்நுழை", description: "கணக்கில் உள்நுழையுங்கள் அல்லது புதிய கணக்கை உருவாக்குங்கள்", destination: "/login", category: "pages", icon: HelpCircle },
  ], [t]);

  const visibleEntries = category === "all" ? entries : entries.filter((entry) => entry.category === category);

  const goTo = (destination: string) => {
    setOpen(false);
    navigate(destination);

    const hash = destination.split("#")[1];
    if (hash) {
      requestAnimationFrame(() => requestAnimationFrame(() => {
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
      }));
    }
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-label="தேடு" className="gap-2">
        <Search className="w-4 h-4" />
        <span className="hidden xl:inline">தேடு</span>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <div className="border-b px-4 py-3 pr-10">
          <DialogTitle className="font-semibold text-foreground">செயலியில் தேடுங்கள்</DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">பக்கங்கள், சேவைகள், நன்கொடை வகைகள் மற்றும் நிகழ்வுகள்</p>
        </div>
        <CommandInput placeholder="எதைத் தேட விரும்புகிறீர்கள்?" />
        <div className="flex gap-2 overflow-x-auto px-3 py-3 border-b">
          {(Object.keys(categoryLabels) as Array<SearchCategory | "all">).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${category === item ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}
            >
              {categoryLabels[item]}
            </button>
          ))}
        </div>
        <CommandList className="max-h-[min(55vh,390px)]">
          <CommandEmpty>உங்கள் தேடலுக்கு முடிவுகள் இல்லை.</CommandEmpty>
          <CommandGroup heading={category === "all" ? "அனைத்து முடிவுகள்" : categoryLabels[category]}>
            {visibleEntries.map((entry) => (
              <CommandItem key={entry.destination} value={`${entry.title} ${entry.description}`} onSelect={() => goTo(entry.destination)}>
                <entry.icon className="mr-3 h-4 w-4 shrink-0 text-primary" />
                <div className="min-w-0">
                  <p className="truncate font-medium">{entry.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{entry.description}</p>
                </div>
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </>
  );
};

export default GlobalSearch;