const { useState, useEffect } = React;
const html = htm.bind(React.createElement);
const currency = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' });
const money = cents => currency.format(cents / 100);

function Calculator() {
  const { items, editingId } = React.useSyncExternalStore(store.subscribe, store.getState).shop;
  const editing = items.find(item => item.id === editingId);
  const setEditing = item => store.dispatch({ type: 'shop/edit', payload: item?.id ?? null });
  const total = items.reduce((sum, item) => sum + item.price * item.count, 0);

  function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const item = {
      id: editing?.id ?? crypto.randomUUID(),
      name: data.get('product').trim(),
      price: Math.round(Number(data.get('price')) * 100),
      count: Number(data.get('count'))
    };
    store.dispatch({ type: 'shop/save', payload: item });
    form.reset();
  }

  function remove(id) {
    store.dispatch({ type: 'shop/remove', payload: id });
  }

  return html`
    <h1>Калькулятор покупок</h1>
    <form className="purchase" key=${editing?.id ?? 'new'} onSubmit=${save}>
      <label>Продукт<input name="product" required pattern=".*\\S.*" maxLength="80"
        placeholder="Например, молоко" defaultValue=${editing?.name} autoFocus=${!!editing}/></label>
      <label>Цена за единицу, ₽<input name="price" type="number" required min="0.01"
        step="0.01" max="9999999" defaultValue=${editing ? editing.price / 100 : ''}/></label>
      <label>Количество<input name="count" type="number" required min="1" max="999999"
        step="1" defaultValue=${editing?.count ?? 1}/></label>
      <button>${editing ? 'Сохранить' : 'Добавить'}</button>
      ${editing && html`<button type="button" className="secondary" onClick=${() => setEditing(null)}>Отмена</button>`}
    </form>
    <p>Для редактирования дважды нажмите на строку или выберите «Изменить».</p>
    <div className="scroll">
      <table>
        <thead><tr><th>Продукт</th><th>Цена</th><th>Кол-во</th><th>Стоимость</th><th>Действия</th></tr></thead>
        <tbody>
          ${!items.length && html`<tr><td colSpan="5">Список покупок пока пуст.</td></tr>`}
          ${items.map(item => html`
            <tr key=${item.id} onDoubleClick=${() => setEditing(item)}>
              <td>${item.name}</td><td>${money(item.price)}</td><td>${item.count}</td>
              <td>${money(item.price * item.count)}</td>
              <td onDoubleClick=${e => e.stopPropagation()}>
                <button className="secondary" onClick=${() => setEditing(item)}>Изменить</button>
                <button className="delete" onClick=${() => remove(item.id)}>Удалить</button>
              </td>
            </tr>`)}
        </tbody>
      </table>
    </div>
    <output>Итого ${money(total)}</output>
  `;
}

function PostForm({ onAdd }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  function publish(event) {
    event.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onAdd({
      id: crypto.randomUUID(), title: title.trim(), body: body.trim(),
      date: new Date().toLocaleString('ru-RU')
    });
    setTitle('');
    setBody('');
  }

  return html`
    <form onSubmit=${publish}>
      <label>Название<input required value=${title} onChange=${e => setTitle(e.target.value)}/></label>
      <label>Текст<textarea required rows="4" value=${body} onChange=${e => setBody(e.target.value)}/></label>
      <button disabled=${!title.trim() || !body.trim()}>Опубликовать</button>
    </form>`;
}

function Post({ post, onDelete, linked }) {
  return html`
    <article>
      <time>${post.date}</time>
      <h2>${linked ? html`<a href=${'#/posts/' + post.id}>${post.title}</a>` : post.title}</h2>
      <p>${post.body}</p>
      <button className="delete" onClick=${() => onDelete(post.id)}>Удалить</button>
    </article>`;
}

function PostList({ posts, onDelete, linked }) {
  if (!posts.length) return html`<p>Публикаций пока нет.</p>`;
  return posts.map(post => html`
    <${Post} key=${post.id} post=${post} linked=${linked} onDelete=${onDelete}/>`);
}

function AppComponent() {
  const [route, setRoute] = useState(location.hash);
  const { posts } = React.useSyncExternalStore(store.subscribe, store.getState);

  useEffect(() => {
    const navigate = () => setRoute(location.hash);
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  useEffect(() => {
    try { localStorage.setItem('lab9.posts', JSON.stringify(posts)); }
    catch { /* При запрете хранения посты остаются в памяти вкладки. */ }
  }, [posts]);

  function add(post) {
    store.dispatch({ type: 'posts/add', payload: post });
    if (route === '#/posts/new') location.hash = '#/posts';
  }

  function remove(id) {
    store.dispatch({ type: 'posts/remove', payload: id });
    if (route === '#/posts/' + id) location.hash = '#/posts';
  }

  const section = route.split('/')[1] || 'shop';
  const tabs = [['shop', '1. Покупки'], ['feed', '2. Лента постов'], ['posts', '3. Страницы постов']];
  function page() {
    if (section === "shop") return null;
    if (section === 'feed') return html`
      <h1>Лента постов</h1>
      <${PostForm} onAdd=${add}/>
      <${PostList} posts=${posts} onDelete=${remove}/>`;
    if (route === '#/posts') return html`
      <h1>Все посты</h1>
      <a className="primary" href="#/posts/new">Добавить пост</a>
      <${PostList} linked posts=${posts} onDelete=${remove}/>`;
    const post = posts.find(item => route === '#/posts/' + item.id);
    return html`
      <p><a href="#/posts">← Все посты</a></p>
      ${route === '#/posts/new' ? html`<h1>Новый пост</h1><${PostForm} onAdd=${add}/>`
        : post ? html`<${Post} post=${post} onDelete=${remove}/>` : 'Пост не найден.'}`;
  }

  return html`
    <header>Лабораторная работа № 9</header>
    <nav>${tabs.map(([path, label]) => html`
      <a key=${path} href=${'#/' + path} aria-current=${section === path ? 'page' : undefined}>${label}</a>`)}</nav>
    <section hidden=${section !== "shop"}><${Calculator}/></section>
    ${page()}`;
}

ReactDOM.createRoot(document.getElementById('root')).render(html`<${AppComponent}/>`);
