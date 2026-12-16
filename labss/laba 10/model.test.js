const {test} = typeof jest === 'undefined' ? require('node:test') : require('@jest/globals');
const assert = require('node:assert/strict');
const {matches,saveUser,apply} = require('./model');
const fields = {name:'Анна',city:'Омск',email:'User@test.ru',password:'123456'};
const users = saveUser([],null,null,fields);
const actor = users[0];

test('Поиск по городу с учётом формата',()=>{
  const job = {city:'Омск',format:'Гибрид'};
  assert.ok(matches(job,' ОМСК ','Гибрид'));
  assert.ok(!matches(job,'Омск','В офисе'));
});
test('Регистрация и запрет повторной почты',()=>{
  assert.equal(actor.admin,false);
  assert.throws(()=>saveUser(users,null,null,{...fields,email:'user@test.ru'}),/занята/);
});
test('Редактирование профиля сохраняет пароль и роль',()=>{
  const [updated] = saveUser(users,actor,0,{...fields,city:'Москва',password:'',admin:true});
  assert.equal(updated.city,'Москва');
  assert.equal(updated.password,fields.password);
  assert.equal(updated.admin,false);
});
test('Чужой профиль может менять администратор',()=>{
  assert.throws(()=>saveUser(users,{id:1},0,fields),/доступа/);
  assert.equal(saveUser(users,{id:1,admin:true},0,{...fields,name:'Иван'})[0].name,'Иван');
});
test('Отклик доступен соискателю один раз',()=>{
  assert.equal(apply(users,null,2),users);
  const next = apply(users,actor,2);
  assert.deepEqual(apply(next,next[0],2)[0].applications,[2]);
});

const {companyInfo,rateCompany} = require('./model');
test('Фото и резюме обновляются без потери прежних данных',()=>{
  const resume = {...fields,photo:'data:image/jpeg;base64,abc',about:'О себе',skills:'JS, CSS'};
  const list = saveUser(users,actor,0,resume);
  assert.equal(list[0].photo,resume.photo);
  const [edited] = saveUser(list,actor,0,{...fields,photo:''});
  assert.equal(edited.photo,'');
  assert.equal(edited.skills,resume.skills);
  assert.equal(edited.about,resume.about);
});
test('Оценка общая для вакансий компании, повторная заменяет прежнюю',()=>{
  const job = {company:'Тест'};
  const db = {jobs:[job,{company:'ТЕСТ',aboutCompany:'Описание'}]};
  const info = ()=>companyInfo(db,job,actor);
  assert.equal(info().score,null);
  assert.equal(info().about,'Описание');
  db.votes = rateCompany(db,actor,info().name,5);
  db.votes = rateCompany(db,actor,info().name,3);
  assert.equal(info().count,1);
  db.votes = rateCompany(db,{id:5},info().name,4);
  assert.equal(info().score,'3.5');
  assert.equal(info().own,3);
  assert.throws(()=>rateCompany(db,null,'тест',4));
  assert.throws(()=>rateCompany(db,actor,'тест',6));
});

const {expandCatalog,popularJobs,rankings} = require('./model');
test('Обновление сохраняет объявления и не создаёт дубликатов',()=>{
  const existing = {id:6,title:'Стажёр',company:'Пример'};
  const db = expandCatalog(expandCatalog({jobs:[existing]}));
  assert.equal(db.jobs.length,97);
  assert.equal(db.jobs[0],existing);
  assert.equal(new Set(db.jobs.map(j=>j.id)).size,97);
  const groups = popularJobs(db.jobs);
  assert.equal(groups.length,12);
  assert.equal(groups.find(g=>g.label==='Frontend').items.length,12);
  assert.ok(groups.find(g=>g.label==='Стажировки').items.every(j=>j.title.startsWith('Стажёр')));
});
test('Топ обновляется при изменении оценки и сохраняет текст отзыва',()=>{
  const db = expandCatalog({jobs:[]});
  const first = rankings(db)[0];
  db.votes = rateCompany(db,actor,first.name,5,'Хороший график');
  db.votes = rateCompany(db,actor,first.name,1);
  assert.notEqual(rankings(db)[0].name,first.name);
  const company = rankings(db).find(c=>c.name===first.name);
  assert.equal(company.reviews[0].text,'Хороший график');
  assert.equal(company.count,11);
});

test('96 IT-вакансий с уникальными адресами и поиском по технологиям',()=>{
  const {jobs} = expandCatalog({jobs:[]});
  assert.equal(jobs.length,96);
  assert.equal(new Set(jobs.map(j=>j.title)).size,96);
  assert.ok(jobs.every(j=>j.category && j.requirements && j.format && j.description));
  assert.ok(jobs.some(j=>!j.title.includes('Kotlin') && matches(j,'kotlin','')));
});
test('Старый отклик остаётся в архиве и не назначается новой вакансии',()=>{
  const db = expandCatalog({jobs:[{id:2,title:'Маркетолог'}],users:[{applications:[2,1]}]});
  const restored = expandCatalog(db);
  assert.equal(restored.archive.length,1);
  assert.equal(restored.archive[0].title,'Маркетолог');
  assert.ok(!restored.jobs.some(j=>j.id===2));
  assert.equal(restored.jobs.find(j=>j.id===1).title,'Frontend-разработчик');
});

test('Все 40 работодателей имеют описание и рейтинг',()=>{
  const db = expandCatalog({jobs:[]});
  assert.equal(rankings(db).length,40);
  assert.equal(db.jobs[0].company,'Kivora');
  assert.ok(db.jobs.every(j=>companyInfo(db,j).about));
  assert.equal(db.jobs.filter(j=>matches(j,'pixel forge','')).length,2);
  assert.equal(new Set(rankings(db).map(c=>c.about)).size,40);
});

