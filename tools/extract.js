const fs=require('fs');
const s=fs.readFileSync('/home/claude/site/plat.html','utf8');
const a=s.indexOf('const LS=[];'),b=s.indexOf('const T={');
const LS=[];
eval(s.slice(a+'const LS=[];'.length,b));
fs.writeFileSync('seed.json',JSON.stringify(LS,null,1));
const q=x=>"'"+String(x).replace(/'/g,"''")+"'";
let sql='-- Стартовые уроки. Запускать после 01_schema.sql\n';
for(const l of LS){
 const content={slides:l.slides,quiz:l.quiz,sheet:l.sheet,game:l.game,board:l.board};
 sql+=`insert into public.lessons(id,subject,grade,quarter,num,lang,title,title_ru,goal,free) values (${q(l.id)},${q(l.s)},${l.g},${l.q},${l.n},'kk',${q(l.title)},${q(l.ru)},${q(l.goal)},${l.free}) on conflict (id) do update set title=excluded.title,title_ru=excluded.title_ru,goal=excluded.goal,free=excluded.free;\n`;
 sql+=`insert into public.lesson_content(lesson_id,content) values (${q(l.id)},${q(JSON.stringify(content))}::jsonb) on conflict (lesson_id) do update set content=excluded.content;\n`;
}
fs.writeFileSync('sql/02_seed_lessons.sql',sql);console.log(LS.length,'lessons',sql.length);
