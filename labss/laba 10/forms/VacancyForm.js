function VacancyForm({ user, db, update, go, choose, close }) {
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
  const options = formats.map((f) => html`<option key=${f}>${f}</option>`);
  return html`<${Modal}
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
  <//>`;
}
