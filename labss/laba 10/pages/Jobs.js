function Jobs({ catalog, db, user, profile, action }) {
  const {
    account, mine, browsing, home, jobs, employers, groups, top, active,
    params, change, choose, showEmployer, showCatalog, searchProps,
  } = catalog;
  const limit = 6;
  return html`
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
    ${home && html`<${SearchHero} ...${searchProps} />`}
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
      ${jobs.slice(0, home ? limit : jobs.length).map((job) => html`
        <${JobCard} key=${job.id} job=${job} db=${db}
          employers=${employers} browsing=${browsing}
          showEmployer=${showEmployer} action=${action} />
      `)}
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
  `;
}
