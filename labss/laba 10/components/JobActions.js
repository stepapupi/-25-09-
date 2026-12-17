function JobActions({ job, mine, db, user, update, pendingRoute, open, go }) {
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
}
