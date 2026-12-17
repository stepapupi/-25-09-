function Header({ user, page, go, choose, change, open, profile }) {
  return html`
    <header>
      <nav>
        <button
          className="brand"
          onClick=${() => {
            go("jobs");
            choose(null);
          }}
        >
          <span className="brandLogo"><img src="bpan.png" alt="БПАН" /></span>
          <span className="brandName">Бюро поиска адекватных нанимателей</span>
        </button>
        <a
          className="helpLink"
          href="#support"
          aria-current=${page === "support" ? "page" : undefined}
          ><${Book} />Помощь</a
        >
        ${user
          ? html`
              <button
                onClick=${() => {
                  change({});
                  go("catalog");
                }}
              >
                Вакансии
              </button>
              ${user.admin
                ? html`
                    <button onClick=${() => go("users")}>Пользователи</button>
                    <button className="primary" onClick=${() => open("add")}>
                      + Вакансия
                    </button>
                  `
                : html`<button onClick=${() => go("mine")}>
                    Мои отклики (${user.applications.length})
                  </button>`}
              <button onClick=${() => go("chat")}>Чаты</button>
              <button onClick=${() => go("account")}>Профиль</button>
              <button className="logout" onClick=${() => open("logout")}>
                Выйти
              </button>
            `
          : html` <button onClick=${() => open("login")}>Войти</button>
              <button className="primary" onClick=${() => profile(null)}>
                Регистрация
              </button>`}
      </nav>
    </header>
  `;
}
