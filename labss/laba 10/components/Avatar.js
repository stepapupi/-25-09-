function Avatar({ photo, name }) {
  return photo
    ? html`<img className="avatar" src=${photo} alt="Фото профиля" />`
    : html`<span className="avatar">${name?.[0]?.toUpperCase() || "+"}</span>`;
}
