const html = htm.bind(React.createElement);
const key = "work10";
const demo = {
  jobs: [],
  session: null,
  users: [
    {
      id: 0,
      name: "Администратор",
      city: "",
      email: "admin@work.ru",
      password: "admin10",
      admin: true,
      applications: [],
    },
  ],
};

function Modal({ title, close, submit, children, button }) {
  const ref = React.useRef();
  const [error, setError] = React.useState("");
  React.useEffect(() => {
    ref.current.showModal();
  }, []);
  function save(e) {
    e.preventDefault();
    try {
      if (e.currentTarget.querySelector("input[type=file]:disabled"))
        throw Error("Дождитесь загрузки фото");
      submit(Object.fromEntries(new FormData(e.currentTarget)));
      close();
    } catch (err) {
      setError(err.message);
    }
  }
  return html`<dialog ref=${ref} onCancel=${close}>
    <button className="close" aria-label="Закрыть" onClick=${close}>×</button>
    <h2>${title}</h2>
    <form onSubmit=${save}>
      ${children} ${error && html`<strong role="alert">${error}</strong>`}
      <button className="primary">${button}</button>
    </form>
  </dialog>`;
}

function Avatar({ photo, name }) {
  return photo
    ? html`<img className="avatar" src=${photo} alt="Фото профиля" />`
    : html`<span className="avatar">${name?.[0]?.toUpperCase() || "+"}</span>`;
}

function PhotoField({ person }) {
  const [photo, setPhoto] = React.useState(person?.photo || "");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  async function load(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    setBusy(true);
    setError("");
    try {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 10 * 1024 * 1024
      ) {
        throw Error("Выберите JPG, PNG или WebP до 10 МБ");
      }
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 320;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 320, 320);
      const size = Math.min(bitmap.width, bitmap.height);
      ctx.drawImage(
        bitmap,
        (bitmap.width - size) / 2,
        (bitmap.height - size) / 2,
        size,
        size,
        0,
        0,
        320,
        320,
      );
      bitmap.close();
      setPhoto(canvas.toDataURL("image/jpeg", 0.82));
    } catch (err) {
      setError(
        err.name === "Error" ? err.message : "Не удалось прочитать изображение",
      );
    } finally {
      setBusy(false);
    }
  }
  return html`<div className="photo">
    <${Avatar} photo=${photo} name=${person?.name} />
    <label
      >Фото профиля<input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled=${busy}
        onChange=${load}
    /></label>
    <input type="hidden" name="photo" value=${photo} />
    ${busy && html`<small>Загрузка фото…</small>`}
    ${error && html`<strong role="alert">${error}</strong>`}
    ${photo &&
    html`<button type="button" disabled=${busy} onClick=${() => setPhoto("")}>
      Удалить фото
    </button>`}
  </div>`;
}

function Resume({ user, edit }) {
  const skills =
    user.skills
      ?.split(",")
      .map((s) => s.trim())
      .filter(Boolean) || [];
  return html`<article className="resume">
    <div className="identity">
      <${Avatar} photo=${user.photo} name=${user.name} />
      <div>
        <h1>${user.name}</h1>
        <strong>${user.position || "Должность не указана"}</strong>
        <p>
          ${[user.city, user.email, user.phone].filter(Boolean).join(" · ")}
        </p>
      </div>
      <button onClick=${edit}>Редактировать профиль</button>
    </div>
    <div className="columns">
      <div>
        <h3>О себе</h3>
        <p>${user.about || "Расскажите о своих целях и интересах."}</p>
        <h3>Опыт работы</h3>
        <p>${user.experience || "Здесь можно описать проекты и стажировки."}</p>
      </div>
      <div>
        <h3>Что я умею</h3>
        ${skills.length
          ? skills.map(
              (skill, i) =>
                html`<span className="chip" key=${i}>${skill}</span>`,
            )
          : html`<p>Добавьте навыки в профиле.</p>`}
        <h3>Доступность</h3>
        <p>${user.availability || "График не указан"}</p>
      </div>
    </div>
  </article>`;
}

