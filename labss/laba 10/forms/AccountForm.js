function AccountForm({ modal, editing, profile, close, db, user, update, pendingRoute, go }) {
  const signingIn = modal === "login";
  function login(data) {
    const found = db.users.find(
      (u) =>
        u.email === data.email.trim().toLowerCase() &&
        u.password === data.password,
    );
    if (!found) throw Error("Неверная почта или пароль");
    update({ session: found.id });
  }
  function save(data) {
    const users = saveUser(db.users, user, editing?.id ?? null, data);
    update({ users, session: editing ? db.session : users.at(-1).id });
  }
  function authenticate(data) {
    if (signingIn) login(data);
    else save(data);
    if (pendingRoute.current != null) go(pendingRoute.current);
  }
  return html`<${Modal}
    key=${modal}
    close=${close}
    title=${signingIn
      ? "Вход"
      : editing
        ? "Редактирование профиля"
        : "Регистрация"}
    submit=${authenticate}
    button=${signingIn
      ? "Войти"
      : editing
        ? "Сохранить"
        : "Зарегистрироваться"}
  >
    ${!signingIn &&
    html` <${PhotoField} person=${editing} />
      <label
        >Имя<input
          name="name"
          required
          maxlength="60"
          defaultValue=${editing?.name}
      /></label>
      <label
        >Город<input name="city" maxlength="60" defaultValue=${editing?.city}
      /></label>
      <details open=${!!editing}>
        <summary>Данные резюме</summary>
        <label
          >Телефон<input
            type="tel"
            name="phone"
            maxlength="30"
            defaultValue=${editing?.phone}
        /></label>
        <label
          >Желаемая должность<input
            name="position"
            maxlength="100"
            defaultValue=${editing?.position}
        /></label>
        <label
          >О себе<textarea
            name="about"
            rows="4"
            maxlength="1500"
            defaultValue=${editing?.about}
          />
        </label>
        <label
          >Навыки через запятую<input
            name="skills"
            placeholder="React, Figma, английский"
            maxlength="500"
            defaultValue=${editing?.skills}
        /></label>
        <label
          >Опыт работы и проекты<textarea
            name="experience"
            rows="4"
            maxlength="2000"
            defaultValue=${editing?.experience}
          />
        </label>
        <label
          >Доступность и график<input
            name="availability"
            placeholder="Могу работать по будням с 14 до 20"
            maxlength="150"
            defaultValue=${editing?.availability}
        /></label>
      </details>`}
    <label
      >Почта<input
        name="email"
        type="email"
        required
        defaultValue=${signingIn ? "" : editing?.email}
    /></label>
    <label
      >${!signingIn && editing ? "Новый пароль (по желанию)" : "Пароль"}
      <input
        type="password"
        name="password"
        required=${signingIn || !editing}
        minlength="6"
        placeholder="От 6 символов"
    /></label>
    ${signingIn &&
    html`<button type="button" onClick=${() => profile(null)}>
      Создать аккаунт
    </button>`}
  <//>`;
}
