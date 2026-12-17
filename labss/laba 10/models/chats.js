function chatInbox(db,user) {
  if (!user) return [];
  return (db.chats || []).filter(t=>user.admin || t.applicant===user.id);
}

function sendChat(db,user,jobId,applicant,message) {
  const text = message.trim();
  if (!text || text.length>1500) throw Error('Введите сообщение до 1500 символов.');
  const thread = chatInbox(db,user).find(t=>t.jobId===jobId && t.applicant===applicant);
  if (!user || (user.admin ? !thread : applicant!==user.id)) throw Error('Нет доступа');
  if (!db.jobs.some(j=>j.id===jobId)) throw Error('Вакансия недоступна');
  const entry = {text,time:Date.now(),employer:!!user.admin};
  return [{jobId,applicant,messages:[...(thread?.messages || []),entry]},
    ...(db.chats || []).filter(t=>t!==thread)];
}

if (typeof module !== 'undefined') module.exports = { chatInbox, sendChat };