function Vacancy({ related, fromCatalog, job, action, company, user, rate }) {
  const { tasks, requirements } = vacancyDetails(job);
  return html`<div className="vacancy">
    <a className="back" href=${fromCatalog ? "#catalog" : "#jobs"}
      >${fromCatalog ? "← К результатам поиска" : "← На главную"}</a
    >
    <div className="columns">
      <article>
        <h1>${job.title}</h1>
        <strong>от ${job.salary.toLocaleString("ru-RU")} ₽ в месяц</strong>
        <p>${job.city} · ${job.format}${job.partTime && " · Подработка"}</p>
        ${action}
        <h3>Чем предстоит заниматься</h3>
        <ul>
          ${tasks.map((task, i) => html`<li key=${i}>${task}</li>`)}
        </ul>
        ${job.example &&
        html`<div className="taskExample">
          <b>Пример задачи</b>
          <p>${job.example}</p>
        </div>`}
        ${requirements.length > 0 &&
        html`<h3>Требования</h3>
          <ul>
            ${requirements.map((item, i) => html`<li key=${i}>${item}</li>`)}
          </ul>`}
      </article>
      <article>
        <small>Работодатель</small>
        <h2>${job.company}</h2>
        <strong className="rating"
          >${company.score
            ? "★ " + company.score + " из 5"
            : "Пока нет оценок"}</strong
        >
        <small
          >Всего оценок —
          ${company.count}${company.demo && ", включая 10 учебных"}</small
        >
        <h3>О компании</h3>
        <p>${company.about || "Компания пока не добавила описание."}</p>
        ${user &&
        !user.admin &&
        html`<h3>Ваша оценка</h3>
          <div className="stars">
            ${[1, 2, 3, 4, 5].map(
              (n) =>
                html`<button
                  key=${n}
                  aria-label=${n + " из 5"}
                  aria-pressed=${company.own === n}
                  className=${n <= company.own ? "gold" : ""}
                  onClick=${() => rate(company.name, n)}
                >
                  ★
                </button>`,
            )}
          </div>
          <small
            >${company.own
              ? "Вы поставили " + company.own + " из 5. Оценку можно изменить."
              : "Нажмите на звезду, чтобы оценить компанию."}</small
          >`}
        ${company.own &&
        html`<form
          className="feedback"
          key=${company.name}
          onSubmit=${(e) => {
            e.preventDefault();
            rate(
              company.name,
              company.own,
              e.currentTarget.elements.review.value,
            );
          }}
        >
          <label
            >Ваш отзыв<textarea
              name="review"
              maxlength="600"
              defaultValue=${company.reviews.find((v) => v.userId === user.id)
                ?.text || ""}
            />
          </label>
          <button>Сохранить отзыв</button>
        </form>`}
        ${company.reviews.length > 0 &&
        html`<h3>Отзывы</h3>
          ${company.reviews.map(
            (v) =>
              html`<p key=${v.userId}>
                <b
                  >★ ${v.score} ·
                  ${v.userId === user?.id ? "Вы" : "Соискатель"}</b
                ><br />${v.text}
              </p>`,
          )}`}
      </article>
    </div>
    ${related.length > 0 &&
    html`<div className="related">
      <h2>Другие вакансии в ${job.company} <small>${related.length}</small></h2>
      <div className="grid">
        ${related.map(
          (item) =>
            html` <a
              key=${item.id}
              href=${"#job/" + item.id + (fromCatalog ? "?from=catalog" : "")}
            >
              <b>${item.title}</b>
              <strong
                >от ${item.salary.toLocaleString("ru-RU")} ₽ в месяц</strong
              >
              <small>${item.city} · ${item.format}</small>
            </a>`,
        )}
      </div>
    </div>`}
  </div>`;
}

function quantity(n, forms) {
  const plural = new Intl.PluralRules("ru").select(n);
  return n + " " + forms[plural === "one" ? 0 : plural === "few" ? 1 : 2];
}
const openings = (n) => quantity(n, ["вакансия", "вакансии", "вакансий"]);
function Discover({ groups, top, choose }) {
  return html` <h2><span className="bolt">ϟ</span> Популярное</h2>
    <div className="popular">
      ${groups.map((group) => {
        const min = Math.min(...group.items.map((j) => j.salary));
        return html`<button key=${group.label} onClick=${() => choose(group)}>
          <b>${group.label}</b><span>от ${min.toLocaleString("ru-RU")} ₽</span>
          <small>${openings(group.items.length)}</small>
        </button>`;
      })}
    </div>
    <h2>Топ компаний по отзывам</h2>
    <p>По средней оценке из 5. У демо-компаний учтено по 10 учебных оценок.</p>
    <div className="leaders">
      ${top.slice(0, 5).map(
        (group, i) =>
          html` <button key=${group.name} onClick=${() => choose(group)}>
            <span className="place">${i + 1}</span><b>${group.label}</b>
            <span className="rating">★ ${group.score}</span>
            <small
              >${quantity(group.count, ["оценка", "оценки", "оценок"])}</small
            >
            <span className="openings">${openings(group.items.length)} →</span>
          </button>`,
      )}
    </div>`;
}

