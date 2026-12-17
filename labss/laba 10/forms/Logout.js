function Logout({ close, update, go }) {
  return html`
    <${Modal}
      title="ты уверен что хочешь остаться без работы..?"
      close=${close}
      submit=${() => {
        update({ session: null });
        go("jobs");
      }}
      button="Да, пойду грустить"
    >
      <button type="button" className="stay" onClick=${close}>Нет, найду работенку</button>
    <//>
  `;
}
