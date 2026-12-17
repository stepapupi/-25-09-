function Users({ users, profile }) {
  return html`
    <h1>Пользователи</h1>
    ${users.map(
      (u) =>
        html`<article key=${u.id} className="row">
          <div>
            <b>${u.name}</b> ·
            ${u.admin ? "Администратор" : "Соискатель"}
            <p>${u.email} ${u.city}</p>
          </div>
          <button onClick=${() => profile(u)}>Редактировать</button>
        </article>`,
    )}
  `;
}