function CatalogFilters({ jobs, params, change, group, employers }) {
  function field(name, label, all, values) {
    return html`<label
      >${label}
      <select
        value=${params[name] || ""}
        onChange=${(e) => change({ ...params, [name]: e.target.value })}
      >
        <option value="">${all}</option>
        ${values.map((v) => html`<option key=${v} value=${v}>${v}</option>`)}
      </select>
    </label>`;
  }
  const values = (key) =>
    [...new Set(jobs.map((j) => j[key]).filter(Boolean))].sort((a, b) =>
      a.localeCompare(b, "ru"),
    );
  return html` <a className="back" href="#jobs">← На главную</a>
    <h1 className="catalogTitle">Все вакансии</h1>
    <div className="params" role="search" aria-label="Поиск вакансий">
      <input
        type="search"
        aria-label="Поиск"
        placeholder="Должность, компания или технология"
        value=${params.query || ""}
        onChange=${(e) => change({ ...params, query: e.target.value })}
      />
      ${field("city", "Город", "Все города", values("city"))}
      ${field("category", "Направление", "Все направления", values("category"))}
      ${field("format", "Формат работы", "Все форматы", values("format"))}
      <label
        >Зарплата от, ₽ в месяц
        <input
          type="number"
          min="0"
          step="10000"
          placeholder="Например, 100000"
          value=${params.salary || ""}
          onChange=${(e) =>
            change({
              ...params,
              salary: e.target.valueAsNumber < 0 ? "" : e.target.value,
            })}
        />
      </label>
      <label
        >Компания
        <select
          value=${params.company || ""}
          onChange=${(e) => change({ ...params, company: e.target.value })}
        >
          <option value="">Все компании (${employers.size})</option>
          ${[...employers.values()]
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
            .map(
              (c) =>
                html` <option key=${c.name} value=${c.name}>
                  ${c.name} · ${c.count}
                </option>`,
            )}
        </select>
      </label>
      <label
        >Сортировка
        <select
          value=${params.sort || ""}
          onChange=${(e) => change({ ...params, sort: e.target.value })}
        >
          <option value="">По умолчанию</option>
          <option value="high">Сначала высокая зарплата</option>
          <option value="low">Сначала низкая зарплата</option>
          <option value="title">По названию</option>
        </select>
      </label>
      <label className="intern"
        ><input
          type="checkbox"
          checked=${!!params.intern}
          onChange=${(e) => change({ ...params, intern: e.target.checked })}
        />Только стажировки</label
      >
      ${group &&
      html`<button onClick=${() => change({ ...params, selection: "" })}>
        ${group.label} ×
      </button>`}
      <button className="clear" onClick=${() => change({})}>
        Сбросить фильтры
      </button>
    </div>`;
}

function Book() {
  return html`<svg
    width="22"
    height="22"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20" />
    <path d="M5 9Q7 8.5 9 9.5M15 9.5Q17 8.5 19 9" />
  </svg>`;
}

const helpTopics = [
  [
    "Поиск вакансий",
    "Как найти работу по навыкам?",
    "Нажмите на стрелку на главной странице. Введите технологию, например React, выберите город и формат работы. Чтобы увидеть все вакансии, нажмите «Сбросить фильтры».",
  ],
  [
    "Отклики",
    "Как откликнуться на вакансию?",
    "Войдите как соискатель, откройте вакансию и нажмите «Откликнуться». Она появится в разделе «Мои отклики».",
  ],
  [
    "Отклики",
    "Как отозвать отклик?",
    "В разделе «Мои отклики» нажмите «Отозвать отклик» и подтвердите действие. На открытую вакансию можно откликнуться снова.",
  ],
  [
    "Профиль",
    "Как добавить фото и навыки?",
    "Откройте «Профиль» и нажмите «Редактировать профиль». Выберите фото до 10 МБ в формате JPG, PNG или WebP. В разделе «Данные резюме» перечислите навыки через запятую и сохраните изменения.",
  ],
  [
    "Отзывы",
    "Как оставить отзыв о компании?",
    "Откройте вакансию и выберите оценку в блоке работодателя. Напишите отзыв и нажмите «Сохранить отзыв». Позже вы сможете изменить текст и оценку.",
  ],
  [
    "Аккаунт",
    "Почему я не вижу свои данные на другом устройстве?",
    "Учебная версия хранит аккаунт, отклики и обращения в браузере. Откройте сайт в том же браузере и профиле, где вы зарегистрировались. Очистка данных сайта удалит записи.",
  ],
];

