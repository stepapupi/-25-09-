const jobsData = typeof module === 'undefined' ? jobData : require('../data/jobs');

function matches(job, query, format) {
  const words = [job.title,job.company,job.city,job.requirements,job.category].join(' ').toLowerCase();
  return (!format || job.format === format) && words.includes(query.trim().toLowerCase());
}

function popularJobs(jobs,date=new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
  const picks = jobs.slice(day%jobs.length).concat(jobs.slice(0,day%jobs.length)).slice(0,6);
  const names = [...new Set(jobs.map(j=>j.company))];
  const featured = [names[day%names.length],names[(day+1)%names.length]];
  return [
    ['Вакансии дня',picks],
    ['Компании дня',jobs.filter(j=>featured.includes(j.company))],
    ['Работа из дома',jobs.filter(j=>j.format==='Удалённо')],
    ['Стажировки',jobs.filter(j=>j.title.startsWith('Стажёр'))],
    ...['Frontend','Backend','Mobile','QA','DevOps','Данные','Дизайн','Системы']
      .map(label=>[label,jobs.filter(j=>j.category===label)])
  ].map(([label,items])=>({label,items})).filter(g=>g.items.length);
}

function vacancyDetails(job) {
  const profile = jobsData.roleDetails[job.category];
  const tasks = [job.description];
  const requirements = [job.requirements].filter(Boolean);
  if (profile && job.example) {
    const [task,skill,practice] = profile;
    tasks.push(task);
    if (job.title.startsWith('Стажёр')) {
      requirements.push('Коммерческий опыт не нужен. Подойдёт учебный проект по направлению стажировки.',
        'На встрече нужно будет объяснить своё решение и показать, как вы проверяли результат.');
    } else {
      requirements.push(skill,practice);
    }
  }
  return {tasks,requirements};
}

function relatedJobs(jobs,current) {
  const name = current.company.trim().toLowerCase();
  return jobs.filter(j=>j.id!==current.id && !j.archived && j.company.trim().toLowerCase()===name);
}

function expandCatalog(db) {
  const legacy = job=>job.id<6 || (job.id>=100000 && job.id<100030);
  const known = new Set(jobsData.catalog.map(j=>j.id));
  const custom = db.jobs.filter(j=>!legacy(j) && !known.has(j.id));
  const applied = new Set((db.users || []).flatMap(u=>u.applications));
  const retired = db.jobs.filter(j=>legacy(j) && !known.has(j.id) && applied.has(j.id));
  const archive = [...(db.archive || []),...retired.map(j=>({...j,archived:true}))];
  return {...db,archive,jobs:[...custom,...jobsData.catalog]};
}

function catalogResults(jobs, params) {
  const {query='',format='',city,company,category,salary,sort,intern} = params;
  const results = jobs.filter(j=>matches(j,query,format)
    && (!company || j.company.toLowerCase()===company.toLowerCase())
    && (!city || j.city===city)
    && (!category || j.category===category)
    && (!salary || j.salary>=Number(salary))
    && (!intern || j.title.startsWith('Стажёр')));
  if (sort==='high') results.sort((a,b)=>b.salary-a.salary);
  if (sort==='low') results.sort((a,b)=>a.salary-b.salary);
  if (sort==='title') results.sort((a,b)=>a.title.localeCompare(b.title,'ru'));
  return results;
}

if (typeof module !== 'undefined') module.exports = { matches, popularJobs, vacancyDetails, relatedJobs, expandCatalog, catalogResults };
