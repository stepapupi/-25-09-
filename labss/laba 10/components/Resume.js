function Resume({ user, edit }) {
  const skills =
    user.skills
      ?.split(",")
      .map((s) => s.trim())
      .filter(Boolean) || [];
  return html`<article className="resume">
    <div className="identity">
      <${Avatar} photo=${user.photo} name=${user.name} />
      <div>
        <h1>${user.name}</h1>
        <strong>${user.position || "Должность не указана"}</strong>
        <p>
          ${[user.city, user.email, user.phone].filter(Boolean).join(" · ")}
        </p>
      </div>
      <button onClick=${edit}>Редактировать профиль</button>
    </div>
    <div className="columns">
      <div>
        <h3>О себе</h3>
        <p>${user.about || "Расскажите о своих целях и интересах."}</p>
        <h3>Опыт работы</h3>
        <p>${user.experience || "Здесь можно описать проекты и стажировки."}</p>
      </div>
      <div>
        <h3>Что я умею</h3>
        ${skills.length
          ? skills.map(
              (skill, i) =>
                html`<span className="chip" key=${i}>${skill}</span>`,
            )
          : html`<p>Добавьте навыки в профиле.</p>`}
        <h3>Доступность</h3>
        <p>${user.availability || "График не указан"}</p>
      </div>
    </div>
  </article>`;
}
