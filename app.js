(() => {
  const STORAGE_KEY = 'todo-app-tasks';

  // --- State ---
  let tasks = loadTasks();
  let filter = 'all'; // 'all' | 'active' | 'completed'

  // --- DOM refs ---
  const form       = document.getElementById('add-form');
  const taskInput  = document.getElementById('task-input');
  const taskList   = document.getElementById('task-list');
  const itemsLeft  = document.getElementById('items-left');
  const clearBtn   = document.getElementById('clear-completed');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const dateEl     = document.getElementById('today-date');

  // --- Init ---
  dateEl.textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });

  render();

  // --- Event listeners ---
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = taskInput.value.trim();
    if (!text) return;
    addTask(text);
    taskInput.value = '';
    taskInput.focus();
  });

  clearBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    render();
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filter = btn.dataset.filter;
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  });

  // --- Task operations ---
  function addTask(text) {
    tasks.push({ id: Date.now(), text, completed: false });
    saveTasks();
    render();
  }

  function toggleTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) task.completed = !task.completed;
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    render();
  }

  function updateTaskText(id, newText) {
    const task = tasks.find(t => t.id === id);
    if (task) task.text = newText.trim() || task.text;
    saveTasks();
  }

  // --- Render ---
  function render() {
    const visible = tasks.filter(t => {
      if (filter === 'active')    return !t.completed;
      if (filter === 'completed') return  t.completed;
      return true;
    });

    taskList.innerHTML = '';

    if (visible.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-state';
      li.textContent = filter === 'completed'
        ? 'No completed tasks yet.'
        : filter === 'active'
        ? 'Nothing left to do!'
        : 'Add your first task above.';
      taskList.appendChild(li);
    } else {
      visible.forEach(task => taskList.appendChild(createTaskEl(task)));
    }

    const activeCount = tasks.filter(t => !t.completed).length;
    itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
    clearBtn.style.display = tasks.some(t => t.completed) ? '' : 'none';
  }

  function createTaskEl(task) {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;
    li.dataset.id = task.id;

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', 'Mark task complete');
    checkbox.addEventListener('change', () => toggleTask(task.id));

    // Label (contenteditable span)
    const label = document.createElement('span');
    label.className = 'task-label';
    label.textContent = task.text;
    label.contentEditable = !task.completed;
    label.setAttribute('role', 'textbox');
    label.setAttribute('aria-label', 'Task text');
    label.addEventListener('blur', () => {
      const newText = label.textContent.trim();
      if (!newText) {
        label.textContent = task.text; // revert if empty
      } else {
        updateTaskText(task.id, newText);
      }
    });
    label.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); label.blur(); }
    });

    // Delete button
    const delBtn = document.createElement('button');
    delBtn.className = 'btn-delete';
    delBtn.textContent = '✕';
    delBtn.setAttribute('aria-label', 'Delete task');
    delBtn.addEventListener('click', () => deleteTask(task.id));

    li.appendChild(checkbox);
    li.appendChild(label);
    li.appendChild(delBtn);
    return li;
  }

  // --- Persistence ---
  function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function loadTasks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }
})();
