// ============================================
// НАСТРОЙКА SUPABASE
// ============================================
// ⚠️ ВАЖНО: Замените эти значения на ваши данные из Supabase
const SUPABASE_URL = 'https://kxnlthfsxtrdswqriaan.supabase.co'; // Например: https://xxxxxxxxxxxxx.supabase.co
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt4bmx0aGZzeHRyZHN3cXJpYWFuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ2NzcxNzUsImV4cCI6MjA4MDI1MzE3NX0.amhB5yNMbrPUn3D0WtYQXwh65t4dFMt4SeUnk8QSRWI'; // Ваш публичный ключ (anon/public key)

// Инициализация Supabase клиента
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================
// ПЕРЕМЕННЫЕ И DOM ЭЛЕМЕНТЫ
// ============================================
const taskInput = document.getElementById('taskInput');
const addTaskBtn = document.getElementById('addTaskBtn');
const tasksList = document.getElementById('tasksList');
const emptyState = document.getElementById('emptyState');
const loader = document.getElementById('loader');
const totalTasksEl = document.getElementById('totalTasks');
const completedTasksEl = document.getElementById('completedTasks');

// ============================================
// ФУНКЦИИ ДЛЯ РАБОТЫ С ЗАДАЧАМИ
// ============================================

/**
 * Загрузка всех задач из Supabase
 */
async function loadTasks() {
    try {
        showLoader(true);

        const { data, error } = await supabase
            .from('todos')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        renderTasks(data || []);
        updateStats(data || []);

    } catch (error) {
        console.error('Ошибка загрузки задач:', error.message);
        alert('Не удалось загрузить задачи. Проверьте подключение к Supabase.');
    } finally {
        showLoader(false);
    }
}

/**
 * Добавление новой задачи
 */
async function addTask() {
    const title = taskInput.value.trim();

    if (!title) {
        alert('Введите текст задачи!');
        return;
    }

    try {
        showLoader(true);

        const { data, error } = await supabase
            .from('todos')
            .insert([
                { title: title, is_done: false }
            ])
            .select();

        if (error) throw error;

        taskInput.value = ''; // Очищаем поле ввода
        await loadTasks(); // Перезагружаем список задач

    } catch (error) {
        console.error('Ошибка добавления задачи:', error.message);
        alert('Не удалось добавить задачу. Проверьте подключение к Supabase.');
    } finally {
        showLoader(false);
    }
}

/**
 * Переключение статуса задачи (выполнена/не выполнена)
 */
async function toggleTask(id, currentStatus) {
    try {
        const { error } = await supabase
            .from('todos')
            .update({ is_done: !currentStatus })
            .eq('id', id);

        if (error) throw error;

        await loadTasks();

    } catch (error) {
        console.error('Ошибка обновления задачи:', error.message);
        alert('Не удалось обновить задачу.');
    }
}

/**
 * Удаление задачи
 */
async function deleteTask(id) {
    if (!confirm('Вы уверены, что хотите удалить эту задачу?')) {
        return;
    }

    try {
        showLoader(true);

        const { error } = await supabase
            .from('todos')
            .delete()
            .eq('id', id);

        if (error) throw error;

        await loadTasks();

    } catch (error) {
        console.error('Ошибка удаления задачи:', error.message);
        alert('Не удалось удалить задачу.');
    } finally {
        showLoader(false);
    }
}

// ============================================
// ФУНКЦИИ ОТОБРАЖЕНИЯ
// ============================================

/**
 * Отображение списка задач
 */
function renderTasks(tasks) {
    tasksList.innerHTML = '';

    if (tasks.length === 0) {
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');

    tasks.forEach(task => {
        const taskItem = createTaskElement(task);
        tasksList.appendChild(taskItem);
    });
}

/**
 * Создание HTML элемента задачи
 */
function createTaskElement(task) {
    const div = document.createElement('div');
    div.className = `task-item ${task.is_done ? 'completed' : ''}`;

    // Форматирование даты
    const date = new Date(task.created_at);
    const formattedDate = date.toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });

    div.innerHTML = `
        <input
            type="checkbox"
            class="task-checkbox"
            ${task.is_done ? 'checked' : ''}
            onchange="toggleTask('${task.id}', ${task.is_done})"
        >
        <span class="task-title">${escapeHtml(task.title)}</span>
        <span class="task-date">${formattedDate}</span>
        <button class="delete-btn" onclick="deleteTask('${task.id}')">
            Удалить
        </button>
    `;

    return div;
}

/**
 * Обновление статистики
 */
function updateStats(tasks) {
    const total = tasks.length;
    const completed = tasks.filter(task => task.is_done).length;

    totalTasksEl.textContent = `Всего: ${total}`;
    completedTasksEl.textContent = `Выполнено: ${completed}`;
}

/**
 * Показать/скрыть loader
 */
function showLoader(show) {
    if (show) {
        loader.classList.remove('hidden');
    } else {
        loader.classList.add('hidden');
    }
}

/**
 * Экранирование HTML для безопасности
 */
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// ============================================
// ОБРАБОТЧИКИ СОБЫТИЙ
// ============================================

// Кнопка "Добавить"
addTaskBtn.addEventListener('click', addTask);

// Enter в поле ввода
taskInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addTask();
    }
});

// ============================================
// ИНИЦИАЛИЗАЦИЯ
// ============================================

// Загрузка задач при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
});

// Real-time обновления (опционально)
// Подписка на изменения в таблице todos
supabase
    .channel('todos-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'todos' }, () => {
        loadTasks();
    })
    .subscribe();