const {withdraw,vacancyDetails} = require('./model');
test('Отзыв сохраняет остальные отклики и разрешает откликнуться повторно',()=>{
  const list = [{...actor,applications:[0,1]},{id:2,applications:[0]}];
  const result = withdraw(list,list[0],0);
  assert.deepEqual(result.map(u=>u.applications),[[1],[0]]);
  assert.deepEqual(apply(result,result[0],0)[0].applications,[1,0]);
  assert.equal(withdraw(list,null,0),list);
});
test('У каждой вакансии есть пример, задачи и подробные требования',()=>{
  const {jobs} = expandCatalog({jobs:[]});
  assert.equal(new Set(jobs.map(j=>j.example)).size,96);
  for (const job of jobs) {
    const details = vacancyDetails(job);
    assert.ok(job.example && details.tasks.length===2 && details.requirements.length===3);
  }
});

const {catalogResults} = require('./model');
test('Каталог объединяет фильтры, сортирует и сохраняет исходный порядок',()=>{
  const {jobs} = expandCatalog({jobs:[]});
  const first = jobs[0];
  const options = {query:'figma',city:first.city,category:first.category,format:first.format,salary:first.salary};
  assert.ok(catalogResults(jobs,options).includes(first));
  assert.equal(catalogResults(jobs,{...options,salary:999999}).length,0);
  const sorted = catalogResults(jobs,{sort:'high',intern:true});
  assert.equal(sorted.length,7);
  assert.ok(sorted.every((j,i)=>j.title.startsWith('Стажёр') && (!i || j.salary<=sorted[i-1].salary)));
  assert.equal(jobs[0],first);
  assert.equal(catalogResults(jobs,{}).length,96);
});

const {supportInbox,saveTicket} = require('./model');
test('Свой вопрос и ответ видны автору, администратор видит все обращения',()=>{
  const admin={id:3,admin:true};
  const inbox=saveTicket([],actor,'Профиль','Как заменить фото?');
  assert.equal(supportInbox(inbox,null).length,0);
  assert.equal(supportInbox(inbox,{id:5}).length,0);
  assert.equal(supportInbox(inbox,admin).length,1);
  assert.throws(()=>saveTicket(inbox,actor,null,'Ответ',1));
  assert.throws(()=>saveTicket(inbox,actor,'Профиль','  '));
  const answered=saveTicket(inbox,admin,null,'Откройте настройки профиля',1);
  assert.equal(supportInbox(answered,actor)[0].reply,'Откройте настройки профиля');
  assert.throws(()=>saveTicket(answered,admin,null,'Второй ответ',1));
});

test('Вакансии компании исключают текущую позицию и сохраняют общий рейтинг',()=>{
  const {relatedJobs} = require('./model');
  const db = expandCatalog(expandCatalog({jobs:[]}));
  const counts = rankings(db).map(c=>c.items.length);
  assert.equal(Math.max(...counts),20);
  assert.ok([1,2,3,4,5,6,10].every(n=>counts.includes(n)));
  for (const job of db.jobs) {
    const other = relatedJobs(db.jobs,job);
    assert.deepEqual(other,db.jobs.filter(j=>j.company===job.company && j.id!==job.id));
    assert.ok(other.every(j=>companyInfo(db,j).score===companyInfo(db,job).score));
  }
});

test('Соседние вакансии относятся к разным компаниям и направлениям',()=>{
  const {jobs} = expandCatalog({jobs:[]});
  for (let i=1;i<jobs.length;i++) {
    assert.notEqual(jobs[i].category,jobs[i-1].category);
    assert.notEqual(jobs[i].company,jobs[i-1].company);
  }
});

test('Старый каталог обновляется, фильтр компании учитывает все её вакансии',()=>{
  const {jobs} = expandCatalog({jobs:[]});
  const old = jobs.map(j=>({...j,company:'Старая компания'}));
  const updated = expandCatalog({jobs:old});
  assert.equal(catalogResults(updated.jobs,{company:'Kivora'}).length,20);
  assert.equal(catalogResults(updated.jobs,{company:'Orvexa'}).length,10);
  assert.equal(catalogResults(updated.jobs,{company:'Старая компания'}).length,0);
});

const {chatInbox,sendChat} = require('./model');
test('Чат привязан к вакансии и соискателю, администратор отвечает в существующем диалоге',()=>{
  const admin={id:0,admin:true}, a={id:1}, b={id:2};
  const db={jobs:[{id:0},{id:1}]};
  assert.throws(()=>sendChat(db,admin,0,1,'Ответ'));
  assert.throws(()=>sendChat(db,a,0,1,'  '));
  db.chats=sendChat(db,a,0,1,'Когда собеседование?');
  assert.equal(chatInbox(db,b).length,0);
  assert.throws(()=>sendChat(db,b,0,1,'Чужой чат'));
  assert.throws(()=>sendChat(db,null,0,1,'Гость'));
  db.chats=sendChat(db,b,0,2,'Мой вопрос');
  db.chats=sendChat(db,a,1,1,'Другая вакансия');
  db.chats=sendChat(db,admin,0,1,'В четверг');
  assert.equal(chatInbox(db,admin).length,3);
  assert.equal(chatInbox(db,a).length,2);
  assert.equal(chatInbox(db,b)[0].messages.length,1);
  assert.deepEqual(chatInbox(db,a)[0].messages.map(m=>m.text),['Когда собеседование?','В четверг']);
});
