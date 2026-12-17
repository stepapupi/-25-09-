function useCatalog(db, user, page, go) {
  const [query, search] = React.useState("");
  const [format, filter] = React.useState("");
  const browsing = page === "catalog";
  const [params, change] = React.useState({});
  const account = user && page === "account";
  const mine = user && !user.admin && page === "mine";
  const [selection, setSelection] = React.useState("");
  const groups = popularJobs(db.jobs);
  const top = rankings(db);
  const employers = new Map();
  for (const job of db.jobs) {
    const name = job.company.toLowerCase();
    if (!employers.has(name))
      employers.set(name, { name: job.company, count: 0 });
    employers.get(name).count++;
  }
  function showEmployer(company) {
    change({ company });
    if (browsing) window.scrollTo(0, 0);
    else go("catalog");
  }
  const home = !account && !mine && !browsing;
  const [hint, setHint] = React.useState("waiting");
  React.useEffect(() => {
    if (hint !== "waiting") return;
    const timer = window.setTimeout(() => setHint("visible"), 4000);
    return () => window.clearTimeout(timer);
  }, [hint]);

  function showCatalog() {
    setHint("dismissed");
    change({ query, format, selection });
    go("catalog");
  }
  const active =
    (home || browsing) &&
    [...groups, ...top].find(
      (g) =>
        (g.name ? "company:" + g.name : g.label) ===
        (browsing ? params.selection : selection),
    );
  function choose(group) {
    setSelection(
      group ? (group.name ? "company:" + group.name : group.label) : "",
    );
    search("");
    filter("");
    window.scrollTo(0, 0);
  }
  const archive = (db.archive || []).filter((j) =>
    user?.applications.includes(j.id),
  );
  const source = mine
    ? [...db.jobs, ...archive]
    : active
      ? active.items
      : db.jobs;
  const jobs = browsing
    ? catalogResults(source, params)
    : source.filter((j) =>
        account
          ? !user.applications.includes(j.id)
          : mine
            ? user.applications.includes(j.id)
            : matches(j, query, format),
      );
  return {
    account,
    mine,
    browsing,
    home,
    jobs,
    archive,
    employers,
    groups,
    top,
    active,
    params,
    change,
    choose,
    showEmployer,
    showCatalog,
    searchProps: { query, search, format, filter, hint, setHint, showCatalog },
  };
}
