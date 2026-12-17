import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Box, ChevronRight, CircleHelp, FileText, HeartHandshake, Home, Loader2, Search, Send, ShieldCheck, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLanguage } from "@/contexts/LanguageContext";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { facilityModules, isModuleKey, type ModuleKey } from "@/lib/facility-modules";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const labels = {
  home: { en: "Home", ta: "முகப்பு", hi: "होम" }, back: { en: "All facilities", ta: "அனைத்து வசதிகள்", hi: "सகல வசதிகள்" },
  search: { en: "Search published content", ta: "வெளியிடப்பட்ட உள்ளடக்கத்தைத் தேடுங்கள்", hi: "प्रकाशित सामग्री खोजें" }, categories: { en: "Categories", ta: "வகைகள்", hi: "श्रेणियां" },
  content: { en: "Published content", ta: "வெளியிடப்பட்ட உள்ளடக்கம்", hi: "प्रकाशित सामग्री" }, noContent: { en: "No published content is available yet. Please check back after the administrator publishes it.", ta: "இன்னும் வெளியிடப்பட்ட உள்ளடக்கம் இல்லை. நிர்வாகி வெளியிட்ட பிறகு மீண்டும் பாருங்கள்.", hi: "अभी कोई प्रकाशित सामग्री उपलब्ध नहीं है। व्यवस्थापक के प्रकाशित करने के बाद फिर देखें।" },
  request: { en: "Request support", ta: "உதவி கோருங்கள்", hi: "सहायता का अनुरोध करें" }, donate: { en: "Donate", ta: "வழங்குங்கள்", hi: "दान करें" },
  requestType: { en: "Request type", ta: "கோரிக்கை வகை", hi: "अनुरोध प्रकार" }, category: { en: "Category", ta: "வகை", hi: "श्रेणी" }, details: { en: "Details", ta: "விவரங்கள்", hi: "विवरण" }, document: { en: "Optional document", ta: "விருப்ப ஆவணம்", hi: "वैकल्पिक दस्तावेज़" }, submit: { en: "Submit privately", ta: "தனிப்பட்ட முறையில் சமர்ப்பிக்கவும்", hi: "निजी रूप से जमा करें" },
  login: { en: "Sign in to submit a request", ta: "கோரிக்கையை சமர்ப்பிக்க உள்நுழையவும்", hi: "अनुरोध भेजने के लिए साइन इन करें" }, submitted: { en: "Your request was submitted privately.", ta: "உங்கள் கோரிக்கை தனிப்பட்ட முறையில் சமர்ப்பிக்கப்பட்டது.", hi: "आपका अनुरोध निजी रूप से जमा कर दिया गया है।" },
  safe: { en: "Personal requests are visible only to you and administrators.", ta: "உங்கள் தனிப்பட்ட கோரிக்கைகள் உங்களுக்கும் நிர்வாகிகளுக்கும் மட்டுமே தெரியும்.", hi: "आपके निजी अनुरोध केवल आपको और व्यवस्थापकों को दिखाई देते हैं।" },
} as const;

type Content = { id: string; title: string; summary: string; content_type: string; image_url: string | null; metadata: Record<string, unknown>; parent_id: string | null; position: number };

