import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import type { ScriptCategory, InsertScript } from "@shared/schema";

interface AddScriptDialogProps {
  onAdd: (script: InsertScript) => void;
  isPending?: boolean;
}

const categories: { value: ScriptCategory; label: string }[] = [
  { value: "strategy", label: "Исследование стратегий" },
  { value: "needs", label: "Работа с потребностями" },
  { value: "emotions", label: "Работа с эмоциями" },
  { value: "identity", label: "Работа с идентичностью" },
  { value: "body", label: "Телесные практики" },
  { value: "integration", label: "Интеграция" },
  { value: "projections", label: "Проективные методики" },
  { value: "principles", label: "Базовые принципы" },
  { value: "other", label: "Другое" },
];

export function AddScriptDialog({ onAdd, isPending }: AddScriptDialogProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ScriptCategory>("other");
  const [content, setContent] = useState("");

  const handleSubmit = () => {
    if (title.trim() && content.trim()) {
      onAdd({
        title: title.trim(),
        category,
        content: content.trim(),
      });
      setTitle("");
      setCategory("other");
      setContent("");
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-script">
          <Plus className="w-4 h-4 mr-2" />
          Добавить скрипт
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Добавить новый скрипт</DialogTitle>
          <DialogDescription>
            Добавьте новую методику или скрипт в базу знаний МПТ
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Название</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Работа с внутренним критиком"
              data-testid="input-script-title"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="category">Категория</Label>
            <Select value={category} onValueChange={(v) => setCategory(v as ScriptCategory)}>
              <SelectTrigger data-testid="select-script-category">
                <SelectValue placeholder="Выберите категорию" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="content">Содержание скрипта</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Опишите шаги скрипта, вопросы для клиента, особенности применения..."
              className="min-h-[200px]"
              data-testid="textarea-script-content"
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Отмена
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!title.trim() || !content.trim() || isPending}
            data-testid="button-save-script"
          >
            Сохранить
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
