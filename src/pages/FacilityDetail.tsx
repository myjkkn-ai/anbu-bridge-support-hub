import { FormEvent, useState } from "react";
import { ArrowLeft, CheckCircle2, ImageIcon, Loader2, MessageCircleQuestion, Send } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getFacilityDetail, facilityDetailCopy } from "@/lib/facility-details";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const FacilityDetail = () => {
  const { facilityId } = useParams();
  const { language } = useLanguage();
  const { toast } = useToast();
  const copy = facilityDetailCopy;
  const facility = facilityId ? getFacilityDetail(facilityId) : undefined;
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", question: "" });

  if (!facility) {
    return (
      <main className="min-h-screen bg-background pt-24 pb-16">
        <div className="container mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-3xl font-bold text-foreground">{copy.notFoundTitle[language]}</h1>
          <p className="mt-3 text-muted-foreground">{copy.notFoundDescription[language]}</p>
          <Link to="/#facilities" className="mt-7 inline-flex items-center gap-2 font-medium text-primary hover:underline">
            <ArrowLeft className="h-4 w-4" />
            {copy.back[language]}
          </Link>
        </div>
      </main>
    );
  }

  const handleQuestion = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("submit-contact", {
        body: {
          name: form.name,
          phone: form.phone,
          email: form.email || undefined,
          message: `[Facility question: ${facility.title.en}]\n${form.question}`,
        },
      });
      if (error) throw error;
      toast({ title: copy.questionSent[language], description: copy.questionSentDescription[language] });
      setForm({ name: "", phone: "", email: "", question: "" });
    } catch (error) {
      console.error("Unable to send facility question:", error);
      toast({ title: copy.questionError[language], description: copy.questionErrorDescription[language], variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const gallery = facility.gallery ?? [];

  return (
    <main className="min-h-screen bg-background pb-16 pt-24 md:pt-32">
      <div className="container mx-auto max-w-6xl px-4">
        <Link to="/#facilities" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />
          {copy.back[language]}
        </Link>

        <section className="mt-7 overflow-hidden rounded-2xl border border-border bg-card shadow-soft">
          <div className="grid md:grid-cols-5">
            <button
              type="button"
              className="relative min-h-64 overflow-hidden bg-muted text-left md:col-span-3"
              onClick={() => setActiveImage(gallery[0] ?? null)}
              aria-label={`${copy.viewImage[language]}: ${facility.title[language]}`}
            >
              {gallery[0] ? (
                <img src={gallery[0]} alt={`${facility.title[language]} illustration`} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 hover:scale-105" />
              ) : (
                <span className="flex h-full items-center justify-center"><ImageIcon className="h-10 w-10 text-primary" /></span>
              )}
            </button>
            <div className="p-7 md:col-span-2 md:p-9">
              <p className="text-sm font-medium text-primary">{copy.sectionLabel[language]}</p>
              <h1 className="mt-2 text-3xl font-bold text-foreground md:text-4xl">{facility.title[language]}</h1>
              <p className="mt-4 leading-7 text-muted-foreground">{facility.description[language]}</p>
            </div>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-foreground">{copy.galleryTitle[language]}</h2>
              <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{copy.galleryDescription[language]}</p>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {gallery.map((image, index) => (
              <button key={image} type="button" onClick={() => setActiveImage(image)} className="group overflow-hidden rounded-xl border border-border bg-card text-left shadow-soft" aria-label={`${copy.viewImage[language]} ${index + 1}`}>
                <img src={image} alt={`${facility.title[language]} illustration ${index + 1}`} className="aspect-[16/9] w-full object-cover transition-transform duration-500 group-hover:scale-105" loading={index === 0 ? "eager" : "lazy"} />
                <span className="block p-3 text-sm text-muted-foreground">{copy.galleryDescription[language]}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_0.82fr]">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{copy.featuresTitle[language]}</h2>
            <p className="mt-2 text-muted-foreground">{copy.confirmDescription[language]}</p>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {facility.features.map((feature) => (
                <article key={feature.en} className="rounded-xl border border-border bg-card p-5">
                  <div className="flex gap-3">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                    <div>
                      <h3 className="font-semibold text-foreground">{feature[language]}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.featurePrompt[language]}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-border bg-card p-6 shadow-soft">
            <MessageCircleQuestion className="h-7 w-7 text-primary" aria-hidden="true" />
            <h2 className="mt-3 text-xl font-bold text-foreground">{copy.questionTitle[language]}</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{copy.questionDescription[language]}</p>
            <form className="mt-5 space-y-4" onSubmit={handleQuestion}>
              <div>
                <label htmlFor="facility-question-name" className="text-sm font-medium text-foreground">{copy.name[language]}</label>
                <Input id="facility-question-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-1" maxLength={100} />
              </div>
              <div>
                <label htmlFor="facility-question-phone" className="text-sm font-medium text-foreground">{copy.phone[language]}</label>
                <Input id="facility-question-phone" required type="tel" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} className="mt-1" maxLength={30} />
              </div>
              <div>
                <label htmlFor="facility-question-email" className="text-sm font-medium text-foreground">{copy.email[language]}</label>
                <Input id="facility-question-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="mt-1" maxLength={255} />
              </div>
              <div>
                <label htmlFor="facility-question-message" className="text-sm font-medium text-foreground">{copy.question[language]}</label>
                <Textarea id="facility-question-message" required value={form.question} onChange={(event) => setForm({ ...form, question: event.target.value })} className="mt-1" maxLength={1400} />
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                {isSubmitting ? copy.sending[language] : copy.sendQuestion[language]}
              </Button>
            </form>
          </aside>
        </section>
      </div>

      <Dialog open={Boolean(activeImage)} onOpenChange={(open) => !open && setActiveImage(null)}>
        <DialogContent className="max-w-5xl p-3 sm:p-5">
          <DialogHeader className="sr-only">
            <DialogTitle>{facility.title[language]}</DialogTitle>
            <DialogDescription>{copy.galleryDescription[language]}</DialogDescription>
          </DialogHeader>
          {activeImage && <img src={activeImage} alt={`${facility.title[language]} illustration`} className="max-h-[80vh] w-full rounded-lg object-contain" />}
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default FacilityDetail;
