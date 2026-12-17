function Discover({ groups, top, choose }) {
  return html` <h2><span className="bolt">ϟ</span> Популярное</h2>
    <div className="popular">
      ${groups.map((group) => {
        const min = Math.min(...group.items.map((j) => j.salary));
        return html`<button key=${group.label} onClick=${() => choose(group)}>
          <b>${group.label}</b><span>от ${min.toLocaleString("ru-RU")} ₽</span>
          <small>${openings(group.items.length)}</small>
        </button>`;
      })}
    </div>
    <h2>Топ компаний по отзывам</h2>
    <p>По средней оценке из 5. У демо-компаний учтено по 10 учебных оценок.</p>
    <div className="leaders">
      ${top.slice(0, 5).map(
        (group, i) =>
          html` <button key=${group.name} onClick=${() => choose(group)}>
            <span className="place">${i + 1}</span><b>${group.label}</b>
            <span className="rating">★ ${group.score}</span>
            <small
              >${quantity(group.count, ["оценка", "оценки", "оценок"])}</small
            >
            <span className="openings">${openings(group.items.length)} →</span>
          </button>`,
      )}
    </div>`;
}
