function JobCard({ job: j, db, employers, browsing, showEmployer, action }) {
  const rating = companyInfo(db, j).score;
  const employer = employers.get(j.company.toLowerCase());
  return html`<article className="listing">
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
}
