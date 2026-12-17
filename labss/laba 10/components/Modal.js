function Modal({ title, close, submit, children, button }) {
  const ref = React.useRef();
  const [error, setError] = React.useState("");
  React.useEffect(() => {
    ref.current.showModal();
  }, []);
  function save(e) {
    e.preventDefault();
    try {
      if (e.currentTarget.querySelector("input[type=file]:disabled"))
        throw Error("Дождитесь загрузки фото");
      submit(Object.fromEntries(new FormData(e.currentTarget)));
      close();
    } catch (err) {
      setError(err.message);
    }
  }
  return html`<dialog ref=${ref} onCancel=${close}>
    <button className="close" aria-label="Закрыть" onClick=${close}>×</button>
    <h2>${title}</h2>
    <form onSubmit=${save}>
      ${children} ${error && html`<strong role="alert">${error}</strong>`}
      <button className="primary">${button}</button>
    </form>
  </dialog>`;
}
