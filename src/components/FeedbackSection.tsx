import { useState } from "react";
import { Loader2, MessageCircleHeart, Send, Star } from "lucide-react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const feedbackSchema = z.object({
  name: z.string().trim().max(100),
  email: z.string().trim().max(255).refine((value) => !value || z.string().email().safeParse(value).success, "சரியான மின்னஞ்சல் முகவரியை உள்ளிடுங்கள்."),
  rating: z.number().int().min(1, "ஒரு மதிப்பீட்டைத் தேர்ந்தெடுக்கவும்.").max(5),
  feedback: z.string().trim().min(10, "குறைந்தது 10 எழுத்துகள் எழுதுங்கள்.").max(1500, "கருத்து 1500 எழுத்துகளுக்குள் இருக்க வேண்டும்."),
});

const FeedbackSection = () => {
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [website, setWebsite] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = feedbackSchema.safeParse({ name, email, rating, feedback });
    if (!parsed.success) {
      toast({ title: "கருத்தைச் சமர்ப்பிக்க முடியவில்லை", description: parsed.error.issues[0]?.message, variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.functions.invoke("submit-visitor-feedback", {
        body: { ...parsed.data, website },
      });
      if (error) throw error;

      toast({ title: "நன்றி!", description: "உங்கள் கருத்து பாதுகாப்பாகப் பதிவு செய்யப்பட்டது." });
      setName("");
      setEmail("");
      setRating(0);
      setFeedback("");
      setWebsite("");
    } catch {
      toast({ title: "கருத்தைச் சமர்ப்பிக்க முடியவில்லை", description: "சிறிது நேரத்தில் மீண்டும் முயற்சிக்கவும்.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="feedback" className="py-20 md:py-28 bg-muted/30">
      <div className="container mx-auto max-w-3xl px-4">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-primary mb-4">
            <MessageCircleHeart className="h-4 w-4" />
            <span className="text-sm font-medium">உங்கள் கருத்து</span>
          </div>
          <h2 className="text-3xl font-bold text-foreground md:text-4xl">எங்களை மேம்படுத்த உதவுங்கள்</h2>
          <p className="mt-3 text-muted-foreground">உங்கள் அனுபவம் மற்றும் ஆலோசனையை பகிருங்கள். உங்கள் கருத்தை நிர்வாகக் குழு பார்க்கும்.</p>
        </div>

        <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-card p-6 shadow-card md:p-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="feedback-name" className="mb-2 block text-sm font-medium text-foreground">பெயர் <span className="text-muted-foreground">(விருப்பம்)</span></label>
              <input id="feedback-name" value={name} maxLength={100} onChange={(event) => setName(event.target.value)} placeholder="உங்கள் பெயர்" className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground outline-none transition-all focus:ring-2 focus:ring-primary/50" />
            </div>
            <div>
              <label htmlFor="feedback-email" className="mb-2 block text-sm font-medium text-foreground">மின்னஞ்சல் <span className="text-muted-foreground">(விருப்பம்)</span></label>
              <input id="feedback-email" type="email" value={email} maxLength={255} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className="w-full rounded-lg border border-border bg-background px-4 py-3 text-foreground outline-none transition-all focus:ring-2 focus:ring-primary/50" />
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 block text-sm font-medium text-foreground">உங்கள் மதிப்பீடு</legend>
            <div className="flex gap-2" aria-label="உங்கள் மதிப்பீடு">
              {[1, 2, 3, 4, 5].map((value) => (
                <button key={value} type="button" onClick={() => setRating(value)} className="rounded-lg p-1.5 focus:outline-none focus:ring-2 focus:ring-primary/50" aria-label={`${value} நட்சத்திரங்கள்`} aria-pressed={rating === value}>
                  <Star className={`h-7 w-7 ${value <= rating ? "fill-primary text-primary" : "text-muted-foreground/50"}`} />
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="feedback-message" className="mb-2 block text-sm font-medium text-foreground">உங்கள் கருத்து</label>
            <textarea id="feedback-message" required rows={5} value={feedback} maxLength={1500} onChange={(event) => setFeedback(event.target.value)} placeholder="உங்கள் கருத்தை இங்கே எழுதுங்கள்..." className="w-full resize-none rounded-lg border border-border bg-background px-4 py-3 text-foreground outline-none transition-all focus:ring-2 focus:ring-primary/50" />
            <p className="mt-1 text-right text-xs text-muted-foreground">{feedback.length}/1500</p>
          </div>

          <div className="hidden" aria-hidden="true">
            <label htmlFor="feedback-website">Website</label>
            <input id="feedback-website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
          </div>

          <Button type="submit" variant="hero" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            {isSubmitting ? "அனுப்பப்படுகிறது..." : "கருத்தை அனுப்புங்கள்"}
          </Button>
        </form>
      </div>
    </section>
  );
};

export default FeedbackSection;