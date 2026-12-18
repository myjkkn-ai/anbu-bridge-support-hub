import { FormEvent, useState } from "react";
import { z } from "zod";
import { ArrowLeft, BookOpen, Brain, HeartPulse, Home, Loader2, Send, ShieldCheck, Sparkles, Utensils } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getServiceDetail, serviceDetailCopy, type ServiceTopic } from "@/lib/service-details";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const topicIcons = {
  book: BookOpen,
  heart: HeartPulse,
  utensils: Utensils,
  home: Home,
  shield: ShieldCheck,
  brain: Brain,
  sparkles: Sparkles,
} as const;

const helpRequestSchema = z.object({
  name: z.string().trim().min(1).max(100),
  phone: z.string().trim().regex(/^[0-9+() -]{6,30}$/),
  email: z.string().trim().email().max(255).or(z.literal("")),
  message: z.string().trim().min(1).max(1400),
});

const ServiceDetail = () => {
  const { serviceId } = useParams();
  const { language } = useLanguage();
  const { toast } = useToast();
  const service = serviceId ? getServiceDetail(serviceId) : undefined;
  const copy = serviceDetailCopy;
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "", website: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleHelpRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = helpRequestSchema.safeParse(form);
    if (!validation.success) {
      toast({ title: copy.requestError[language], description: copy.requestInvalid[language], variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("submit-service-help", {
        body: { ...validation.data, serviceKey: service.slug, website: form.website },
      });
      if (error) throw error;
      toast({ title: copy.requestSent[language], description: copy.requestSentDescription[language] });
      setForm({ name: "", phone: "", email: "", message: "", website: "" });
    } catch {
      toast({ title: copy.requestError[language], description: copy.requestErrorDescription[language], variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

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
            <Button asChild><a href="#request-help">{copy.requestHelp[language]}</a></Button>
            <Button asChild variant="outline">
              <Link to="/#contact">{copy.contactUs[language]}</Link>
            </Button>
          </div>
        </section>

        <section id="request-help" className="mt-10 rounded-2xl border border-border bg-card p-6 shadow-soft md:p-8">
          <h2 className="text-2xl font-bold text-foreground">{copy.helpFormTitle[language]}</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{copy.helpFormDescription[language]}</p>
          <form className="mt-6 grid gap-5 md:grid-cols-2" onSubmit={handleHelpRequest}>
            <div>
              <label htmlFor="service-help-name" className="text-sm font-medium text-foreground">{copy.name[language]}</label>
              <Input id="service-help-name" required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1" />
            </div>
            <div>
              <label htmlFor="service-help-phone" className="text-sm font-medium text-foreground">{copy.phone[language]}</label>
              <Input id="service-help-phone" required type="tel" maxLength={30} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-1" />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="service-help-email" className="text-sm font-medium text-foreground">{copy.email[language]}</label>
              <Input id="service-help-email" type="email" maxLength={255} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1" />
            </div>
            <div className="hidden" aria-hidden="true">
              <label htmlFor="service-help-website">Website</label>
              <input id="service-help-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(event) => setForm({ ...form, website: event.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="service-help-message" className="text-sm font-medium text-foreground">{copy.message[language]}</label>
              <Textarea id="service-help-message" required maxLength={1400} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} className="mt-1 min-h-32" />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                {isSubmitting ? copy.sending[language] : copy.submitHelp[language]}
              </Button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
};

export default ServiceDetail;