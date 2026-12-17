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
