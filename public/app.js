const STORAGE_KEY = 'planungstafel:tasks';
const statusLabels = {
  backlog: 'Backlog',
  inProgress: 'In Arbeit',
  review: 'Review',
  done: 'Fertig',
};

const form = document.querySelector('#task-form');
const cancelEditBtn = document.querySelector('#cancel-edit');
const submitBtn = document.querySelector('#submit-button');
const columns = document.querySelectorAll('.dropzone');
const template = document.querySelector('#task-template');

let editingId = null;

const generateId = () => (crypto.randomUUID ? crypto.randomUUID() : `task-${Date.now()}-${Math.random()}`);

const loadTasks = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return seedTasks();
  }

  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : seedTasks();
  } catch (error) {
    console.error('Konnte Aufgaben nicht laden, setze zurück.', error);
    return seedTasks();
  }
};

const saveTasks = (tasks) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

const seedTasks = () => {
  const today = new Date();
  const plusDays = (days) => new Date(today.getTime() + days * 86400000).toISOString().slice(0, 10);

  return [
    {
      id: generateId(),
      title: 'Kick-off vorbereiten',
      description: 'Agenda finalisieren und Notizen teilen.',
      status: 'backlog',
      priority: 'high',
      dueDate: plusDays(1),
    },
    {
      id: generateId(),
      title: 'Mockups Review',
      description: 'Feedback für Dashboard liefern.',
      status: 'inProgress',
      priority: 'medium',
      dueDate: plusDays(3),
    },
    {
      id: generateId(),
      title: 'Dokumentation aktualisieren',
      description: 'Neue Abläufe im README erfassen.',
      status: 'review',
      priority: 'low',
      dueDate: plusDays(5),
    },
  ];
};

let tasks = loadTasks();

const render = () => {
  const counts = {};
  columns.forEach((zone) => {
    const status = zone.dataset.column;
    const list = tasks.filter((task) => task.status === status);
    const countLabel = document.querySelector(`[data-count="${status}"]`);

    counts[status] = list.length;
    zone.innerHTML = '';

    if (list.length === 0) {
      return;
    }

    const fragment = document.createDocumentFragment();
    list.forEach((task) => fragment.appendChild(buildCard(task)));
    zone.appendChild(fragment);
  });

  Object.entries(counts).forEach(([status, value]) => {
    const label = document.querySelector(`[data-count="${status}"]`);
    if (label) label.textContent = value;
  });
};

const buildCard = (task) => {
  const card = template.content.firstElementChild.cloneNode(true);

  card.dataset.id = task.id;
  card.dataset.priority = task.priority;
  card.dataset.status = task.status;

  card.querySelector('.card__id').textContent = `#${task.id.slice(0, 6)}`;
  card.querySelector('.card__priority').textContent = `Prio: ${task.priority}`;
  card.querySelector('.card__title').textContent = task.title;
  card.querySelector('.card__description').textContent = task.description || 'Keine Beschreibung';
  card.querySelector('.card__status').textContent = statusLabels[task.status];
  card.querySelector('.card__due').textContent = task.dueDate ? `Fällig: ${task.dueDate}` : 'Kein Datum';

  card.addEventListener('dragstart', (event) => {
    card.classList.add('dragging');
    event.dataTransfer.setData('text/plain', task.id);
    event.dataTransfer.effectAllowed = 'move';
  });

  card.addEventListener('dragend', () => {
    card.classList.remove('dragging');
  });

  card.querySelector('[data-action="delete"]').addEventListener('click', () => deleteTask(task.id));
  card.querySelector('[data-action="edit"]').addEventListener('click', () => startEdit(task.id));

  return card;
};

const deleteTask = (id) => {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks(tasks);
  render();
  resetForm();
};

const startEdit = (id) => {
  const task = tasks.find((entry) => entry.id === id);
  if (!task) return;

  editingId = id;
  form.title.value = task.title;
  form.description.value = task.description || '';
  form.status.value = task.status;
  form.dueDate.value = task.dueDate || '';
  form.priority.value = task.priority;

  submitBtn.textContent = 'Änderungen speichern';
  cancelEditBtn.hidden = false;
  form.scrollIntoView({ behavior: 'smooth' });
};

const resetForm = () => {
  editingId = null;
  form.reset();
  form.status.value = 'backlog';
  form.priority.value = 'medium';
  submitBtn.textContent = 'Aufgabe anlegen';
  cancelEditBtn.hidden = true;
};

const handleDrop = (status, taskId) => {
  const updated = tasks.map((task) => (task.id === taskId ? { ...task, status } : task));
  tasks = updated;
  saveTasks(tasks);
  render();
};

columns.forEach((zone) => {
  zone.addEventListener('dragover', (event) => {
    event.preventDefault();
    zone.classList.add('drop-active');
  });

  zone.addEventListener('dragleave', () => zone.classList.remove('drop-active'));

  zone.addEventListener('drop', (event) => {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain');
    const status = zone.dataset.column;
    zone.classList.remove('drop-active');
    if (id && status) handleDrop(status, id);
  });
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const newTask = {
    title: formData.get('title').trim(),
    description: formData.get('description').trim(),
    status: formData.get('status'),
    priority: formData.get('priority'),
    dueDate: formData.get('dueDate'),
  };

  if (!newTask.title) {
    form.title.focus();
    return;
  }

  if (editingId) {
    tasks = tasks.map((task) => (task.id === editingId ? { ...task, ...newTask } : task));
  } else {
    tasks = [{ id: generateId(), ...newTask }, ...tasks];
  }

  saveTasks(tasks);
  render();
  resetForm();
});

cancelEditBtn.addEventListener('click', resetForm);

render();
