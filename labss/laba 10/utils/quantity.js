function quantity(n, forms) {
  const plural = new Intl.PluralRules("ru").select(n);
  return n + " " + forms[plural === "one" ? 0 : plural === "few" ? 1 : 2];
}
const openings = (n) => quantity(n, ["вакансия", "вакансии", "вакансий"]);
