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

const GlobalSearch = () => {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<SearchCategory | "all">("all");
  const { t } = useLanguage();
  const navigate = useNavigate();
  const categoryLabels: Record<SearchCategory | "all", string> = {
    all: t("search.all"), pages: t("search.pages"), services: t("search.services"), donations: t("search.donations"), events: t("search.events"),
  };

  const entries = useMemo<SearchEntry[]>(() => [
    { title: t("nav.home"), description: t("search.homeDesc"), destination: "/#home", category: "pages", icon: House },
    { title: t("nav.services"), description: t("search.servicesDesc"), destination: "/#services", category: "services", icon: HandHeart },
    { title: t("nav.facilities"), description: t("search.facilitiesDesc"), destination: "/#facilities", category: "pages", icon: House },
    { title: t("nav.gallery"), description: t("search.galleryDesc"), destination: "/#gallery", category: "pages", icon: Images },
    { title: t("nav.news"), description: t("search.newsDesc"), destination: "/#news", category: "events", icon: Sparkles },
    { title: t("search.needs"), description: t("search.needsDesc"), destination: "/needs", category: "donations", icon: Heart },
    { title: t("nav.donate"), description: t("search.donateDesc"), destination: "/#donate", category: "donations", icon: Heart },
    { title: t("search.upi"), description: t("search.upiDesc"), destination: "/#upi-donate", category: "donations", icon: HandHeart },
    { title: t("search.volunteer"), description: t("search.volunteerDesc"), destination: "/#volunteer", category: "pages", icon: Users },
    { title: t("nav.courier"), description: t("search.courierDesc"), destination: "/#courier", category: "pages", icon: MapPin },
    { title: t("search.feedback"), description: t("search.feedbackDesc"), destination: "/#feedback", category: "pages", icon: MessageCircleHeart },
    { title: t("nav.contact"), description: t("search.contactDesc"), destination: "/#contact", category: "pages", icon: MapPin },
    { title: t("search.ai"), description: t("search.aiDesc"), destination: "/chat", category: "pages", icon: MessageCircleHeart },
    { title: t("search.childrensDay"), description: t("search.childrensDay"), destination: "/events/childrens-day", category: "events", icon: CalendarDays },
    { title: t("search.pongal"), description: t("search.pongal"), destination: "/events/pongal", category: "events", icon: CalendarDays },
    { title: t("search.republicDay"), description: t("search.republicDay"), destination: "/events/republic-day", category: "events", icon: CalendarDays },
    { title: t("search.blackThunder"), description: t("search.blackThunder"), destination: "/events/black-thunder-trip", category: "events", icon: CalendarDays },
    { title: t("search.annualDay"), description: t("search.annualDay"), destination: "/events/annual-day", category: "events", icon: CalendarDays },
    { title: t("search.sportsDay"), description: t("search.sportsDay"), destination: "/events/sports-day", category: "events", icon: CalendarDays },
    { title: t("nav.login"), description: t("search.loginDesc"), destination: "/login", category: "pages", icon: HelpCircle },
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
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-label={t("search.open")} className="gap-2">
        <Search className="w-4 h-4" />
        <span className="hidden xl:inline">{t("search.open")}</span>
      </Button>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <div className="border-b px-4 py-3 pr-10">
          <DialogTitle className="font-semibold text-foreground">{t("search.title")}</DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">{t("search.subtitle")}</p>
        </div>
        <CommandInput placeholder={t("search.placeholder")} />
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
          <CommandEmpty>{t("search.empty")}</CommandEmpty>
          <CommandGroup heading={category === "all" ? t("search.results") : categoryLabels[category]}>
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