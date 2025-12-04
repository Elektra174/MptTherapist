import type { 
  User, InsertUser, 
  Session, InsertSession, 
  Script, InsertScript,
  Message 
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Sessions
  getSessions(): Promise<Session[]>;
  getSession(id: string): Promise<Session | undefined>;
  createSession(session: InsertSession): Promise<Session>;
  updateSession(id: string, updates: Partial<InsertSession>): Promise<Session | undefined>;
  deleteSession(id: string): Promise<boolean>;
  
  // Scripts (Knowledge Base)
  getScripts(): Promise<Script[]>;
  getScript(id: string): Promise<Script | undefined>;
  createScript(script: InsertScript): Promise<Script>;
  deleteScript(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private sessions: Map<string, Session>;
  private scripts: Map<string, Script>;

  constructor() {
    this.users = new Map();
    this.sessions = new Map();
    this.scripts = new Map();
    
    // Initialize with default MPT knowledge base scripts
    this.initializeKnowledgeBase();
  }

  private initializeKnowledgeBase() {
    const defaultScripts: InsertScript[] = [
      {
        title: "Исследование стратегий",
        category: "strategy",
        content: `Скрипт работает когда человек что-то делает, но испытывает сопротивление, недостаток энергии, теряет ощущение глубинного смысла.

ИССЛЕДУЕМ ЦЕЛИ:
- Есть ли область жизни, где не хватает энергии?
- Как формулируешь свои цели в этой сфере?
- Что именно происходит? Опиши действия и результат.
- Как себя при этом чувствуешь?
- Насколько важно изменить это? (1-10)

ПОИСК ГЛУБИННОЙ ПОТРЕБНОСТИ:
- Какова цель действий?
- Что хочешь получить?
- К чему это приведет?
- Какую потребность реализуешь?
- Есть ли что-то глубже?

ЭНЕРГИЯ ПОТРЕБНОСТИ:
- Где в теле переживается потребность?
- Опиши телесное ощущение.
- Если бы мог стать этой энергией — что изменилось бы?

МЕТАПОЗИЦИЯ:
- Глазами энергии посмотри на жизнь клиента.
- Каким его видишь?
- Есть ли что-то, что он не видит?

ИНТЕГРАЦИЯ И НОВЫЕ ДЕЙСТВИЯ:
- Как энергия могла бы проявляться через клиента?
- Какой новый способ действовать родился бы?
- Есть ли первый шаг?`
      },
      {
        title: "Работа с телесными ощущениями",
        category: "body",
        content: `Когда обнаруживаем конфликт на уровне тела (блокировка, сжатие, напряжение, боль):

АЛГОРИТМ:
1. Находим ощущение сжатия
2. Исследуем: "Что же я сжимаю?"
3. Становимся тем, что сжимается или удерживается
4. От лица этой части отвечаем: "Чего же я хочу?"

Можно работать с любыми симптомами и психосоматикой — внутри любого процесса спрятана нереализованная потребность.`
      },
      {
        title: "Работа с эмоциями",
        category: "emotions",
        content: `Когда возникает эмоция в ситуации:

1. Обнаружить и назвать эмоцию
2. Создать фигуру для соединения:
   - Образ
   - Метафора
   - Телесное ощущение (где переживается в теле)
3. Соединиться с этой фигурой

Так выходим на информацию о потребности, которая запускает эту эмоцию.`
      },
      {
        title: "Принцип целостности",
        category: "principles",
        content: `Всё, о чём говорит клиент — это карта его внутренней реальности. Что бы он ни описывал — он описывает себя.

Силы, ресурсы, возможности, которые я вижу у других — на самом деле уже доступны мне как мой личный психический материал.

Возможные стратегии:
- Исследование и присвоение проекций
- Доступ к ресурсам, которых "не хватает"
- Переживание себя как источника этих ресурсов
- Выход за границы привычного самоописания`
      },
      {
        title: "Точка решения",
        category: "principles",
        content: `Можно не заниматься "проблемой", а сразу отправиться в решение.

Клиент уже приходит с решением — он ищет состояние, которое предполагает переживать при выполнении условий.

Пример: "Когда у меня будет миллион — я буду счастлив". Но состояние счастья доступно здесь и сейчас.

Можно:
1. Отправиться в "точку решения"
2. Найти искомое состояние
3. Создать образ-якорь
4. Научиться возвращаться в него в любой момент`
      },
      {
        title: "Позитивная цель",
        category: "principles",
        content: `Любая стратегия всегда служит реализации позитивной цели. Исключений нет — психика всегда позитивна.

В момент, когда решение было найдено — оно было наилучшим из доступных.

Человек описывает как проблему ситуации, когда работавшее решение стало неадекватно изменившейся ситуации.

Стратегия:
- За любой стратегией найти конструктивную цель
- Проверить реализуется ли она в настоящем
- Найти формы поведения, которые решают эту задачу эффективнее`
      },
      {
        title: "Возвращение авторства",
        category: "principles",
        content: `На уровне описания клиент может приписывать силу и способность действовать другим людям или отщепленным аспектам себя.

Это искажает восприятие и поддерживает модель выученной беспомощности.

Этапы возвращения авторства:
1. Пересмотр всех личных активностей
2. Обнаружение истинной принадлежности действий
3. Прекращение создания неверных описаний
4. Восстановление связи с собственными действиями`
      },
      {
        title: "Прекращение конфликта",
        category: "principles",
        content: `Принцип заключается в том, что человек перестаёт прерывать процесс реализации потребности.

Естественная цепочка:
Потребность → Импульс → Действие → Результат

При блокировке импульса возникает внутреннее трение и напряжение.

Шаги по прекращению конфликта:
1. Исследование последствий устранения конфликта
2. Прекращение создания расщепления
3. Изучение "черных ящиков" психики
4. Объединение с конфликтующей частью себя`
      },
      {
        title: "Привычная идентичность и трансформация",
        category: "identity",
        content: `Привычная идентичность — то, как мы воспринимаем себя, с чем идентифицируемся.

Метафора "Гадкого утенка": лебедь искренне верил, что он утенок. Это определило всё его поведение.

Процесс трансформации:
- До: Вера в собственную "гадкость", восприятие мира как жестокого
- После: Осознание себя как прекрасного лебедя, видение мира как прекрасного места

Терапевт создаёт контекст, где клиент может:
- Пережить себя как нечто большее
- Получить доступ к заблокированным ресурсам
- Увидеть новые способы действия`
      },
      {
        title: "Корректный запрос",
        category: "principles",
        content: `Пять условий корректного запроса:

1. ПОЗИТИВНАЯ ФОРМУЛИРОВКА
"Хочу избавиться от..." → "Что хочу чувствовать вместо?"

2. МОТИВИРУЮЩИЙ ХАРАКТЕР
Два источника энергии:
- Мотивация минус (дискомфорт)
- Мотивация плюс (желание достичь)

3. РЕАЛИСТИЧНОСТЬ
Запрос должен быть достижим в рамках терапии

4. ЭКОЛОГИЧНОСТЬ
Изменения не должны вредить другим сферам жизни

5. ЗОНА ВЛИЯНИЯ КЛИЕНТА
Изменения должны быть в его контроле`
      }
    ];

    for (const script of defaultScripts) {
      const id = randomUUID();
      this.scripts.set(id, {
        ...script,
        id,
        createdAt: new Date(),
      });
    }
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Sessions
  async getSessions(): Promise<Session[]> {
    return Array.from(this.sessions.values()).sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }

  async getSession(id: string): Promise<Session | undefined> {
    return this.sessions.get(id);
  }

  async createSession(insertSession: InsertSession): Promise<Session> {
    const id = randomUUID();
    const now = new Date();
    const session: Session = {
      ...insertSession,
      id,
      createdAt: now,
      updatedAt: now,
    };
    this.sessions.set(id, session);
    return session;
  }

  async updateSession(id: string, updates: Partial<InsertSession>): Promise<Session | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;

    const updated: Session = {
      ...session,
      ...updates,
      updatedAt: new Date(),
    };
    this.sessions.set(id, updated);
    return updated;
  }

  async deleteSession(id: string): Promise<boolean> {
    return this.sessions.delete(id);
  }

  // Scripts
  async getScripts(): Promise<Script[]> {
    return Array.from(this.scripts.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getScript(id: string): Promise<Script | undefined> {
    return this.scripts.get(id);
  }

  async createScript(insertScript: InsertScript): Promise<Script> {
    const id = randomUUID();
    const script: Script = {
      ...insertScript,
      id,
      createdAt: new Date(),
    };
    this.scripts.set(id, script);
    return script;
  }

  async deleteScript(id: string): Promise<boolean> {
    return this.scripts.delete(id);
  }
}

export const storage = new MemStorage();