function Support({ db, user, update, login }) {
  const [query, setQuery] = React.useState("");
  const [notice, setNotice] = React.useState("");
  const tickets = db.tickets || [];
  const inbox = supportInbox(tickets, user);
  const topics = [...new Set(helpTopics.map((t) => t[0])), "Другое"];
  const results = helpTopics.filter((t) =>
    t.join(" ").toLowerCase().includes(query.trim().toLowerCase()),
  );
  function submit(e, id) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    try {
      const next = saveTicket(
        tickets,
        user,
        data.get("topic"),
        data.get("message"),
        id,
      );
      update({ tickets: next });
      form.reset();
      setNotice(
        id
          ? `Ответ на обращение №${id} сохранён.`
          : `Обращение №${next[0].id} создано. Ответ появится в «Моих обращениях».`,
      );
    } catch (error) {
      setNotice(
        error.name === "QuotaExceededError"
          ? "В браузере нет места для сохранения обращения."
          : error.message,
      );
    }
  }
  return html`<div className="support">
    <a className="back" href="#jobs">← На главную</a>
    <div className="helpIntro">
      <h1>Помощь и поддержка</h1>
      <input
        type="search"
        aria-label="Поиск по справке"
        placeholder="Например, как отозвать отклик"
        value=${query}
        onChange=${(e) => setQuery(e.target.value)}
      />
      <${Book} />
    </div>
    <div className="columns">
      <article>
        <h2>Частые вопросы</h2>
        ${results.map(
          ([, question, answer]) =>
            html`<details key=${question}>
              <summary>${question}</summary>
              <p>${answer}</p>
            </details>`,
        )}
        ${!results.length &&
        html`<p>
          Совпадений нет. Попробуйте другой запрос или напишите в поддержку.
        </p>`}
      </article>
      <article>
        <h2>
          ${user?.admin ? "Поддержка пользователей" : "Написать в поддержку"}
        </h2>
        <p>
          В учебной версии обращения и ответы доступны только в этом браузере.
          Не указывайте пароли.
        </p>
        ${!user
          ? html`<button className="primary" onClick=${login}>
              Войти и написать
            </button>`
          : user.admin
            ? html`<b
                >Ожидают ответа · ${inbox.filter((t) => !t.reply).length}</b
              >`
            : html`<form onSubmit=${(e) => submit(e)}>
                <label
                  >Тема<select name="topic">
                    ${topics.map((t) => html`<option key=${t}>${t}</option>`)}
                  </select></label
                >
                <label
                  >Сообщение<textarea
                    required
                    name="message"
                    rows="5"
                    maxlength="2000"
                    placeholder="Что вы хотели сделать и что произошло?"
                  />
                </label>
                <button className="primary">Создать обращение</button>
              </form>`}
        <div role="status">${notice}</div>
      </article>
    </div>
    ${user &&
    html`<h2>${user.admin ? "Обращения пользователей" : "Мои обращения"}</h2>
      ${!inbox.length && html`<p>Пока нет обращений.</p>`}
      ${inbox.map(
        (t) =>
          html`<article className="ticket" key=${t.id}>
            <small
              >№${t.id} · ${new Date(t.created).toLocaleString("ru-RU")} ·
              ${t.reply ? "Есть ответ" : "Ожидает ответа"}</small
            >
            <h3>
              ${t.topic}${user.admin &&
              " · " + db.users.find((u) => u.id === t.author)?.name}
            </h3>
            <p>${t.text}</p>
            ${t.reply
              ? html`<div className="taskExample">
                  <b>Ответ поддержки</b>
                  <p>${t.reply}</p>
                </div>`
              : user.admin &&
                html`<form onSubmit=${(e) => submit(e, t.id)}>
                  <label
                    >Ответ<textarea
                      name="message"
                      rows="3"
                      maxlength="2000"
                      required
                    />
                  </label>
                  <button>Ответить</button>
                </form>`}
          </article>`,
      )}`}
  </div>`;
}

