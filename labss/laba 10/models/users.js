function saveUser(users, actor, id, fields) {
  const creating = id === null;
  if (!creating && (!actor || (actor.id !== id && !actor.admin))) throw Error('Нет доступа');
  const email = fields.email.trim().toLowerCase();
  if (users.some(u=>u.id !== id && u.email === email)) throw Error('Эта почта уже занята');
  const changes = {name:fields.name.trim(), email, city:fields.city.trim()};
  for (const field of ['photo','about','skills','position','experience','availability','phone']) {
    if (typeof fields[field] === 'string') changes[field] = fields[field].trim();
  }
  if (!changes.name) throw Error('Введите имя');
  if (fields.password) changes.password = fields.password;
  if (creating) {
    if (!fields.password) throw Error('Введите пароль');
    return [...users,{...changes,id:users.length,admin:false,applications:[]}];
  }
  return users.map(u=>u.id === id ? {...u,...changes} : u);
}

function apply(users, actor, jobId) {
  if (!actor || actor.admin || actor.applications.includes(jobId)) return users;
  return users.map(u=>u.id === actor.id ? {...u,applications:[...u.applications,jobId]} : u);
}


function withdraw(users, actor, jobId) {
  if (!actor || actor.admin) return users;
  return users.map(u=>u.id === actor.id
    ? {...u,applications:u.applications.filter(id=>id!==jobId)}
    : u);
}

if (typeof module !== 'undefined') module.exports = { saveUser, apply, withdraw };
