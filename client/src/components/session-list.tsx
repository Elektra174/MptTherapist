import { cn } from "@/lib/utils";
import type { Session, SessionMode } from "@shared/schema";
import { MessageCircle, Eye, FileText, HelpCircle, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface SessionListProps {
  sessions: Session[];
  currentSessionId?: string;
  onSelectSession: (session: Session) => void;
  onDeleteSession: (sessionId: string) => void;
}

const modeIcons: Record<SessionMode, typeof MessageCircle> = {
  session: MessageCircle,
  supervision: Eye,
  analysis: FileText,
  consultation: HelpCircle,
};

const modeLabels: Record<SessionMode, string> = {
  session: "Сессия",
  supervision: "Супервизия",
  analysis: "Разбор",
  consultation: "Консультация",
};

export function SessionList({
  sessions,
  currentSessionId,
  onSelectSession,
  onDeleteSession,
}: SessionListProps) {
  if (sessions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
        <MessageCircle className="w-12 h-12 text-muted-foreground mb-4" />
        <h3 className="text-sm font-medium text-foreground mb-1">Нет сессий</h3>
        <p className="text-xs text-muted-foreground">
          Начните новый диалог с МПТ терапевтом
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1">
      <div className="flex flex-col gap-2 p-2">
        {sessions.map((session) => {
          const Icon = modeIcons[session.mode as SessionMode] || MessageCircle;
          const isActive = session.id === currentSessionId;
          const lastMessage = session.messages[session.messages.length - 1];
          
          return (
            <div
              key={session.id}
              className={cn(
                "group relative flex flex-col gap-1 p-3 rounded-lg cursor-pointer transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "hover-elevate"
              )}
              onClick={() => onSelectSession(session)}
              data-testid={`session-card-${session.id}`}
            >
              <div className="flex items-center gap-2">
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm font-medium truncate flex-1">
                  {session.title}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  data-testid={`button-delete-session-${session.id}`}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">
                  {modeLabels[session.mode as SessionMode]}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(session.updatedAt).toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </div>
              {lastMessage && (
                <p className="text-xs text-muted-foreground truncate">
                  {lastMessage.content.slice(0, 60)}...
                </p>
              )}
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}
