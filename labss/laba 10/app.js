const html = htm.bind(React.createElement);

function App() {
  const [db, update] = useStorage();
  const [modal, open] = React.useState("");
  const pendingRoute = React.useRef(null);
  const [editing, edit] = React.useState(null);
  const { page, go } = useNavigation(open, pendingRoute);
  const user = db.users.find((u) => u.id === db.session);
  const catalog = useCatalog(db, user, page, go);
  const { choose, change } = catalog;

  function profile(u) {
    edit(u);
    open("profile");
  }
  function close() {
    pendingRoute.current = null;
    open("");
  }
  function action(job) {
    return html`<${JobActions} job=${job} mine=${catalog.mine} db=${db}
      user=${user} update=${update} pendingRoute=${pendingRoute} open=${open} go=${go} />`;
  }

  return html`
    <${Header} user=${user} page=${page} go=${go} choose=${choose}
      change=${change} open=${open} profile=${profile} />
    <section>
      <${Router} page=${page} db=${db} user=${user} catalog=${catalog}
        update=${update} profile=${profile} action=${action} open=${open} />
    </section>
    ${modal === "logout" && html`<${Logout} close=${close} update=${update} go=${go} />`}
    ${(modal === "login" || modal === "profile") && html`
      <${AccountForm} key=${modal} modal=${modal} editing=${editing}
        profile=${profile} close=${close} db=${db} user=${user}
        update=${update} pendingRoute=${pendingRoute} go=${go} />
    `}
    ${modal === "add" && html`
      <${VacancyForm} user=${user} db=${db} update=${update}
        go=${go} choose=${choose} close=${close} />
    `}
  `;
}

ReactDOM.createRoot(document.getElementById("root")).render(html`<${App} />`);
