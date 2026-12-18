import { ArrowLeft, BookOpen, Brain, HeartPulse, Home, ShieldCheck, Sparkles, Utensils } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getServiceDetail, serviceDetailCopy, type ServiceTopic } from "@/lib/service-details";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";

const topicIcons = {
  book: BookOpen,
  heart: HeartPulse,
  utensils: Utensils,
  home: Home,
  shield: ShieldCheck,
  brain: Brain,
  sparkles: Sparkles,
} as const;

const ServiceDetail = () => {
  const { serviceId } = useParams();
  const { language } = useLanguage();
  const service = serviceId ? getServiceDetail(serviceId) : undefined;
  const copy = serviceDetailCopy;

  if (!service) {
    return (
      <main className="min-h-screen bg-background pb-16 pt-24 md:pt-32">
        <div className="container mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-3xl font-bold text-foreground">{copy.notFoundTitle[language]}</h1>
          <p className="mt-3 text-muted-foreground">{copy.notFoundDescription[language]}</p>
          <Link to="/#services" className="mt-7 inline-flex items-center gap-2 font-medium text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" />
            {copy.back[language]}
          </Link>
        </div>
      </main>
    );
  }

  const ServiceIcon = topicIcons[service.icon];
  const accentClass = service.accent === "secondary" ? "bg-secondary/10 text-secondary" : service.accent === "accent" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary";

  return (
    <main className="min-h-screen bg-background pb-16 pt-24 md:pt-32">
      <div className="container mx-auto max-w-6xl px-4">
        <Link to="/#services" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />
          {copy.back[language]}
        </Link>

        <section className="mt-7 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          <div className="grid items-center gap-6 p-7 md:grid-cols-[auto_1fr] md:p-10">
            <div className={`flex h-20 w-20 items-center justify-center rounded-2xl ${accentClass}`}>
              <ServiceIcon className="h-10 w-10" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-medium text-primary">{copy.sectionLabel[language]}</p>
              <h1 className="mt-2 text-3xl font-bold text-foreground md:text-4xl">{service.title[language]}</h1>
              <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">{service.introduction[language]}</p>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-2xl font-bold text-foreground">{copy.topicsTitle[language]}</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {service.topics.map((item: ServiceTopic) => {
              const TopicIcon = topicIcons[item.icon];
              return (
                <article key={item.title.en} className="rounded-xl border border-border bg-card p-5 shadow-soft">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${accentClass}`}>
                    <TopicIcon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-semibold text-foreground">{item.title[language]}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{item.description[language]}</p>
                </article>
              );
            })}
          </div>
        </section>

        <section className="mt-10 rounded-2xl border border-primary/20 bg-primary/5 p-6 md:flex md:items-center md:justify-between md:gap-8 md:p-8">
          <div>
            <h2 className="text-xl font-bold text-foreground">{copy.availabilityTitle[language]}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{copy.availabilityDescription[language]}</p>
          </div>
          <div className="mt-5 flex flex-wrap gap-3 md:mt-0 md:shrink-0">
            <Button asChild>
              <Link to="/#contact">{copy.requestHelp[language]}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/#contact">{copy.contactUs[language]}</Link>
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
};

export default ServiceDetail;