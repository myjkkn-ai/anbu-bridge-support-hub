import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Calendar, Heart, Loader2, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import independenceDay from "@/assets/independence-day.jpg";
import fieldTrip from "@/assets/field-trip.jpg";
import playground from "@/assets/playground.jpg";
import pongalCelebration from "@/assets/pongal-celebration.jpg";
import pongalCooking from "@/assets/pongal-cooking.jpg";
import pongalEvent from "@/assets/pongal-event.jpg";
import republicDay from "@/assets/republic-day.jpg";
import amusementPark from "@/assets/amusement-park-trip.jpg";
import blackThunder from "@/assets/black-thunder-trip.jpg";
import annualDay from "@/assets/annual-day.jpg";
import ashramBuilding from "@/assets/ashram-building.jpg";
import sportsDay from "@/assets/sports-day.jpg";

type EventStory = {
  month: string; date: string; location: string; title: string; subtitle: string; description: string;
  gallery: { alt: string; caption: string }[];
  highlights: { title: string; description: string }[];
  note?: string;
};

const imagesByEvent: Record<string, string[]> = {
  "childrens-day": [independenceDay, fieldTrip, playground],
  pongal: [pongalCelebration, pongalCooking, pongalEvent],
  "republic-day": [republicDay, independenceDay, playground],
  "black-thunder-trip": [blackThunder, amusementPark, fieldTrip],
  "annual-day": [annualDay, ashramBuilding, playground],
  "sports-day": [sportsDay, playground, fieldTrip],
};

const EventDetail = () => {
  const { eventId } = useParams();
  const images = eventId ? imagesByEvent[eventId] : undefined;
  const storyQuery = useQuery({
    queryKey: ["event-story", eventId],
    enabled: Boolean(eventId && images),
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("get-event-story", { body: { eventId } });
      if (error) throw error;
      return data.story as EventStory;
    },
  });

  if (!images || storyQuery.isError) {
    return <main className="min-h-screen bg-background grid place-items-center p-6 text-center"><div><h1 className="text-2xl font-bold">நிகழ்வு கிடைக்கவில்லை</h1><Button asChild variant="outline" className="mt-4"><Link to="/#news">செய்திகளுக்கு திரும்பு</Link></Button></div></main>;
  }

  if (storyQuery.isLoading || !storyQuery.data) {
    return <main className="min-h-screen bg-background grid place-items-center"><Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading event" /></main>;
  }

  const story = storyQuery.data;
  return <div className="min-h-screen bg-background">
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border"><div className="container mx-auto px-4 py-4"><Button asChild variant="ghost" size="sm"><Link to="/#news"><ArrowLeft className="w-4 h-4 mr-2" />திரும்பு</Link></Button></div></header>
    <section className="relative py-16 md:py-24 gradient-hero"><div className="absolute top-10 left-10 text-primary-foreground/20 animate-float"><Star className="w-16 h-16 fill-current" /></div><div className="absolute bottom-10 right-10 text-primary-foreground/20 animate-float animation-delay-200"><Heart className="w-12 h-12 fill-current" /></div><div className="container mx-auto px-4 text-center relative z-10"><div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-foreground/20 text-primary-foreground mb-6"><Calendar className="w-4 h-4" /><span className="text-sm font-medium">{story.month}</span></div><h1 className="text-4xl md:text-5xl font-bold text-primary-foreground mb-4">{story.title}</h1><p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto">{story.subtitle}</p></div></section>
    <section className="py-16"><div className="container mx-auto px-4"><div className="max-w-4xl mx-auto mb-12"><div className="flex flex-wrap gap-4 justify-center mb-8"><div className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary"><Calendar className="w-4 h-4" /><span>{story.date}</span></div><div className="flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 text-secondary"><MapPin className="w-4 h-4" /><span>{story.location}</span></div></div><p className="text-muted-foreground text-lg leading-relaxed text-center">{story.description}</p></div><div className="max-w-6xl mx-auto"><h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-8">நிகழ்வு <span className="text-gradient">புகைப்படங்கள்</span></h2><div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">{story.gallery.map((image, index) => <div key={image.caption} className="group relative overflow-hidden rounded-2xl border-2 border-border hover:border-primary/30 transition-all duration-300"><div className="aspect-[4/3] overflow-hidden"><img src={images[index]} alt={image.alt} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" /></div><div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"><div className="absolute bottom-4 left-4 right-4"><p className="text-white font-medium">{image.caption}</p></div></div></div>)}</div></div><div className="max-w-4xl mx-auto mt-16"><h2 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-8">நிகழ்வின் <span className="text-gradient">சிறப்பம்சங்கள்</span></h2><div className="grid sm:grid-cols-2 gap-6">{story.highlights.map((item) => <div key={item.title} className="p-6 bg-card rounded-2xl border border-border hover:shadow-card transition-all duration-300"><div className="flex items-start gap-4"><div className="w-10 h-10 rounded-full gradient-hope flex items-center justify-center flex-shrink-0"><Star className="w-5 h-5 text-secondary-foreground" /></div><div><h3 className="font-semibold text-foreground mb-2">{item.title}</h3><p className="text-muted-foreground text-sm">{item.description}</p></div></div></div>)}</div></div>{story.note && <div className="max-w-4xl mx-auto mt-16 p-8 bg-primary/10 rounded-3xl border border-primary/20"><p className="text-muted-foreground text-center leading-relaxed">{story.note}</p></div>}</div></section>
    <section className="py-12 bg-muted/30"><div className="container mx-auto px-4 text-center"><p className="text-muted-foreground mb-4">இது போன்ற நிகழ்வுகளில் பங்கேற்க விரும்புகிறீர்களா?</p><Button asChild size="lg" variant="hero"><Link to="/#volunteer"><Heart className="w-5 h-5 mr-2" />தன்னார்வலராக சேருங்கள்</Link></Button></div></section>
  </div>;
};

export default EventDetail;