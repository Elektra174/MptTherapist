import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ScriptCard } from "@/components/script-card";
import { AddScriptDialog } from "@/components/add-script-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { BookOpen, Search } from "lucide-react";
import type { Script, InsertScript } from "@shared/schema";
import { useState } from "react";

export function KnowledgePage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: scripts, isLoading } = useQuery<Script[]>({
    queryKey: ["/api/scripts"],
  });

  const addScript = useMutation({
    mutationFn: async (script: InsertScript) => {
      const res = await apiRequest("POST", "/api/scripts", script);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scripts"] });
      toast({
        title: "Скрипт добавлен",
        description: "Новый скрипт успешно добавлен в базу знаний.",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось добавить скрипт.",
        variant: "destructive",
      });
    },
  });

  const deleteScript = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/scripts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scripts"] });
      toast({
        title: "Скрипт удален",
        description: "Скрипт удален из базы знаний.",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить скрипт.",
        variant: "destructive",
      });
    },
  });

  const filteredScripts = scripts?.filter((script) =>
    script.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    script.content.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full" data-testid="knowledge-page">
      <div className="flex items-center justify-between gap-4 p-4 border-b">
        <div className="flex items-center gap-3">
          <BookOpen className="w-5 h-5 text-primary" />
          <h1 className="text-lg font-semibold">База знаний МПТ</h1>
        </div>
        <AddScriptDialog onAdd={addScript.mutate} isPending={addScript.isPending} />
      </div>

      <div className="p-4 border-b">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Поиск по скриптам..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-scripts"
          />
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-xl" />
            ))}
          </div>
        ) : filteredScripts && filteredScripts.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredScripts.map((script) => (
              <ScriptCard
                key={script.id}
                script={script}
                onDelete={deleteScript.mutate}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <BookOpen className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-lg font-semibold mb-2">
              {searchQuery ? "Ничего не найдено" : "База знаний пуста"}
            </h2>
            <p className="text-sm text-muted-foreground max-w-md">
              {searchQuery
                ? "Попробуйте изменить поисковый запрос"
                : "Добавьте первый скрипт или методику МПТ с помощью кнопки выше"}
            </p>
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
