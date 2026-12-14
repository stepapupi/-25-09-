const { createElement: h, useState, useRef, useEffect } = React;

const filters = {
  'Все': () => true,
  'Активные': task => !task.done,
  'Выполненные': task => task.done
};

function TaskForm({ initial = '', onSave, onCancel }) {
  const [value, setValue] = useState(initial);
  const editing = Boolean(onCancel);

  function submit(event) {
    event.preventDefault();
    if (!value.trim()) return;
    onSave(value.trim());
    setValue('');
    if (!editing) event.currentTarget.elements.title.focus();
  }

  return h('form', { onSubmit: submit, onKeyDown(event) {
    if (editing && event.key === 'Escape') onCancel();
  } },
    h('input', {
      name: 'title', type: 'text', value, autoFocus: editing,
      'aria-label': editing ? 'Изменить задачу' : 'Новая задача',
      placeholder: 'Что нужно сделать?',
      onChange: event => setValue(event.target.value)
    }),
    editing && h('button', { type: 'button', onClick: onCancel }, 'Отмена'),
    h('button', { className: 'primary', disabled: !value.trim() },
      editing ? 'Сохранить' : '+ Добавить')
  );
}

function Todo({ task, update, remove }) {
  const [editing, setEditing] = useState(false);
  const editButton = useRef(null);
  const wasEditing = useRef(false);

  useEffect(() => {
    if (wasEditing.current && !editing) editButton.current.focus();
    wasEditing.current = editing;
  }, [editing]);

  if (editing) return h('li', null, h(TaskForm, {
    initial: task.title,
    onCancel: () => setEditing(false),
    onSave(title) {
      update({ ...task, title });
      setEditing(false);
    }
  }));

  return h('li', null,
    h('label', null,
      h('input', { type: 'checkbox', checked: task.done,
        onChange: () => update({ ...task, done: !task.done }) }),
      h('span', null, task.title)),
    h('button', { ref: editButton, onClick: () => setEditing(true),
      'aria-label': 'Изменить ' + task.title }, 'Изменить'),
    h('button', { className: 'delete', onClick: remove,
      'aria-label': 'Удалить ' + task.title }, 'Удалить')
  );
}

function App() {
  const [tasks, setTasks] = useState([
    { id: 1, title: 'Прочитать руководство MDN', done: true },
    { id: 2, title: 'Собрать приложение на React', done: false },
    { id: 3, title: 'Проверить управление с клавиатуры', done: false }
  ]);
  const nextId = useRef(4);
  const [filter, setFilter] = useState('Все');
  const heading = useRef(null);
  const visible = tasks.filter(filters[filter]);
  const remaining = tasks.filter(filters['Активные']).length;

  function add(title) {
    setTasks([...tasks, { id: nextId.current++, title, done: false }]);
    if (filter === 'Выполненные') setFilter('Все');
  }

  function update(changed) {
    if (!filters[filter](changed)) heading.current.focus();
    setTasks(tasks.map(task => task.id === changed.id ? changed : task));
  }

  return h(React.Fragment, null,
    h('h1', null, 'Список дел'),
    h(TaskForm, { onSave: add }),
    h('div', { className: 'filters', role: 'group', 'aria-label': 'Фильтр задач' },
      Object.keys(filters).map(name => h('button', {
        key: name, 'aria-pressed': name === filter, onClick: () => setFilter(name)
      }, name))),
    h('h2', { ref: heading, tabIndex: -1, 'aria-live': 'polite' },
      'Показано ' + visible.length + ' из ' + tasks.length + ' · Осталось ' + remaining),
    visible.length ? h('ul', { role: 'list' }, visible.map(task =>
      h(Todo, { key: task.id, task, update, remove() {
        setTasks(tasks.filter(item => item.id !== task.id));
        heading.current.focus();
      } })
    )) : h('p', null, tasks.length ? 'В этой категории пока нет задач' : 'Добавьте первую задачу')
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(h(App));
