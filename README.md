# 📝 To-Do List с Supabase

Полноценное приложение для управления задачами с использованием Supabase в качестве backend.

## 📋 Структура проекта

```
todo-project/
├── index.html      # Основная HTML-страница
├── styles.css      # Стили приложения
├── app.js          # JavaScript логика
└── README.md       # Этот файл с инструкциями
```

## 🚀 Пошаговая инструкция по настройке

### Шаг 1: Создание проекта в Supabase

1. Перейдите на [supabase.com](https://supabase.com)
2. Зарегистрируйтесь или войдите в аккаунт
3. Нажмите **"New Project"** (Новый проект)
4. Заполните данные:
   - **Name** (Имя): например "Todo App"
   - **Database Password** (Пароль БД): придумайте надежный пароль
   - **Region** (Регион): выберите ближайший к вам
5. Нажмите **"Create new project"**
6. Подождите 1-2 минуты пока проект создастся

### Шаг 2: Создание таблицы todos

1. В левом меню выберите **"SQL Editor"**
2. Нажмите **"New query"**
3. Скопируйте и вставьте следующий SQL-код:

```sql
-- Создание таблицы todos
CREATE TABLE todos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  is_done BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Включаем Row Level Security
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- Разрешаем всем пользователям читать и изменять (для разработки)
CREATE POLICY "Enable all access for all users" ON todos
  FOR ALL
  USING (true)
  WITH CHECK (true);
```

4. Нажмите **"Run"** или **Ctrl+Enter**
5. Вы увидите сообщение об успешном выполнении

### Шаг 3: Получение ключей доступа

1. В левом меню выберите **"Settings"** (Настройки) → **"API"**
2. Найдите раздел **"Project API keys"**
3. Вам понадобятся два значения:
   - **Project URL** - находится в разделе "Config"
     - Пример: `https://abcdefghijklmnop.supabase.co`
   - **anon public** ключ - находится в разделе "Project API keys"
     - Это длинная строка, начинающаяся с `eyJ...`

### Шаг 4: Настройка приложения

1. Откройте файл **`app.js`**
2. Найдите строки 5-6 в начале файла:

```javascript
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';
```

3. Замените значения на ваши данные:

```javascript
const SUPABASE_URL = 'https://ваш-проект-id.supabase.co';
const SUPABASE_ANON_KEY = 'ваш_публичный_ключ_eyJ...';
```

**Пример:**

```javascript
const SUPABASE_URL = 'https://xyzabcdefg.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

4. Сохраните файл

### Шаг 5: Запуск приложения

1. Просто откройте файл **`index.html`** в браузере (двойной клик)
2. Или используйте локальный сервер:
   ```bash
   # Если у вас установлен Python
   python -m http.server 8000

   # Или используйте VS Code с расширением "Live Server"
   ```
3. Откройте браузер и перейдите на `http://localhost:8000`

## ✨ Функциональность

- ✅ **Добавление задач** - введите текст и нажмите "Добавить"
- ✅ **Отметка выполненных** - кликните на checkbox
- ✅ **Удаление задач** - нажмите кнопку "Удалить"
- ✅ **Статистика** - отображение общего количества и выполненных задач
- ✅ **Real-time обновления** - изменения синхронизируются в реальном времени
- ✅ **Адаптивный дизайн** - работает на мобильных устройствах

## 🔒 Безопасность (для продакшена)

Текущая настройка RLS разрешает всем пользователям читать и изменять данные. Для продакшена рекомендуется:

1. Добавить аутентификацию пользователей
2. Добавить поле `user_id` в таблицу
3. Изменить RLS политику:

```sql
-- Удалить старую политику
DROP POLICY "Enable all access for all users" ON todos;

-- Создать новую политику для аутентифицированных пользователей
CREATE POLICY "Users can manage own todos" ON todos
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
```

## 🐛 Возможные проблемы

### Ошибка: "Failed to fetch"
- Проверьте правильность SUPABASE_URL и SUPABASE_ANON_KEY
- Убедитесь, что проект Supabase запущен

### Ошибка: "permission denied for table todos"
- Проверьте, что RLS политика настроена правильно
- Выполните SQL из Шага 2 еще раз

### Задачи не отображаются
- Откройте консоль разработчика (F12)
- Проверьте наличие ошибок
- Убедитесь, что таблица `todos` создана

## 📚 Дополнительные ресурсы

- [Документация Supabase](https://supabase.com/docs)
- [JavaScript SDK](https://supabase.com/docs/reference/javascript/introduction)
- [Row Level Security](https://supabase.com/docs/guides/auth/row-level-security)

## 🎉 Готово!

Теперь у вас есть полноценное To-Do приложение с облачной базой данных!