function Chats({db,user,page,update}) {
  const [error,setError] = React.useState("");
  const log = React.useRef(null);
  const inbox = chatInbox(db,user);
  const [,jobKey,personKey] = page.split("/");
  const job = db.jobs.find(j=>String(j.id)===jobKey);
  const applicant = user.admin ? Number(personKey) : user.id;
  const thread = inbox.find(t=>t.jobId===job?.id && t.applicant===applicant);
  const person = id=>db.users.find(u=>u.id===id)?.name || "Соискатель";
  const date = time=>new Date(time).toLocaleString("ru-RU",{
    day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"
  });
  React.useEffect(()=>{
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  },[thread]);
  function send(e) {
    e.preventDefault();
    const input = e.currentTarget.elements.message;
    try {
      update({chats:sendChat(db,user,job.id,applicant,input.value)});
      input.value = "";
      input.focus();
      setError("");
    } catch (err) {
      setError(err.name==="QuotaExceededError" ? "В браузере нет места для сообщения." : err.message);
    }
  }
  if (!job || (user.admin && !thread)) return html`
    <div className="chatPage">
      <h1>Чаты</h1>
      ${!inbox.length && html`<p>${user.admin?"Пока нет сообщений от соискателей.":"Нажмите «Чат» рядом с кнопкой отклика, чтобы задать вопрос работодателю."}</p>`}
      ${inbox.map(t=>{
        const vacancy = db.jobs.find(j=>j.id===t.jobId);
        if (!vacancy) return null;
        const last = t.messages.at(-1);
        const link = "#chat/"+vacancy.id+(user.admin?"/"+t.applicant:"");
        return html`<a className="thread" key=${link} href=${link}>
          <small>${date(last.time)}</small>
          <b>${user.admin ? person(t.applicant)+" · " : ""}${vacancy.company}</b>
          <div>${vacancy.title}</div>
          <p>${last.employer===!!user.admin?"Вы: ":""}${last.text}</p>
        </a>`;
      })}
      <a className="back" href="#catalog">Все вакансии →</a>
    </div>`;
  return html`<div className="chatPage">
    <a className="back" href="#chat">← Все чаты</a>
    <article>
      <h2>${user.admin ? person(applicant)+" · " : ""}${job.company}</h2>
      <a href=${"#job/"+job.id}>${job.title} ↗</a>
      <small>${user.admin?"Вы отвечаете от имени компании.":"За компанию отвечает администратор."} Переписка хранится только в этом браузере.</small>
      <div className="chatLog" role="log" aria-label="Переписка" ref=${log}>
        ${!thread && html`<p>Задайте вопрос о вакансии. Например, как проходит собеседование? Написать можно и до отклика.</p>`}
        ${thread?.messages.map((m,i)=>html`<div key=${i} className=${m.employer===!!user.admin?"bubble own":"bubble"}>
          <small>${m.employer?job.company:person(applicant)} · ${date(m.time)}</small>
          <div>${m.text}</div>
        </div>`)}
      </div>
      <form onSubmit=${send}>
        <textarea name="message" rows="3" maxLength="1500" required aria-label="Сообщение" placeholder="Напишите сообщение…"/>
        ${error && html`<strong role="alert">${error}</strong>`}
        <button className="primary">Отправить</button>
      </form>
    </article>
  </div>`;
}

