import { useCallback, useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MessageCircleHeart, Plus, Send, LogIn, HeartHandshake, House, Mic, MicOff, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Shimmer } from "@/components/ai-elements/shimmer";
import { useVoiceConversation } from "@/hooks/use-voice-conversation";

type ChatThread = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
};

type StreamingMessage = {
  text: string;
  isLoading: boolean;
};

const focusChatComposer = () => {
  document.querySelector<HTMLTextAreaElement>("textarea[aria-label='AI உதவியாளருக்கு ஒரு செய்தி எழுதுங்கள்']")?.focus();
};

const fetchThreads = async (): Promise<ChatThread[]> => {
  const { data, error } = await supabase
    .from("ai_chat_threads")
    .select("id, title, created_at, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
};

const fetchMessages = async (threadId: string): Promise<ChatMessage[]> => {
  const { data, error } = await supabase
    .from("ai_chat_messages")
    .select("id, role, content, created_at")
    .eq("thread_id", threadId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as ChatMessage[];
};

const AIChat = () => {
  const { threadId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [userId, setUserId] = useState<string | null>(null);
  const [streaming, setStreaming] = useState<StreamingMessage | null>(null);
  const [pendingUserMessage, setPendingUserMessage] = useState<ChatMessage | null>(null);
  const [draftMessage, setDraftMessage] = useState("");
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setUserId(session?.user.id ?? null));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_, session) => {
      setUserId(session?.user.id ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  const threadsQuery = useQuery({
    queryKey: ["ai-chat-threads", userId],
    queryFn: fetchThreads,
    enabled: Boolean(userId),
  });

  const messagesQuery = useQuery({
    queryKey: ["ai-chat-messages", threadId],
    queryFn: () => fetchMessages(threadId!),
    enabled: Boolean(userId && threadId),
  });

  const createThread = useMutation({
    mutationFn: async () => {
      if (!userId) throw new Error("உள்நுழைவு தேவைப்படுகிறது.");
      const { data, error } = await supabase
        .from("ai_chat_threads")
        .insert({ user_id: userId, title: "புதிய உரையாடல்" })
        .select("id, title, created_at, updated_at")
        .single();
      if (error) throw error;
      return data as ChatThread;
    },
    onSuccess: (thread) => {
      queryClient.setQueryData<ChatThread[]>(["ai-chat-threads", userId], (current = []) => [thread, ...current]);
      navigate(`/chat/${thread.id}`);
    },
    onError: () => toast({ title: "புதிய உரையாடலைத் தொடங்க முடியவில்லை", variant: "destructive" }),
  });

  const activeThread = useMemo(
    () => threadsQuery.data?.find((thread) => thread.id === threadId),
    [threadsQuery.data, threadId]
  );

  const displayedMessages = useMemo(() => {
    const messages = messagesQuery.data ?? [];
    if (pendingUserMessage && !messages.some((message) => message.id === pendingUserMessage.id)) {
      return [...messages, pendingUserMessage];
    }
    return messages;
  }, [messagesQuery.data, pendingUserMessage]);

  useEffect(() => {
    if (userId && !threadId && !createThread.isPending) createThread.mutate();
  }, [userId, threadId, createThread]);

  useEffect(() => {
    focusChatComposer();
  }, [threadId, streaming]);

  const handleTranscript = useCallback((transcript: string) => {
    setDraftMessage(transcript);
    focusChatComposer();
  }, []);

  const {
    isListening,
    isSpeaking,
    isSupported,
    speechError,
    voiceRepliesEnabled,
    startListening,
    stopListening,
    stopSpeaking,
    setVoiceRepliesEnabled,
    speak,
  } = useVoiceConversation(handleTranscript);

  const sendMessage = useCallback(async (text: string) => {
    const content = text.trim();
    if (!content || !threadId || streaming) return;

    const { data: userMessage, error: saveError } = await supabase
      .from("ai_chat_messages")
      .insert({ thread_id: threadId, role: "user", content })
      .select("id, role, content, created_at")
      .single();
    if (saveError || !userMessage) {
      toast({ title: "உங்கள் செய்தியைச் சேமிக்க முடியவில்லை", variant: "destructive" });
      return;
    }

    queryClient.setQueryData<ChatMessage[]>(["ai-chat-messages", threadId], (current = []) => [
      ...current,
      userMessage as ChatMessage,
    ]);
    setPendingUserMessage(userMessage as ChatMessage);
    if ((messagesQuery.data?.length ?? 0) === 0) {
      await supabase
        .from("ai_chat_threads")
        .update({ title: content.slice(0, 48), updated_at: new Date().toISOString() })
        .eq("id", threadId);
      queryClient.invalidateQueries({ queryKey: ["ai-chat-threads", userId] });
    }

    setDraftMessage("");
    setStreaming({ text: "", isLoading: true });
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error("உள்நுழைவு காலாவதியானது.");

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/anbu-ai-chat`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
          apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ threadId }),
      });
      if (!response.ok || !response.body) throw new Error("AI பதில் கிடைக்கவில்லை.");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let completed = false;
      let assistantReply = "";

      while (!completed) {
        const { done, value } = await reader.read();
        buffer += decoder.decode(value ?? new Uint8Array(), { stream: !done });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";
        for (const event of events) {
          const dataLine = event.split("\n").find((line) => line.startsWith("data: "));
          if (!dataLine) continue;
          const payload = JSON.parse(dataLine.slice(6)) as { type: string; delta?: string; message?: string };
          if (payload.type === "delta" && payload.delta) {
            assistantReply += payload.delta;
            setStreaming((current) => ({ text: `${current?.text ?? ""}${payload.delta}`, isLoading: false }));
          }
          if (payload.type === "error") throw new Error(payload.message ?? "AI பதில் கிடைக்கவில்லை.");
          if (payload.type === "done") completed = true;
        }
        if (done) completed = true;
      }
      await queryClient.invalidateQueries({ queryKey: ["ai-chat-messages", threadId] });
      await queryClient.invalidateQueries({ queryKey: ["ai-chat-threads", userId] });
      speak(assistantReply);
    } catch (error) {
      toast({
        title: "AI பதில் கிடைக்கவில்லை",
        description: error instanceof Error ? error.message : "சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.",
        variant: "destructive",
      });
    } finally {
      setStreaming(null);
      setPendingUserMessage(null);
      queryClient.invalidateQueries({ queryKey: ["ai-chat-messages", threadId] });
      focusChatComposer();
    }
  }, [messagesQuery.data?.length, queryClient, speak, streaming, threadId, toast, userId]);

  if (!userId) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center p-4">
        <section className="w-full max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-card">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl gradient-hero shadow-glow">
            <HeartHandshake className="h-8 w-8 text-primary-foreground" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-primary">அன்பு இல்லம் உதவி</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground">எப்படி உதவலாம்?</h1>
          <p className="mt-3 text-muted-foreground">நன்கொடை, தன்னார்வ சேவை, தேவைகள் மற்றும் தொடர்பு பற்றி கேளுங்கள். உங்கள் உரையாடல்களைச் சேமிக்க உள்நுழையவும்.</p>
          <Button className="mt-7" size="lg" onClick={() => navigate("/login")}>
            <LogIn className="h-5 w-5" />
            உள்நுழைந்து AI chat-ஐத் தொடங்குங்கள்
          </Button>
          <Button className="mt-3" variant="ghost" onClick={() => navigate("/")}>முகப்புக்குத் திரும்பு</Button>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background p-3 sm:p-5">
      <section className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-6xl overflow-hidden rounded-3xl border border-border bg-card shadow-card">
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-muted/40 p-3 md:flex">
          <div className="mb-5 flex items-center gap-2 px-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-hero">
              <HeartHandshake className="h-5 w-5 text-primary-foreground" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">அன்பு இல்லம்</p>
              <p className="text-xs text-muted-foreground">AI உதவி</p>
            </div>
          </div>
          <Button aria-label="புதிய உரையாடலை தொடங்குங்கள்" className="w-full justify-start" variant="outline" onClick={() => createThread.mutate()} disabled={createThread.isPending}>
            <Plus className="h-4 w-4" /> புதிய உரையாடல்
          </Button>
          <div className="mt-5 flex-1 space-y-1 overflow-y-auto">
            {threadsQuery.data?.map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => navigate(`/chat/${thread.id}`)}
                className={`w-full rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${thread.id === threadId ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted"}`}
              >
                <span className="block truncate">{thread.title}</span>
              </button>
            ))}
          </div>
          <Button className="mt-3 w-full" variant="ghost" onClick={() => navigate("/")}>முகப்பு</Button>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-border px-5 py-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <MessageCircleHeart className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0">
                  <h1 className="truncate font-semibold text-foreground">{activeThread?.title ?? "புதிய உரையாடல்"}</h1>
                  <p className="text-xs text-muted-foreground">அன்பு இல்லம் பற்றி கேளுங்கள்</p>
                </div>
              </div>
              <Button asChild variant="outline" size="sm" className="shrink-0">
                <Link to="/" aria-label="முகப்புக்குத் திரும்பு">
                  <House className="h-4 w-4" aria-hidden="true" />
                  முகப்பு
                </Link>
              </Button>
            </div>
            <div className="mt-3 flex w-full gap-2 overflow-x-auto pb-1 md:hidden">
              <Button aria-label="புதிய உரையாடலை தொடங்குங்கள்" className="shrink-0" variant="outline" onClick={() => createThread.mutate()} disabled={createThread.isPending}>
                <Plus className="h-4 w-4" /> புதியது
              </Button>
              {threadsQuery.data?.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => navigate(`/chat/${thread.id}`)}
                  className={`shrink-0 rounded-lg px-3 py-2 text-sm transition-colors ${thread.id === threadId ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}
                >
                  <span className="block max-w-36 truncate">{thread.title}</span>
                </button>
              ))}
            </div>
          </header>

          <Conversation className="min-h-0 flex-1">
            <ConversationContent>
              {messagesQuery.isLoading ? (
                <p className="text-sm text-muted-foreground">உரையாடலைத் திறக்கிறது…</p>
              ) : !activeThread && threadId ? (
                <ConversationEmptyState title="இந்த உரையாடல் கிடைக்கவில்லை" description="புதிய உரையாடலைத் தொடங்குங்கள்." />
              ) : displayedMessages.length === 0 && !streaming ? (
                <ConversationEmptyState
                  title="வணக்கம்! நான் அன்பு இல்லம் உதவியாளர்."
                  description="நன்கொடை, தன்னார்வ சேவை, அவசரத் தேவைகள் அல்லது தொடர்பு குறித்து கேளுங்கள்."
                  icon={<HeartHandshake className="h-10 w-10 text-primary" aria-hidden="true" />}
                />
              ) : (
                <>
                  {displayedMessages.map((message) => (
                    <Message key={message.id} from={message.role}>
                      <MessageContent>
                        <MessageResponse>{message.content}</MessageResponse>
                      </MessageContent>
                    </Message>
                  ))}
                  {streaming && (
                    <Message from="assistant">
                      <MessageContent>
                        {streaming.text ? <MessageResponse isAnimating>{streaming.text}</MessageResponse> : <Shimmer>பதிலைத் தயாரிக்கிறேன்…</Shimmer>}
                      </MessageContent>
                    </Message>
                  )}
                </>
              )}
            </ConversationContent>
            <ConversationScrollButton />
          </Conversation>

          <div className="border-t border-border p-4">
            <PromptInput onSubmit={({ text }) => sendMessage(text)}>
              <PromptInputTextarea aria-label="AI உதவியாளருக்கு ஒரு செய்தி எழுதுங்கள்" placeholder="அன்பு இல்லம் பற்றி கேளுங்கள்…" value={draftMessage} onChange={(event) => setDraftMessage(event.target.value)} />
              <PromptInputFooter className="justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant={isListening ? "destructive" : "ghost"}
                    size="icon"
                    className="h-9 w-9"
                    onClick={isListening ? stopListening : startListening}
                    disabled={!isSupported || Boolean(streaming)}
                    aria-label={isListening ? "குரல் பதிவு நிறுத்து" : "குரலில் பேசுங்கள்"}
                    title={isSupported ? "குரலில் பேசுங்கள்" : "இந்த உலாவியில் குரல் உள்ளீடு கிடைக்கவில்லை"}
                  >
                    {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  </Button>
                  <Button
                    type="button"
                    variant={voiceRepliesEnabled ? "secondary" : "ghost"}
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => {
                      if (isSpeaking) stopSpeaking();
                      setVoiceRepliesEnabled(!voiceRepliesEnabled);
                    }}
                    aria-label={voiceRepliesEnabled ? "குரல் பதில்களை நிறுத்து" : "குரல் பதில்களை இயக்கு"}
                    title={voiceRepliesEnabled ? "குரல் பதில்களை நிறுத்து" : "குரல் பதில்களை இயக்கு"}
                  >
                    {voiceRepliesEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </Button>
                  {isListening && <span className="text-xs font-medium text-destructive">கேட்கிறேன்…</span>}
                  {isSpeaking && !isListening && <span className="text-xs text-muted-foreground">பதில் பேசுகிறது…</span>}
                </div>
                <PromptInputSubmit status={streaming ? "streaming" : "ready"} disabled={!activeThread || Boolean(streaming)}>
                  <Send className="h-4 w-4" />
                  <span className="sr-only">அனுப்பு</span>
                </PromptInputSubmit>
              </PromptInputFooter>
            </PromptInput>
            {speechError && <p className="mt-2 text-xs text-destructive" role="status">{speechError}</p>}
            <p className="mt-2 text-xs text-muted-foreground">மைக்ரோஃபோன் பொத்தானைத் தட்டி பேசலாம். குரல் பதில் பொத்தானால் AI பதிலை கேட்கலாம்.</p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AIChat;