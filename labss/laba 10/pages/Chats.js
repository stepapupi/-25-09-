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
