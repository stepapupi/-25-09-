function Router({ page, db, user, catalog, update, profile, action, open }) {
  const route = page.split("?")[0];
  const detail = route.startsWith("job/");
  const selected = detail && [...db.jobs, ...catalog.archive].find(
    (job) => route === "job/" + job.id,
  );

  React.useEffect(() => {
    let title = "";
    if (page === "support") title = "Помощь и поддержка";
    else if (selected) title = selected.title;
    else if (page === "catalog") title = "Все вакансии";
    document.title = (title ? title + " · " : "") + "БПАН — Бюро поиска адекватных нанимателей";
  }, [selected, page]);

  if (user && (page === "chat" || page.startsWith("chat/"))) {
    return html`<${Chats} key=${page} db=${db} user=${user} page=${page} update=${update} />`;
  }
  if (page === "support") {
    return html`<${Support} key=${user?.id ?? "guest"} db=${db} user=${user}
      update=${update} login=${() => open("login")} />`;
  }
  if (detail) {
    if (!selected) return html`<h2>Вакансия не найдена</h2><a href="#jobs">Все вакансии</a>`;
    return html`<${Vacancy}
      related=${relatedJobs(db.jobs, selected)}
      fromCatalog=${page.endsWith("?from=catalog")}
      job=${selected}
      user=${user}
      action=${action(selected)}
      company=${companyInfo(db, selected, user)}
      rate=${(name, n, text) =>
        update({ votes: rateCompany(db, user, name, n, text) })}
    />`;
  }
  if (page === "users" && user?.admin) {
    return html`<${Users} users=${db.users} profile=${profile} />`;
  }
  return html`<${Jobs} catalog=${catalog} db=${db} user=${user}
    profile=${profile} action=${action} />`;
}
