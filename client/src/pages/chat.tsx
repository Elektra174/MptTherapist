import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ChatMessage } from "@/components/chat-message";
import { ChatInput } from "@/components/chat-input";
import { ModeSelector } from "@/components/mode-selector";
import { TypingIndicator } from "@/components/typing-indicator";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Message, SessionMode, Session } from "@shared/schema";
import { Brain } from "lucide-react";

interface ChatPageProps {
  session: Session | null;
  mode: SessionMode;
  onModeChange: (mode: SessionMode) => void;
  onSessionUpdate: (session: Session) => void;
}

const modeWelcomeMessages: Record<SessionMode, string> = {
  session: "Здравствуйте! Я - ваш МПТ терапевт. Я готов провести с вами терапевтическую сессию по методу Позитивной Трансформации. Расскажите, с чем бы вы хотели поработать сегодня?",
  supervision: "Добро пожаловать на супервизию! Я помогу вам проанализировать вашу терапевтическую работу с клиентами. Расскажите о случае, который вы хотели бы разобрать.",
  analysis: "Готов помочь с разбором случая. Опишите ситуацию с клиентом, и мы вместе проанализируем её через призму МПТ.",
  consultation: "Я отвечу на ваши вопросы о методиках и скриптах МПТ. Какой аспект метода вас интересует?",
};

export function ChatPage({ session, mode, onModeChange, onSessionUpdate }: ChatPageProps) {
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [messages, setMessages] = useState<Message[]>(session?.messages || []);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");

  useEffect(() => {
    setMessages(session?.messages || []);
  }, [session?.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, streamingContent]);

  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      const userMessage: Message = {
        id: crypto.randomUUID(),
        role: "user",
        content,
        timestamp: new Date().toISOString(),
      };

      const newMessages = [...messages, userMessage];
      setMessages(newMessages);
      setIsStreaming(true);
      setStreamingContent("");

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session?.id,
          message: content,
          mode,
          history: newMessages,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Failed to send message");
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("No response stream available");
      }
      
      const decoder = new TextDecoder();
      let fullContent = "";

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value, { stream: true });
          fullContent += chunk;
          setStreamingContent(fullContent);
        }
      } catch (streamError) {
        if (fullContent) {
          // Partial response received, use what we have
          console.warn("Stream interrupted but partial response available");
        } else {
          throw streamError;
        }
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: fullContent,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...newMessages, assistantMessage];
      setMessages(finalMessages);
      setIsStreaming(false);
      setStreamingContent("");

      // Update session
      if (session) {
        const updatedSession = {
          ...session,
          messages: finalMessages,
          updatedAt: new Date().toISOString(),
        };
        onSessionUpdate(updatedSession);
      }

      return { messages: finalMessages, sessionId: session?.id };
    },
    onError: (error) => {
      setIsStreaming(false);
      setStreamingContent("");
      toast({
        title: "Ошибка",
        description: "Не удалось отправить сообщение. Попробуйте снова.",
        variant: "destructive",
      });
    },
  });

  const handleSend = (content: string) => {
    sendMessage.mutate(content);
  };

  return (
    <div className="flex flex-col h-full" data-testid="chat-page">
      <div className="flex items-center justify-center p-3 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <ModeSelector mode={mode} onModeChange={onModeChange} />
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="flex flex-col gap-4 max-w-4xl mx-auto">
          {messages.length === 0 && !isStreaming && (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                <Brain className="w-8 h-8 text-primary" />
              </div>
              <h2 className="text-xl font-semibold mb-2">МПТ Терапевт</h2>
              <p className="text-muted-foreground max-w-md leading-relaxed">
                {modeWelcomeMessages[mode]}
              </p>
            </div>
          )}

          {messages.map((message) => (
            <ChatMessage key={message.id} message={message} />
          ))}

          {isStreaming && streamingContent && (
            <div className="flex gap-3 max-w-3xl self-start">
              <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-primary text-primary-foreground">
                <Brain className="w-4 h-4" />
              </div>
              <div className="rounded-2xl px-4 py-3 bg-card text-card-foreground max-w-2xl">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {streamingContent}
                </p>
              </div>
            </div>
          )}

          {isStreaming && !streamingContent && <TypingIndicator />}
        </div>
      </ScrollArea>

      <ChatInput
        onSend={handleSend}
        disabled={isStreaming}
        placeholder={
          mode === "session"
            ? "Расскажите о вашем запросе..."
            : mode === "supervision"
            ? "Опишите случай для супервизии..."
            : mode === "analysis"
            ? "Опишите ситуацию для разбора..."
            : "Задайте вопрос о методике..."
        }
      />
    </div>
  );
}
