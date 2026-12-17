function SearchHero({ query, search, format, filter, hint, setHint, showCatalog }) {
  return html`<div className="hero">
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
  </div>`;
}
