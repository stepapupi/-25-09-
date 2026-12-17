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
