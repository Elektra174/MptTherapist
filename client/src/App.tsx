import { Switch, Route, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { ThemeProvider } from "@/hooks/use-theme";
import { ThemeToggle } from "@/components/theme-toggle";
import { AppSidebar } from "@/components/app-sidebar";
import { ChatPage } from "@/pages/chat";
import { KnowledgePage } from "@/pages/knowledge";
import NotFound from "@/pages/not-found";
import type { Session, SessionMode, Message } from "@shared/schema";

function MainApp() {
  const [, setLocation] = useLocation();
  const [currentSession, setCurrentSession] = useState<Session | null>(null);
  const [mode, setMode] = useState<SessionMode>("session");

  const { data: sessions = [], refetch: refetchSessions } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
  });

  const createSession = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/sessions", {
        title: getSessionTitle(mode),
        mode,
        messages: [],
      });
      return res.json();
    },
    onSuccess: (newSession: Session) => {
      setCurrentSession(newSession);
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      setLocation("/");
    },
  });

  const updateSession = useMutation({
    mutationFn: async (session: Session) => {
      const res = await apiRequest("PATCH", `/api/sessions/${session.id}`, {
        messages: session.messages,
        title: session.title,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    },
  });

  const deleteSession = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/sessions/${id}`);
    },
    onSuccess: (_, deletedId) => {
      if (currentSession?.id === deletedId) {
        setCurrentSession(null);
      }
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
    },
  });

  const getSessionTitle = (sessionMode: SessionMode): string => {
    const date = new Date().toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "short",
    });
    const titles: Record<SessionMode, string> = {
      session: `Сессия ${date}`,
      supervision: `Супервизия ${date}`,
      analysis: `Разбор ${date}`,
      consultation: `Консультация ${date}`,
    };
    return titles[sessionMode];
  };

  const handleNewSession = () => {
    createSession.mutate();
  };

  const handleSelectSession = (session: Session) => {
    setCurrentSession(session);
    setMode(session.mode as SessionMode);
    setLocation("/");
  };

  const handleDeleteSession = (id: string) => {
    deleteSession.mutate(id);
  };

  const handleSessionUpdate = (session: Session) => {
    setCurrentSession(session);
    updateSession.mutate(session);
  };

  const handleModeChange = (newMode: SessionMode) => {
    setMode(newMode);
    if (currentSession && currentSession.messages.length === 0) {
      const updatedSession = {
        ...currentSession,
        mode: newMode,
        title: getSessionTitle(newMode),
      };
      setCurrentSession(updatedSession);
      updateSession.mutate(updatedSession);
    }
  };

  // Auto-create session if none exists when trying to chat
  useEffect(() => {
    if (!currentSession && sessions.length === 0) {
      // Don't auto-create, let user start manually
    }
  }, [currentSession, sessions]);

  const sidebarStyle = {
    "--sidebar-width": "18rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={sidebarStyle as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          sessions={sessions}
          currentSessionId={currentSession?.id}
          onSelectSession={handleSelectSession}
          onDeleteSession={handleDeleteSession}
          onNewSession={handleNewSession}
        />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-2 p-2 border-b bg-background h-14">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-hidden">
            <Switch>
              <Route path="/">
                <ChatPage
                  session={currentSession}
                  mode={mode}
                  onModeChange={handleModeChange}
                  onSessionUpdate={handleSessionUpdate}
                />
              </Route>
              <Route path="/knowledge" component={KnowledgePage} />
              <Route component={NotFound} />
            </Switch>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <MainApp />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
