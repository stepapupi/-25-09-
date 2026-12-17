function useNavigation(open, pendingRoute) {
  const [page, setPage] = React.useState(() => location.hash.slice(1));
  function go(route) {
    location.hash = route;
  }
  React.useEffect(() => {
    function navigate() {
      pendingRoute.current = null;
      setPage(location.hash.slice(1));
      open("");
      window.scrollTo(0, 0);
    }
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, [open, pendingRoute]);

  return { page, go };
}
