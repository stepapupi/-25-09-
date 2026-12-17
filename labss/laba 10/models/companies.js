const companiesData = typeof module === 'undefined' ? jobData : require('../data/jobs');

function companyInfo(db,job,user) {
  const name = job.company.trim().toLowerCase();
  const same = j=>j.company.toLowerCase() === name;
  const seed = companiesData.companies.get(name);
  const about = db.jobs.find(j=>same(j) && j.aboutCompany)?.aboutCompany || seed?.companyProfile;
  const votes = (db.votes || []).filter(v=>v.name === name);
  const count = votes.length + (seed ? 10 : 0);
  const sum = votes.reduce((total,v)=>total+v.score,seed ? seed.baseScore*10 : 0);
  return {name,about,count,average:count ? sum/count : 0,demo:!!seed,score:count ? (sum/count).toFixed(1) : null,
    reviews:votes.filter(v=>v.text),own:votes.find(v=>v.userId === user?.id)?.score};
}

function rateCompany(db,user,name,score,text) {
  if (!user || user.admin || !Number.isInteger(score) || score<1 || score>5) throw Error('Недопустимая оценка');
  const previous = (db.votes || []).filter(v=>v.name !== name || v.userId !== user.id);
  const old = db.votes?.find(v=>v.name===name && v.userId===user.id);
  return [...previous,{name,userId:user.id,score,text:text===undefined ? old?.text : text.trim().slice(0,600)}];
}

function rankings(db) {
  const groups = new Map();
  for (const job of db.jobs) {
    const key = job.company.toLowerCase();
    if (!groups.has(key)) groups.set(key,{label:job.company,...companyInfo(db,job),items:[]});
    groups.get(key).items.push(job);
  }
  return [...groups.values()].filter(c=>c.count).sort((a,b)=>b.average-a.average || b.count-a.count);
}

if (typeof module !== 'undefined') module.exports = { companyInfo, rateCompany, rankings };
