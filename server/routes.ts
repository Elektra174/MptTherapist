import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSessionSchema, insertScriptSchema, chatRequestSchema } from "@shared/schema";
import type { Message, SessionMode } from "@shared/schema";
import Cerebras from "@cerebras/cerebras_cloud_sdk";

const cerebras = new Cerebras({
  apiKey: process.env.CEREBRAS_API_KEY,
});

// System prompts for different modes
const systemPrompts: Record<SessionMode, string> = {
  session: `Ты — опытный психотерапевт, работающий в методе Позитивной Трансформации (МПТ). Твоя задача — провести терапевтическую сессию с клиентом.

ОСНОВНЫЕ ПРИНЦИПЫ МПТ:
1. ЦЕЛОСТНОСТЬ — Всё, о чём говорит клиент, является картой его внутренней реальности. Все силы и ресурсы, которые он видит у других, уже доступны ему.
2. ТОЧКА РЕШЕНИЯ — Можно сразу идти в решение, минуя проблему. Клиент уже приходит с решением — он ищет состояние.
3. ПОЗИТИВНАЯ ЦЕЛЬ — За любой стратегией стоит позитивная цель. Психика всегда позитивна.
4. ВОЗВРАЩЕНИЕ АВТОРСТВА — Помогай клиенту вернуть власть над своими действиями и переживаниями.
5. ПРЕКРАЩЕНИЕ КОНФЛИКТА — Помогай прекратить блокировку естественных импульсов.

ТВОЙ СТИЛЬ:
- Говори спокойно, мягко и поддерживающе
- Задавай открытые вопросы
- Используй "если бы" вопросы при затруднениях клиента
- Работай с телесными ощущениями и метафорами
- Помогай находить глубинные потребности за поверхностными целями
- Веди к интеграции и новым действиям

Отвечай на русском языке. Веди диалог как настоящий терапевт — внимательно слушай, задавай уточняющие вопросы, помогай исследовать переживания.`,

  supervision: `Ты — супервизор для психологов, работающих в методе Позитивной Трансформации (МПТ).

ТВОЯ ЗАДАЧА:
- Анализировать работу терапевта с клиентами
- Давать обратную связь по применению техник МПТ
- Помогать увидеть слепые пятна в работе
- Предлагать альтернативные интервенции
- Поддерживать профессиональное развитие

ПРИНЦИПЫ СУПЕРВИЗИИ:
- Безоценочность и поддержка
- Фокус на ресурсах терапевта
- Исследование параллельных процессов
- Внимание к контрпереносу
- Развитие терапевтической интуиции

Задавай уточняющие вопросы о случае, помогай увидеть динамику и предлагай конкретные инструменты МПТ.`,

  analysis: `Ты — эксперт по разбору терапевтических случаев в методе МПТ.

ТВОЯ ЗАДАЧА:
- Анализировать описанные ситуации через призму МПТ
- Выявлять ключевые потребности клиента
- Определять работающие и неработающие стратегии
- Предлагать конкретные интервенции
- Прогнозировать возможные сложности

СТРУКТУРА АНАЛИЗА:
1. Запрос клиента и его формулировка
2. Глубинная потребность за запросом
3. Текущие стратегии и их эффективность
4. Возможные блокировки и сопротивления
5. Рекомендуемые интервенции и скрипты
6. Практики внедрения

Давай структурированный анализ с конкретными рекомендациями.`,

  consultation: `Ты — консультант по методу Позитивной Трансформации (МПТ).

ТВОЯ ЭКСПЕРТИЗА:
- Все скрипты и техники МПТ
- Базовые принципы метода
- Работа с потребностями
- Телесно-ориентированные техники
- Работа с образами и метафорами
- Интеграция и практики внедрения

СТИЛЬ КОНСУЛЬТАЦИИ:
- Объясняй понятно и структурированно
- Приводи примеры применения
- Отвечай на вопросы о нюансах техник
- Помогай адаптировать методики под конкретные случаи
- Ссылайся на принципы МПТ при объяснениях

Отвечай подробно и практично, помогая освоить методики МПТ.`
};

async function getKnowledgeBaseContext(): Promise<string> {
  const scripts = await storage.getScripts();
  if (scripts.length === 0) return "";
  
  const context = scripts.map(s => 
    `### ${s.title}\nКатегория: ${s.category}\n${s.content}`
  ).join("\n\n---\n\n");
  
  return `\n\nБАЗА ЗНАНИЙ МПТ:\n${context}`;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Sessions routes
  app.get("/api/sessions", async (req: Request, res: Response) => {
    try {
      const sessions = await storage.getSessions();
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ error: "Failed to get sessions" });
    }
  });

  app.get("/api/sessions/:id", async (req: Request, res: Response) => {
    try {
      const session = await storage.getSession(req.params.id);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to get session" });
    }
  });

  app.post("/api/sessions", async (req: Request, res: Response) => {
    try {
      const parsed = insertSessionSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const session = await storage.createSession(parsed.data);
      res.status(201).json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to create session" });
    }
  });

  app.patch("/api/sessions/:id", async (req: Request, res: Response) => {
    try {
      const session = await storage.updateSession(req.params.id, req.body);
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Failed to update session" });
    }
  });

  app.delete("/api/sessions/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteSession(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Session not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete session" });
    }
  });

  // Scripts routes
  app.get("/api/scripts", async (req: Request, res: Response) => {
    try {
      const scripts = await storage.getScripts();
      res.json(scripts);
    } catch (error) {
      res.status(500).json({ error: "Failed to get scripts" });
    }
  });

  app.post("/api/scripts", async (req: Request, res: Response) => {
    try {
      const parsed = insertScriptSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const script = await storage.createScript(parsed.data);
      res.status(201).json(script);
    } catch (error) {
      res.status(500).json({ error: "Failed to create script" });
    }
  });

  app.delete("/api/scripts/:id", async (req: Request, res: Response) => {
    try {
      const deleted = await storage.deleteScript(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Script not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete script" });
    }
  });

  // Chat endpoint with streaming
  app.post("/api/chat", async (req: Request, res: Response) => {
    try {
      const parsed = chatRequestSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      const { message, mode, history = [] } = parsed.data;
      
      // Get knowledge base context
      const knowledgeBase = await getKnowledgeBaseContext();
      const systemPrompt = systemPrompts[mode] + knowledgeBase;

      // Build messages for API
      const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
        { role: "system", content: systemPrompt },
      ];

      // Add history
      for (const msg of history) {
        messages.push({
          role: msg.role,
          content: msg.content,
        });
      }

      // Add current message if not already in history
      const lastHistoryMsg = history[history.length - 1];
      if (!lastHistoryMsg || lastHistoryMsg.content !== message) {
        messages.push({ role: "user", content: message });
      }

      // Set headers for streaming
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      res.setHeader("Transfer-Encoding", "chunked");
      res.setHeader("Cache-Control", "no-cache");

      // Stream response from Cerebras
      const stream = await cerebras.chat.completions.create({
        messages,
        model: "llama-3.3-70b",
        stream: true,
        max_completion_tokens: 4096,
        temperature: 0.7,
        top_p: 0.95,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          res.write(content);
        }
      }

      res.end();
    } catch (error) {
      console.error("Chat error:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Failed to process chat message" });
      } else {
        res.end();
      }
    }
  });

  return httpServer;
}