const SupportModule = () => {
  const { moduleKey } = useParams();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [requestType, setRequestType] = useState<"request" | "donation" | "application" | "emergency">("request");
  const [details, setDetails] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const module = isModuleKey(moduleKey) ? facilityModules[moduleKey] : null;

  const contentQuery = useQuery({
    queryKey: ["facility-content", moduleKey],
    enabled: !!module,
    queryFn: async () => {
      const { data, error } = await supabase.from("facility_content").select("id,title,summary,content_type,image_url,metadata,parent_id,position").eq("module_key", moduleKey!).eq("is_published", true).order("position").order("created_at");
      if (error) throw error;
      return (data ?? []) as Content[];
    },
  });

  const visibleContent = useMemo(() => (contentQuery.data ?? []).filter((entry) => {
    const needle = search.trim().toLowerCase();
    const matchesSearch = !needle || `${entry.title} ${entry.summary} ${entry.content_type}`.toLowerCase().includes(needle);
    const matchesCategory = !selectedCategory || String(entry.metadata.category ?? "") === selectedCategory;
    return matchesSearch && matchesCategory;
  }), [contentQuery.data, search, selectedCategory]);

  const requestMutation = useMutation({
    mutationFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) throw new Error("LOGIN_REQUIRED");
      let documentPath: string | null = null;
      if (file) {
        const extension = file.name.split(".").pop()?.toLowerCase() || "file";
        documentPath = `${session.user.id}/${crypto.randomUUID()}.${extension}`;
        const { error: uploadError } = await supabase.storage.from("facility-documents").upload(documentPath, file, { contentType: file.type, upsert: false });
        if (uploadError) throw uploadError;
      }
      const { error } = await supabase.from("facility_requests").insert({ requester_id: session.user.id, module_key: module!.key, request_type: requestType, category: selectedCategory, details: details.trim(), document_path: documentPath });
      if (error) throw error;
    },
    onSuccess: () => { setDetails(""); setFile(null); toast({ title: labels.submitted[language] }); queryClient.invalidateQueries({ queryKey: ["facility-requests"] }); },
    onError: (error) => {
      if (error instanceof Error && error.message === "LOGIN_REQUIRED") { toast({ title: labels.login[language], variant: "destructive" }); navigate("/login"); return; }
      toast({ title: "Error", description: error instanceof Error ? error.message : "Unable to submit request", variant: "destructive" });
    },
  });

  if (!module) return <main className="min-h-screen pt-28 text-center"><p>Module not found.</p><Link to="/">Home</Link></main>;
  const Icon = module.key === "books" ? BookOpen : module.key === "medical-aid" ? HeartHandshake : Box;

  return <main className="min-h-screen bg-background pt-20 pb-16 sm:pt-24">
    <div className="container mx-auto max-w-6xl px-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link to="/" className="inline-flex items-center gap-1 hover:text-primary"><Home className="h-4 w-4" /> {labels.home[language]}</Link><ChevronRight className="h-4 w-4" /><Link to="/#donate" className="hover:text-primary">{labels.back[language]}</Link><ChevronRight className="h-4 w-4" /><span className="text-foreground">{module.title[language]}</span>
      </nav><LanguageSwitcher /></div>
      <section className="rounded-3xl border border-primary/20 bg-primary/5 p-6 sm:p-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between"><div className="max-w-3xl"><div className="mb-3 inline-flex rounded-full bg-card px-3 py-1 text-sm font-medium text-primary"><Icon className="mr-2 h-4 w-4" />{module.eyebrow[language]}</div><h1 className="text-3xl font-bold text-foreground sm:text-4xl">{module.title[language]}</h1><p className="mt-3 leading-7 text-muted-foreground">{module.description[language]}</p></div><Button asChild variant="outline" className="shrink-0"><Link to="/"><ArrowLeft className="mr-2 h-4 w-4" />{labels.back[language]}</Link></Button></div>
      </section>

      <section className="mt-8" aria-label={labels.categories[language]}><h2 className="mb-4 text-2xl font-bold text-foreground">{labels.categories[language]}</h2><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{module.categories.map((category) => <button key={category.en} type="button" onClick={() => setSelectedCategory(category.en === selectedCategory ? "" : category.en)} className={`rounded-2xl border p-5 text-left transition ${selectedCategory === category.en ? "border-primary bg-primary/10" : "border-border bg-card hover:border-primary/40"}`}><p className="font-semibold text-foreground">{category[language]}</p><p className="mt-2 text-sm text-muted-foreground">{module.key === "books" ? "Browse published learning content" : "View published listings and information"}</p></button>)}</div></section>

      <section className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div><div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><h2 className="text-2xl font-bold">{labels.content[language]}</h2><div className="relative w-full sm:max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={labels.search[language]} className="pl-9" /></div></div>
          {contentQuery.isLoading ? <div className="py-16 text-center"><Loader2 className="mx-auto h-7 w-7 animate-spin text-primary" /></div> : contentQuery.isError ? <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-5 text-sm text-destructive">Unable to load published content.</div> : visibleContent.length === 0 ? <div className="rounded-2xl border border-dashed border-border p-10 text-center"><CircleHelp className="mx-auto h-9 w-9 text-muted-foreground" /><p className="mt-3 text-muted-foreground">{labels.noContent[language]}</p></div> : <div className="space-y-3">{visibleContent.map((entry) => <Link key={entry.id} to={`/support/${module.key}/read/${entry.id}`} className="group flex gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-primary/40 hover:shadow-soft"><div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><FileText className="h-6 w-6" /></div><div className="min-w-0"><p className="font-semibold text-foreground group-hover:text-primary">{entry.title}</p><p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{entry.summary || labels.noContent[language]}</p><p className="mt-2 text-xs font-medium uppercase tracking-wide text-primary">{entry.content_type.replace(/_/g, " ")}</p></div></Link>)}</div>}</div>
        <aside className="h-fit rounded-2xl border border-border bg-card p-5"><h2 className="text-lg font-bold">{module.requestLabel[language]}</h2><p className="mt-2 text-sm text-muted-foreground">{labels.safe[language]}</p><div className="mt-5 space-y-4"><div><Label>{labels.requestType[language]}</Label><Select value={requestType} onValueChange={(value) => setRequestType(value as typeof requestType)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="request">{labels.request[language]}</SelectItem>{module.donateLabel && <SelectItem value="donation">{labels.donate[language]}</SelectItem>}{module.key === "financial-aid" && <SelectItem value="application">Application</SelectItem>}{module.key === "medical-aid" && <SelectItem value="emergency">Emergency</SelectItem>}</SelectContent></Select></div><div><Label>{labels.category[language]}</Label><Select value={selectedCategory || "unspecified"} onValueChange={(value) => setSelectedCategory(value === "unspecified" ? "" : value)}><SelectTrigger className="mt-1"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="unspecified">Not specified</SelectItem>{module.categories.map((category) => <SelectItem key={category.en} value={category.en}>{category[language]}</SelectItem>)}</SelectContent></Select></div><div><Label>{labels.details[language]}</Label><Textarea className="mt-1" value={details} onChange={(e) => setDetails(e.target.value.slice(0, 3000))} maxLength={3000} placeholder="Describe what you need" /></div><div><Label>{labels.document[language]}</Label><Input className="mt-1" type="file" accept="application/pdf,image/jpeg,image/png,image/webp" onChange={(event) => setFile(event.target.files?.[0] ?? null)} /></div><Button className="w-full" onClick={() => requestMutation.mutate()} disabled={requestMutation.isPending || !details.trim()}>{requestMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}{labels.submit[language]}</Button></div><div className="mt-4 flex gap-2 rounded-xl bg-muted/50 p-3 text-xs text-muted-foreground"><ShieldCheck className="h-4 w-4 shrink-0 text-primary" />{labels.safe[language]}</div></aside>
      </section>
    </div>
  </main>;
};
export default SupportModule;