function App() {
  const [db, setDb] = React.useState(() =>
    expandCatalog(JSON.parse(localStorage.getItem(key)) || demo),
  );
  const [modal, open] = React.useState("");
  const pendingRoute = React.useRef(null);
  const [editing, edit] = React.useState(null);
  const [page, setPage] = React.useState(() => location.hash.slice(1));
  function go(route) {
    location.hash = route;
  }
  React.useEffect(() => {
    function navigate() {
      pendingRoute.current = null;
      setPage(location.hash.slice(1));
      open("");
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  const [query, search] = React.useState("");
  const [format, filter] = React.useState("");
  const user = db.users.find((u) => u.id === db.session);
  const browsing = page === "catalog";
  const [params, change] = React.useState({});
  const fromCatalog = page.endsWith("?from=catalog");
  const route = page.split("?")[0];
  const detail = route.startsWith("job/");
  const archive = (db.archive || []).filter((j) =>
    user?.applications.includes(j.id),
  );
  const selected = [...db.jobs, ...archive].find(
    (j) => route === "job/" + j.id,
  );
  React.useEffect(() => {
    document.title =
      (page === "support"
        ? "Помощь и поддержка · "
        : selected
          ? selected.title + " · "
          : browsing
            ? "Все вакансии · "
            : "") + "БПАН — Бюро поиска адекватных нанимателей";
  }, [selected, browsing, page]);
  const account = user && page === "account";
  const mine = user && !user.admin && page === "mine";
  const limit = 6;
  const [selection, setSelection] = React.useState("");
  const groups = popularJobs(db.jobs);
  const top = rankings(db);
  const employers = new Map();
  for (const job of db.jobs) {
    const name = job.company.toLowerCase();
    if (!employers.has(name))
      employers.set(name, { name: job.company, count: 0 });
    employers.get(name).count++;
  }
  function showEmployer(company) {
    change({ company });
    if (browsing) window.scrollTo(0, 0);
    else go("catalog");
  }
  const home = !account && !mine && !browsing;
  const [hint, setHint] = React.useState("waiting");
  React.useEffect(() => {
    if (hint !== "waiting") return;
    const timer = window.setTimeout(() => setHint("visible"), 4500);
    return () => window.clearTimeout(timer);
  }, [hint]);

  function showCatalog() {
    setHint("dismissed");
    change({ query, format, selection });
    go("catalog");
  }
  const active =
    (home || browsing) &&
    [...groups, ...top].find(
      (g) =>
        (g.name ? "company:" + g.name : g.label) ===
        (browsing ? params.selection : selection),
    );
  function choose(group) {
    setSelection(
      group ? (group.name ? "company:" + group.name : group.label) : "",
    );
    search("");
    filter("");
    window.scrollTo(0, 0);
  }
  const source = mine
    ? [...db.jobs, ...archive]
    : active
      ? active.items
      : db.jobs;
  const jobs = browsing
    ? catalogResults(source, params)
    : source.filter((j) =>
        account
          ? !user.applications.includes(j.id)
          : mine
            ? user.applications.includes(j.id)
            : matches(j, query, format),
      );
  function update(patch) {
    const next = { ...db, ...patch };
    localStorage.setItem(key, JSON.stringify(next));
    setDb(next);
  }
  function profile(u) {
    edit(u);
    open("profile");
  }
  function login(data) {
    const found = db.users.find(
      (u) =>
        u.email === data.email.trim().toLowerCase() &&
        u.password === data.password,
    );
    if (!found) throw Error("Неверная почта или пароль");
    update({ session: found.id });
  }
  function save(data) {
    const users = saveUser(db.users, user, editing?.id ?? null, data);
    update({ users, session: editing ? db.session : users.at(-1).id });
  }
  function add(data) {
    if (!user?.admin) throw Error("Нет доступа");
    for (const field in data) {
      data[field] = data[field].trim();
      if (!data[field]) throw Error("Заполните все поля");
    }
    update({
      jobs: [
        {
          ...data,
          id: Math.max(300000, ...db.jobs.map((j) => j.id)) + 1,
          salary: Number(data.salary),
        },
        ...db.jobs,
      ],
    });
    go("jobs");
    choose(null);
  }
  function close() {
    pendingRoute.current = null;
    open("");
  }
  function authenticate(data) {
    if (signingIn) login(data);
    else save(data);
    if (pendingRoute.current != null) go(pendingRoute.current);
  }
  function action(job) {
    const button = applicationButton(job);
    if (!button || job.archived) return button;
    function startChat() {
      const target = "chat/" + job.id;
      if (user) go(target);
      else {
        pendingRoute.current = target;
        open("login");
      }
    }
    return html`<div className="jobActions">
      ${button}
      <button className="chatButton" onClick=${startChat} title="Написать работодателю">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 3h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H9l-6 3v-6a3 3 0 0 1-1-2V6a3 3 0 0 1 3-3Z"/>
          <path d="M7 9h10M7 13h7"/>
        </svg>Чат
      </button>
    </div>`;
  }
  function applicationButton(job) {
    if (mine) {
      function cancel() {
        const question = job.archived
          ? `Убрать «${job.title}» из откликов? Вакансия в архиве, восстановить отклик не получится.`
          : `Отозвать отклик на вакансию «${job.title}» в ${job.company}?`;
        if (window.confirm(question))
          update({ users: withdraw(db.users, user, job.id) });
      }
      return html`<button className="respond withdraw" onClick=${cancel}>
        ${job.archived ? "Убрать из откликов" : "Отозвать отклик"}
      </button>`;
    }
    if (job.archived) return html`<small>Вакансия в архиве</small>`;
    if (user?.admin) return null;
    const sent = user?.applications.includes(job.id);
    function respond() {
      if (!user) {
        pendingRoute.current = "job/" + job.id;
        open("login");
        return;
      }
      update({ users: apply(db.users, user, job.id) });
    }
    return html`<button className="respond" disabled=${sent} onClick=${respond}>
      ${sent ? "✓ Отклик отправлен" : "Откликнуться"}
    </button>`;
  }
  const options = formats.map((f) => html`<option key=${f}>${f}</option>`);
  const signingIn = modal === "login";
  return html`
    <header>
      <nav>
        <button
          className="brand"
          onClick=${() => {
            go("jobs");
            choose(null);
          }}
        >
          <span className="brandLogo"><img src="bpan.png" alt="БПАН" /></span>
          <span className="brandName">Бюро поиска адекватных нанимателей</span>
        </button>
        <a
          className="helpLink"
          href="#support"
          aria-current=${page === "support" ? "page" : undefined}
          ><${Book} />Помощь</a
        >
        ${user
          ? html`
              <button
                onClick=${() => {
                  change({});
                  go("catalog");
                }}
              >
                Вакансии
              </button>
              ${user.admin
                ? html`
                    <button onClick=${() => go("users")}>Пользователи</button>
                    <button className="primary" onClick=${() => open("add")}>
                      + Вакансия
                    </button>
                  `
                : html`<button onClick=${() => go("mine")}>
                    Мои отклики (${user.applications.length})
                  </button>`}
              <button onClick=${() => go("chat")}>Чаты</button>
              <button onClick=${() => go("account")}>Профиль</button>
              <button className="logout" onClick=${() => open("logout")}>
                Выйти
              </button>
            `
          : html` <button onClick=${() => open("login")}>Войти</button>
              <button className="primary" onClick=${() => profile(null)}>
                Регистрация
              </button>`}
      </nav>
    </header>
    <section>
      ${user && (page === "chat" || page.startsWith("chat/"))
        ? html`<${Chats} key=${page} db=${db} user=${user} page=${page} update=${update}/>`
        : page === "support"
        ? html`<${Support}
            key=${user?.id ?? "guest"}
            db=${db}
            user=${user}
            update=${update}
            login=${() => open("login")}
          />`
        : detail
          ? selected
            ? html`<${Vacancy}
                related=${relatedJobs(db.jobs, selected)}
                fromCatalog=${fromCatalog}
                job=${selected}
                user=${user}
                action=${action(selected)}
                company=${companyInfo(db, selected, user)}
                rate=${(name, n, text) =>
                  update({ votes: rateCompany(db, user, name, n, text) })}
              />`
            : html`<h2>Вакансия не найдена</h2>
                <a href="#jobs">Все вакансии</a>`
          : page === "users" && user?.admin
            ? html`
                <h1>Пользователи</h1>
                ${db.users.map(
                  (u) =>
                    html`<article key=${u.id} className="row">
                      <div>
                        <b>${u.name}</b> ·
                        ${u.admin ? "Администратор" : "Соискатель"}
                        <p>${u.email} ${u.city}</p>
                      </div>
                      <button onClick=${() => profile(u)}>Редактировать</button>
                    </article>`,
                )}
              `
            : html`
                ${account &&
                html`<${Resume} user=${user} edit=${() => profile(user)} />`}
                ${browsing &&
                html`<${CatalogFilters}
                  employers=${employers}
                  jobs=${db.jobs}
                  params=${params}
                  change=${change}
                  group=${active}
                />`}
                ${home &&
                html`<div className="hero">
                  <a
                    className="heroArrow"
                    href="#catalog"
                    title="Вакансии с фильтрами"
                    onClick=${showCatalog}
                  >
                    <img src="rise.svg" alt="Открыть вакансии с фильтрами" />
                  </a>
                  <h1>Найди работу <em>в IT</em></h1>
                  ${hint === "visible" && html`
                    <div className="arrowHint">
                      <svg className="hintPointer" viewBox="0 0 160 104" aria-hidden="true"
                        fill="none" stroke="currentColor" strokeWidth="4"
                        strokeLinecap="round" strokeLinejoin="round">
                        <path pathLength="1" d="M153 98 C111 99 84 80 91 59 C98 39 124 48 116 66 C107 85 61 74 55 42 C49 10 86 13 83 36 C80 60 26 63 9 8"/>
                        <path d="M5 26 Q6 16 9 8 Q19 12 26 18"/>
                      </svg>
                      <span role="status">Говорят, если нажать на стрелочку, можно найти работу по душе ;)</span>
                      <button type="button" aria-label="Закрыть подсказку"
                        onClick=${() => setHint("dismissed")}>×</button>
                    </div>
                  `}
                  <div className="search">
                    <svg
                      aria-hidden="true"
                      width="24"
                      height="24"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="10" cy="10" r="7" />
                      <path d="m15 15 6 6" />
                    </svg>
                    <input
                      type="search"
                      aria-label="Поиск"
                      placeholder="Должность, технология или город"
                      value=${query}
                      onChange=${(e) => {
                        search(e.target.value);
                      }}
                    />
                  </div>
                  <div
                    className="filters"
                    role="group"
                    aria-label="Формат работы"
                  >
                    ${["", ...formats].map(
                      (f) =>
                        html`<button
                          key=${f}
                          aria-pressed=${format === f}
                          onClick=${() => {
                            filter(f);
                          }}
                        >
                          ${f || "Все форматы"}
                        </button>`,
                    )}
                  </div>
                </div>`}
                ${home &&
                active &&
                html`<button
                  className="removeGroup"
                  onClick=${() => choose(null)}
                >
                  ${active.label} ×
                </button>`}
                <h2 aria-live="polite">
                  ${browsing
                    ? "Найдено"
                    : account && !user.admin
                      ? "Вакансии для отклика"
                      : mine
                        ? "Мои отклики"
                        : "Вакансии"} <small>${jobs.length}</small>
                </h2>
                ${!jobs.length &&
                html`<p>
                  ${account
                    ? "Вы откликнулись на все доступные вакансии."
                    : mine
                      ? "Вы ещё не откликались на вакансии."
                      : "Попробуйте изменить запрос или формат работы."}
                </p>`}
                <div className="grid">
                  ${jobs.slice(0, home ? limit : jobs.length).map((j) => {
                    const rating = companyInfo(db, j).score;
                    const employer = employers.get(j.company.toLowerCase());
                    return html`<article className="listing" key=${j.id}>
                      <div className="company">
                        <b
                          style=${{
                            background: [
                              "#e4dcff",
                              "#ccf5df",
                              "#ffe6c4",
                              "#d4eaff",
                            ][j.id % 4],
                          }}
                          >${j.company[0]}</b
                        >
                        <div className="employerName">
                          ${j.company}
                          ${employer &&
                          html`<button
                            className="employerJobs"
                            onClick=${() => showEmployer(employer.name)}
                            aria-label=${"Все вакансии " + employer.name}
                          >
                            ${openings(employer.count)} →
                          </button>`}
                        </div>
                        <small className="rating"
                          >${rating ? "★ " + rating : "Нет оценок"}</small
                        >
                      </div>
                      <h3>
                        <a
                          className="details"
                          href=${"#job/" +
                          j.id +
                          (browsing ? "?from=catalog" : "")}
                          >${j.title}</a
                        >
                      </h3>
                      <strong
                        >от ${j.salary.toLocaleString("ru-RU")} ₽ в
                        месяц</strong
                      >
                      <p className="tags">
                        <span>${j.city}</span
                        ><span>${j.format}</span>${j.partTime &&
                        html`<span>Подработка</span>`}
                      </p>
                      <div className="description">${j.description}</div>
                      ${action(j)}
                    </article>`;
                  })}
                </div>
                ${home &&
                limit < jobs.length &&
                html`<button className="more" onClick=${showCatalog}>
                  Показать ещё · ${openings(jobs.length - limit)} осталось
                </button>`}
                ${home &&
                jobs.length <= limit &&
                html`<button className="more" onClick=${showCatalog}>
                  Расширенный поиск
                </button>`}
                ${home &&
                html`<${Discover}
                  groups=${groups}
                  top=${top}
                  choose=${choose}
                />`}
              `}
    </section>
    ${modal === "logout" && html`
      <${Modal}
        title="ты уверен что хочешь остаться без работы..?"
        close=${close}
        submit=${() => {
          update({ session: null });
          go("jobs");
        }}
        button="Да, пойду грустить"
      >
        <button type="button" className="stay" onClick=${close}>Нет, найду работенку</button>
      <//>
    `}
    ${(signingIn || modal === "profile") &&
    html`<${Modal}
      key=${modal}
      close=${close}
      title=${signingIn
        ? "Вход"
        : editing
          ? "Редактирование профиля"
          : "Регистрация"}
      submit=${authenticate}
      button=${signingIn
        ? "Войти"
        : editing
          ? "Сохранить"
          : "Зарегистрироваться"}
    >
      ${!signingIn &&
      html` <${PhotoField} person=${editing} />
        <label
          >Имя<input
            name="name"
            required
            maxlength="60"
            defaultValue=${editing?.name}
        /></label>
        <label
          >Город<input name="city" maxlength="60" defaultValue=${editing?.city}
        /></label>
        <details open=${!!editing}>
          <summary>Данные резюме</summary>
          <label
            >Телефон<input
              type="tel"
              name="phone"
              maxlength="30"
              defaultValue=${editing?.phone}
          /></label>
          <label
            >Желаемая должность<input
              name="position"
              maxlength="100"
              defaultValue=${editing?.position}
          /></label>
          <label
            >О себе<textarea
              name="about"
              rows="4"
              maxlength="1500"
              defaultValue=${editing?.about}
            />
          </label>
          <label
            >Навыки через запятую<input
              name="skills"
              placeholder="React, Figma, английский"
              maxlength="500"
              defaultValue=${editing?.skills}
          /></label>
          <label
            >Опыт работы и проекты<textarea
              name="experience"
              rows="4"
              maxlength="2000"
              defaultValue=${editing?.experience}
            />
          </label>
          <label
            >Доступность и график<input
              name="availability"
              placeholder="Могу работать по будням с 14 до 20"
              maxlength="150"
              defaultValue=${editing?.availability}
          /></label>
        </details>`}
      <label
        >Почта<input
          name="email"
          type="email"
          required
          defaultValue=${signingIn ? "" : editing?.email}
      /></label>
      <label
        >${!signingIn && editing ? "Новый пароль (по желанию)" : "Пароль"}
        <input
          type="password"
          name="password"
          required=${signingIn || !editing}
          minlength="6"
          placeholder="От 6 символов"
      /></label>
      ${signingIn &&
      html`<button type="button" onClick=${() => profile(null)}>
        Создать аккаунт
      </button>`}
    <//>`}
    ${modal === "add" &&
    html`<${Modal}
      close=${close}
      title="Новая вакансия"
      submit=${add}
      button="Опубликовать"
    >
      <label>Должность<input name="title" required /></label>
      <label>Компания<input name="company" required /></label>
      <label
        >О компании<textarea
          name="aboutCompany"
          required
          maxlength="1500"
          placeholder="Для всех вакансий этой компании"
        />
      </label>
      <label>Город<input name="city" required /></label>
      <label
        >Зарплата от, ₽ в месяц<input
          name="salary"
          type="number"
          min="1"
          max="999999999"
          required
      /></label>
      <label
        >Формат работы<select name="format">
          ${options}
        </select></label
      >
      <label>Требования<textarea name="requirements" required /></label>
      <label>Описание<textarea name="description" required /></label>
    <//>`}
  `;
}
ReactDOM.createRoot(document.getElementById("root")).render(html`<${App} />`);
