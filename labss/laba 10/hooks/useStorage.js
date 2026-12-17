const key = "work10";

function useStorage() {
  const [db, setDb] = React.useState(() =>
    expandCatalog(JSON.parse(localStorage.getItem(key)) || demo),
  );

  function update(patch) {
    const next = { ...db, ...patch };
    localStorage.setItem(key, JSON.stringify(next));
    setDb(next);
  }
  return [db, update];
}
