const { useState, useRef, useEffect } = React;

const initialTasks = [
  { id: 1, name: "Прочитать главу о React", completed: true },
  { id: 2, name: "Закончить лабораторную", completed: false },
  { id: 3, name: "Подготовиться к защите", completed: false },
];

const filters = {
  Все: () => true,
  Активные: task => !task.completed,
  Выполненные: task => task.completed,
};

function Form({ onAdd }) {
  const [name, setName] = useState("");

  function submit(event) {
    event.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim());
    setName("");
    event.currentTarget.elements.task.focus();
  }

  return (
    <form onSubmit={submit}>
      <input name="task" aria-label="Новая задача" placeholder="Что нужно сделать?"
        value={name} onChange={event => setName(event.target.value)} />
      <button className="primary" disabled={!name.trim()}>Добавить</button>
    </form>
  );
}

function FilterButton({ name, selected, onSelect }) {
  return (
    <button aria-pressed={selected} onClick={() => onSelect(name)}>{name}</button>
  );
}

function Todo({ task, onChange, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.name);
  const input = useRef(null);
  const editButton = useRef(null);
  const wasEditing = useRef(false);

  useEffect(() => {
    if (editing) input.current.focus();
    else if (wasEditing.current) editButton.current.focus();
    wasEditing.current = editing;
  }, [editing]);

  function save(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    onChange({ ...task, name: draft.trim() });
    setEditing(false);
  }

  if (editing) {
    return (
      <li>
        <form onSubmit={save} onKeyDown={event => {
          if (event.key === "Escape") setEditing(false);
        }}>
          <input ref={input} aria-label={"Новое название задачи «" + task.name + "»"}
            value={draft} onChange={event => setDraft(event.target.value)} />
          <button type="button" onClick={() => setEditing(false)}>Отмена</button>
          <button className="primary" disabled={!draft.trim()}>Сохранить</button>
        </form>
      </li>
    );
  }

  return (
    <li>
      <label>
        <input type="checkbox" checked={task.completed}
          onChange={() => onChange({ ...task, completed: !task.completed })} />
        <span>{task.name}</span>
      </label>
      <button ref={editButton} aria-label={"Изменить «" + task.name + "»"}
        onClick={() => { setDraft(task.name); setEditing(true); }}>Изменить</button>
      <button className="delete" aria-label={"Удалить «" + task.name + "»"}
        onClick={() => onDelete(task.id)}>Удалить</button>
    </li>
  );
}

function App() {
  const [tasks, setTasks] = useState(initialTasks);
  const [filter, setFilter] = useState("Все");
  const nextId = useRef(4);
  const heading = useRef(null);
  const restoreFocus = useRef(false);
  const visible = tasks.filter(filters[filter]);
  const done = tasks.filter(filters.Выполненные).length;

  useEffect(() => {
    if (restoreFocus.current) {
      heading.current.focus();
      restoreFocus.current = false;
    }
  }, [tasks]);

  function addTask(name) {
    setTasks([...tasks, { id: nextId.current++, name, completed: false }]);
    if (filter === "Выполненные") setFilter("Все");
  }

  function updateTask(updated) {
    restoreFocus.current = !filters[filter](updated);
    setTasks(tasks.map(task => task.id === updated.id ? updated : task));
  }

  function deleteTask(id) {
    restoreFocus.current = true;
    setTasks(tasks.filter(task => task.id !== id));
  }

  return (
    <main>
      <header>
        <h1>Список дел</h1>
        <span>Готово {done} из {tasks.length}</span>
      </header>
      <progress aria-label="Выполнено задач" value={done} max={tasks.length || 1} />
      <Form onAdd={addTask} />
      <div className="filters" role="group" aria-label="Фильтр задач">
        {Object.keys(filters).map(name =>
          <FilterButton key={name} name={name} selected={filter === name} onSelect={setFilter} />
        )}
      </div>
      <h2 id="count" ref={heading} tabIndex={-1} aria-live="polite">
        Задач в списке: {visible.length}
      </h2>
      <ul role="list" aria-labelledby="count">
        {visible.map(task =>
          <Todo key={task.id} task={task} onChange={updateTask} onDelete={deleteTask} />
        )}
      </ul>
      {!visible.length && <p>{tasks.length ? "Здесь пока нет задач" : "Добавьте первую задачу"}</p>}
    </main>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
