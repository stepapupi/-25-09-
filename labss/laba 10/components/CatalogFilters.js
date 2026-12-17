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
