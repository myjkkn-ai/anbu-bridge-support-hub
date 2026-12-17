import { ArrowLeft, CheckCircle2, ImageIcon } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getFacilityDetail, facilityDetailCopy } from "@/lib/facility-details";
import { useLanguage } from "@/contexts/LanguageContext";

const FacilityDetail = () => {
  const { facilityId } = useParams();
  const { language } = useLanguage();
  const copy = facilityDetailCopy;
  const facility = facilityId ? getFacilityDetail(facilityId) : undefined;

  if (!facility) {
    return (
      <main className="min-h-screen bg-background pt-24 pb-16">
        <div className="container mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-3xl font-bold text-foreground">{copy.notFoundTitle[language]}</h1>
          <p className="mt-3 text-muted-foreground">{copy.notFoundDescription[language]}</p>
          <Link to="/#facilities" className="mt-7 inline-flex items-center gap-2 text-primary font-medium hover:underline">
            <ArrowLeft className="h-4 w-4" />
            {copy.back[language]}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background pt-24 pb-16 md:pt-32">
      <div className="container mx-auto max-w-5xl px-4">
        <Link to="/#facilities" className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
          <ArrowLeft className="h-4 w-4" />
          {copy.back[language]}
        </Link>

        <section className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="grid gap-0 md:grid-cols-5">
            <div className="flex min-h-56 flex-col items-center justify-center border-b border-border bg-muted/30 p-8 text-center md:col-span-2 md:border-b-0 md:border-r">
              <ImageIcon className="h-10 w-10 text-primary" aria-hidden="true" />
              <p className="mt-4 text-sm font-medium text-foreground">{copy.imagePlaceholder[language]}</p>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">{facility.imagePrompt[language]}</p>
            </div>
            <div className="p-7 md:col-span-3 md:p-10">
              <p className="text-sm font-medium text-primary">{copy.sectionLabel[language]}</p>
              <h1 className="mt-2 text-3xl font-bold text-foreground md:text-4xl">{facility.title[language]}</h1>
              <p className="mt-4 leading-7 text-muted-foreground">{facility.description[language]}</p>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-bold text-foreground">{copy.confirmTitle[language]}</h2>
          <p className="mt-2 text-muted-foreground">{copy.confirmDescription[language]}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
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
        </section>
      </div>
    </main>
  );
};

export default FacilityDetail;