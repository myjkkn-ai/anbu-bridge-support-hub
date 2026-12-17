import { ArrowLeft, CheckCircle2, ImageIcon } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { getFacilityDetail } from "@/lib/facility-details";

const FacilityDetail = () => {
  const { facilityId } = useParams();
  const facility = facilityId ? getFacilityDetail(facilityId) : undefined;

  if (!facility) {
    return (
      <main className="min-h-screen bg-background pt-24 pb-16">
        <div className="container mx-auto max-w-3xl px-4 text-center">
          <h1 className="text-3xl font-bold text-foreground">Facility not found</h1>
          <p className="mt-3 text-muted-foreground">Please return to the facilities section and choose one of the available options.</p>
          <Link to="/#facilities" className="mt-7 inline-flex items-center gap-2 text-primary font-medium hover:underline">
            <ArrowLeft className="h-4 w-4" />
            Back to Our Facilities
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
          Back to Our Facilities
        </Link>

        <section className="mt-8 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="grid gap-0 md:grid-cols-5">
            <div className="flex min-h-56 flex-col items-center justify-center border-b border-border bg-muted/30 p-8 text-center md:col-span-2 md:border-b-0 md:border-r">
              <ImageIcon className="h-10 w-10 text-primary" aria-hidden="true" />
              <p className="mt-4 text-sm font-medium text-foreground">Facility image placeholder</p>
              <p className="mt-2 max-w-xs text-sm text-muted-foreground">{facility.imagePrompt}</p>
            </div>
            <div className="p-7 md:col-span-3 md:p-10">
              <p className="text-sm font-medium text-primary">Our Facilities</p>
              <h1 className="mt-2 text-3xl font-bold text-foreground md:text-4xl">{facility.title}</h1>
              <p className="mt-4 leading-7 text-muted-foreground">{facility.description}</p>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-2xl font-bold text-foreground">Information to confirm</h2>
          <p className="mt-2 text-muted-foreground">Each item below is ready to be updated with verified information about this facility.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {facility.features.map((feature) => (
              <article key={feature.title} className="rounded-xl border border-border bg-card p-5">
                <div className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-foreground">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.description}</p>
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