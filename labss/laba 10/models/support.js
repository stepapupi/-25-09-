function supportInbox(tickets,user) {
  if (!user) return [];
  return tickets.filter(t=>user.admin || t.author===user.id);
}

function saveTicket(tickets,user,topic,message,id) {
  const text = message.trim();
  if (!user || (id != null) !== Boolean(user.admin)) throw Error('Нет доступа');
  if (!text || text.length>2000) throw Error('Введите сообщение до 2000 символов.');
  if (id == null) {
    return [{id:tickets.length+1,author:user.id,topic,text,created:Date.now()},...tickets];
  }
  if (!tickets.some(t=>t.id===id && !t.reply)) throw Error('Обращение уже закрыто или не найдено.');
  return tickets.map(t=>t.id===id ? {...t,reply:text} : t);
}

if (typeof module !== 'undefined') module.exports = { supportInbox, saveTicket };
