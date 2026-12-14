// Собрано из App.jsx с помощью Babel
const {
  useState,
  useRef,
  useEffect
} = React;
const initialTasks = [{
  id: 1,
  name: "Прочитать главу о React",
  completed: true
}, {
  id: 2,
  name: "Закончить лабораторную",
  completed: false
}, {
  id: 3,
  name: "Подготовиться к защите",
  completed: false
}];
const filters = {
  Все: () => true,
  Активные: task => !task.completed,
  Выполненные: task => task.completed
};
function Form({
  onAdd
}) {
  const [name, setName] = useState("");
  function submit(event) {
    event.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim());
    setName("");
    event.currentTarget.elements.task.focus();
  }
  return /*#__PURE__*/React.createElement("form", {
    onSubmit: submit
  }, /*#__PURE__*/React.createElement("input", {
    name: "task",
    "aria-label": "\u041D\u043E\u0432\u0430\u044F \u0437\u0430\u0434\u0430\u0447\u0430",
    placeholder: "\u0427\u0442\u043E \u043D\u0443\u0436\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u0442\u044C?",
    value: name,
    onChange: event => setName(event.target.value)
  }), /*#__PURE__*/React.createElement("button", {
    className: "primary",
    disabled: !name.trim()
  }, "\u0414\u043E\u0431\u0430\u0432\u0438\u0442\u044C"));
}
function FilterButton({
  name,
  selected,
  onSelect
}) {
  return /*#__PURE__*/React.createElement("button", {
    "aria-pressed": selected,
    onClick: () => onSelect(name)
  }, name);
}
function Todo({
  task,
  onChange,
  onDelete
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.name);
  const input = useRef(null);
  const editButton = useRef(null);
  const wasEditing = useRef(false);
  useEffect(() => {
    if (editing) input.current.focus();else if (wasEditing.current) editButton.current.focus();
    wasEditing.current = editing;
  }, [editing]);
  function save(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    onChange({
      ...task,
      name: draft.trim()
    });
    setEditing(false);
  }
  if (editing) {
    return /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("form", {
      onSubmit: save,
      onKeyDown: event => {
        if (event.key === "Escape") setEditing(false);
      }
    }, /*#__PURE__*/React.createElement("input", {
      ref: input,
      "aria-label": "Новое название задачи «" + task.name + "»",
      value: draft,
      onChange: event => setDraft(event.target.value)
    }), /*#__PURE__*/React.createElement("button", {
      type: "button",
      onClick: () => setEditing(false)
    }, "\u041E\u0442\u043C\u0435\u043D\u0430"), /*#__PURE__*/React.createElement("button", {
      className: "primary",
      disabled: !draft.trim()
    }, "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C")));
  }
  return /*#__PURE__*/React.createElement("li", null, /*#__PURE__*/React.createElement("label", null, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: task.completed,
    onChange: () => onChange({
      ...task,
      completed: !task.completed
    })
  }), /*#__PURE__*/React.createElement("span", null, task.name)), /*#__PURE__*/React.createElement("button", {
    ref: editButton,
    "aria-label": "Изменить «" + task.name + "»",
    onClick: () => {
      setDraft(task.name);
      setEditing(true);
    }
  }, "\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C"), /*#__PURE__*/React.createElement("button", {
    className: "delete",
    "aria-label": "Удалить «" + task.name + "»",
    onClick: () => onDelete(task.id)
  }, "\u0423\u0434\u0430\u043B\u0438\u0442\u044C"));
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
    setTasks([...tasks, {
      id: nextId.current++,
      name,
      completed: false
    }]);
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
  return /*#__PURE__*/React.createElement("main", null, /*#__PURE__*/React.createElement("header", null, /*#__PURE__*/React.createElement("h1", null, "\u0421\u043F\u0438\u0441\u043E\u043A \u0434\u0435\u043B"), /*#__PURE__*/React.createElement("span", null, "\u0413\u043E\u0442\u043E\u0432\u043E ", done, " \u0438\u0437 ", tasks.length)), /*#__PURE__*/React.createElement("progress", {
    "aria-label": "\u0412\u044B\u043F\u043E\u043B\u043D\u0435\u043D\u043E \u0437\u0430\u0434\u0430\u0447",
    value: done,
    max: tasks.length || 1
  }), /*#__PURE__*/React.createElement(Form, {
    onAdd: addTask
  }), /*#__PURE__*/React.createElement("div", {
    className: "filters",
    role: "group",
    "aria-label": "\u0424\u0438\u043B\u044C\u0442\u0440 \u0437\u0430\u0434\u0430\u0447"
  }, Object.keys(filters).map(name => /*#__PURE__*/React.createElement(FilterButton, {
    key: name,
    name: name,
    selected: filter === name,
    onSelect: setFilter
  }))), /*#__PURE__*/React.createElement("h2", {
    id: "count",
    ref: heading,
    tabIndex: -1,
    "aria-live": "polite"
  }, "\u0417\u0430\u0434\u0430\u0447 \u0432 \u0441\u043F\u0438\u0441\u043A\u0435: ", visible.length), /*#__PURE__*/React.createElement("ul", {
    role: "list",
    "aria-labelledby": "count"
  }, visible.map(task => /*#__PURE__*/React.createElement(Todo, {
    key: task.id,
    task: task,
    onChange: updateTask,
    onDelete: deleteTask
  }))), !visible.length && /*#__PURE__*/React.createElement("p", null, tasks.length ? "Здесь пока нет задач" : "Добавьте первую задачу"));
}
ReactDOM.createRoot(document.getElementById("root")).render(/*#__PURE__*/React.createElement(App, null));
