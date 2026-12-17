function PhotoField({ person }) {
  const [photo, setPhoto] = React.useState(person?.photo || "");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState("");
  async function load(e) {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = "";
    setBusy(true);
    setError("");
    try {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 10 * 1024 * 1024
      ) {
        throw Error("Выберите JPG, PNG или WebP до 10 МБ");
      }
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 320;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "white";
      ctx.fillRect(0, 0, 320, 320);
      const size = Math.min(bitmap.width, bitmap.height);
      ctx.drawImage(
        bitmap,
        (bitmap.width - size) / 2,
        (bitmap.height - size) / 2,
        size,
        size,
        0,
        0,
        320,
        320,
      );
      bitmap.close();
      setPhoto(canvas.toDataURL("image/jpeg", 0.82));
    } catch (err) {
      setError(
        err.name === "Error" ? err.message : "Не удалось прочитать изображение",
      );
    } finally {
      setBusy(false);
    }
  }
  return html`<div className="photo">
    <${Avatar} photo=${photo} name=${person?.name} />
    <label
      >Фото профиля<input
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled=${busy}
        onChange=${load}
    /></label>
    <input type="hidden" name="photo" value=${photo} />
    ${busy && html`<small>Загрузка фото…</small>`}
    ${error && html`<strong role="alert">${error}</strong>`}
    ${photo &&
    html`<button type="button" disabled=${busy} onClick=${() => setPhoto("")}>
      Удалить фото
    </button>`}
  </div>`;
}
