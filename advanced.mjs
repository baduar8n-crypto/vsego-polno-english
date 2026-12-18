// A case returns later with less scaffolding and a different grammatical goal.
const cases = [
  ['Редакция','editors','check the source','checked the source','noticed the discrepancy','defend the article','проверить источник','заметить расхождение','защитить статью','A correction appeared after the paper went to print. The online version was amended within an hour.','The print edition may still contain the error.','The print edition was corrected first.','Both versions were withdrawn.'],
  ['Экспедиция','climbers','consult the forecast','consulted the forecast','anticipated the storm','reach the summit','свериться с прогнозом','предвидеть бурю','достичь вершины','The team abandoned the ascent despite being only an hour from the top. Visibility had fallen to two metres.','Conditions outweighed proximity to the summit.','The summit was reached an hour late.','The climb was cancelled before departure.'],
  ['Исследование','researchers','include a control group','included a control group','isolated the effect','justify the conclusion','включить контрольную группу','выделить эффект','обосновать вывод','Scores rose after training, but every participant received the training and took the same test twice.','Practice alone might account for the gain.','Training was proved ineffective.','The control group improved too.'],
  ['Переговоры','negotiators','clarify the terms','clarified the terms','avoided the dispute','renew the agreement','уточнить условия','избежать спора','продлить соглашение','Both parties approved the price. Talks broke down over who would bear the cost of delays.','The allocation of risk remained unresolved.','The parties rejected the price.','Delivery was guaranteed.'],
  ['Градостроительство','planners','consult the residents','consulted the residents','identified the objections','secure local support','посоветоваться с жителями','выявить возражения','заручиться поддержкой жителей','A majority of respondents backed the plan. Only property owners, however, were invited to respond.','The poll may underrepresent tenants.','Most tenants opposed the plan.','All residents were consulted.'],
  ['Архив','historians','compare the manuscripts','compared the manuscripts','detected the forgery','authenticate the collection','сопоставить рукописи','обнаружить подделку','подтвердить подлинность коллекции','Three accounts agree word for word. All three derive from a single unsigned letter.','Agreement need not imply independent corroboration.','Three independent witnesses confirmed the story.','The letter is necessarily a forgery.'],
  ['Аудит','auditors','inspect the receipts','inspected the receipts','traced the payments','verify the accounts','проверить чеки','отследить платежи','подтвердить отчётность','The totals reconcile, yet no itemised records survive for April. The review covers the entire year.','Matching totals do not establish the purpose of each payment.','April was excluded from the review.','The discrepancy was quantified.'],
  ['Инженерия','engineers','simulate peak demand','simulated peak demand','predicted the outage','guarantee reliability','смоделировать пиковый спрос','предсказать сбой','гарантировать надёжность','The prototype passed every trial. None of the trials replicated the load recorded during the outage.','The evidence is limited by the test conditions.','The prototype failed under peak load in a trial.','Demand was ruled out as a factor.'],
  ['Экспертный совет','reviewers','disclose the conflict','disclosed the conflict','prevented the appeal','uphold the verdict','раскрыть конфликт интересов','предотвратить апелляцию','оставить решение в силе','The panel found no evidence of bias. It nevertheless ordered a rehearing because impartiality had to be apparent as well as real.','Procedural credibility mattered independently of proven bias.','The panel established deliberate misconduct.','The original proceedings were deemed beyond reproach.']
];

export function advanced(course, arrange) {
  const names = ['Рекомендации','Упущенная возможность','Нереальное прошлое','Инверсия','Следствие в настоящем','Защита позиции'];
  course.slice(-54).forEach((lesson, index) => {
    const round = Math.floor(index / 9), n = index % 9;
    const [topic,who,verb,past,result,now,ru,then,today,passage,inference,...wrong] = cases[n];
    const subject = 'the ' + who;
    const forms = [
      ['The board insisted that '+subject+' '+verb, 'Совет настаивал на действии. После insist в значении требования используй базовую форму.', 'The board insisted that', verb, 'had '+past],
      ['The '+who+' should have '+past, 'Действие было нужно, но его не совершили. После should have нужна третья форма.', 'The '+who+' should', 'have '+past, 'have '+verb],
      ['If '+subject+' had '+past+', they would have '+result, 'Нереальное прошлое. В условии Past Perfect, в результате would have и причастие.', 'If '+subject, 'had '+past, 'would have '+past],
      ['Had '+subject+' '+past+', they might have '+result, 'Возможный прошлый результат. Убери if, вынеси had перед подлежащим и сохрани оттенок неуверенности.', 'Had', 'might have '+result, 'might '+result],
      ['If '+subject+' had '+past+', they could '+now+' now', 'Прошлая причина меняет нынешнюю возможность. После could нужен инфинитив без to.', 'If '+subject, 'could '+now, 'could have '+now],
      ['Had '+subject+' '+past+', they would now be able to '+now, 'Совмести инверсию в прошлом с would now be able to для нынешнего результата.', 'Had', 'would now be able to', 'would now been able to']
    ];
    const [target,note,start,chunk,error] = forms[round];
    const prompt = (title,quote,cue,...key) => ({type:'write',prompt:title,quote,cue,key,note});
    const choose = (title,quote,answer,others,offset,why) => {
      const options = [...others], key = (index*5+round+offset)%3;
      options.splice(key,0,answer);
      return {type:'choice',prompt:title,quote,options,key,note:why};
    };
    const background = ['The board insisted on action. Use the mandative subjunctive.', 'They failed to act. That was a mistake.', 'They did not act, so the result did not follow.', 'They did not act. The result was possible, not certain.', 'They did not act, so they lack that ability now.', 'They did not act. As a consequence they lack that ability today.'][round];
    const material = r => [subject,verb,...(r<2?[]:[r<4?result:now])].join(' / ');
    const context = material(round);
    const alternate = [1,2,3,4,5,2][round];
    const [other,reason,begin] = forms[alternate];
    const reading = choose('Какой вывод обоснован?',passage,inference,wrong,1,inference+' '+passage);
    const gap = prompt('Восстанови пропуск',target.replace(chunk,'_____'),note,chunk);
    const edit = prompt('Исправь предложение целиком',target.replace(chunk,error),'Сохрани лексику и исправь грамматику.',target);
    const rebuild = {...arrange(target,background,index+11,note,['did','was']),prompt:'Собери фразу без двух лишних слов'};
    const transfer = {...prompt('Измени смысл',material(alternate),reason+' Начни с «'+begin+'». Используй полные формы.',other),note:reason};
    const final = prompt('Сформулируй вывод целиком',background+' — '+context,'Начни с «'+start+'». ' + ['Используй that. ','Используй should. ','Используй would. ','Используй might. ','Заверши словом now. ','Поставь now сразу после would. '][round] + ''+note+' Сохрани порядок смысловых частей и полные формы.',target);
    const contrast = choose('Как передать смысл точнее?',background,target,[forms[(round+2)%6][0],forms[(round+4)%6][0]],0,note);
    if(round===5) {
      const clause = inference[0].toLowerCase()+inference.slice(1,-1);
      const concession = 'Although '+clause+', had '+subject+' '+past+', they would now be able to '+now+'.';
      Object.assign(final,{
        prompt:'Защити позицию одним предложением',
        quote:inference+' / '+subject+' did not '+verb+'. / They cannot '+now+' now.',
        cue:'Первое утверждение сделай уступкой с Although. Во втором замени отрицание инверсией с Had без if. Заверши следствием с would now be able to. Сохрани лексику, используй полные формы.',
        key:[concession],note:'Although вводит оговорку, had + подлежащее + причастие меняет прошлое, would now be able to переносит результат в настоящее.'
      });
    }
    Object.assign(lesson,{unit:names[round],skill:'Аргументация и грамматика',title:topic+' · '+names[round].toLowerCase(),
      description:ru+' · '+(round<4?then:today),time:9+round*2,
      intro:['The '+who+' did not '+verb+'.','Исходная ситуация. Команде не удалось '+ru+'.',note],
      words:[[verb,ru],[result,['заметили расхождение','предвидели бурю','выделили эффект','избежали спора','выявили возражения','обнаружили подделку','отследили платежи','предсказали сбой','предотвратили апелляцию'][n]],[now,today]],
      exercises:round<2?[reading,contrast,gap,rebuild,edit,final]:round<4?[reading,gap,edit,rebuild,transfer,final]:[reading,edit,transfer,
        {...prompt('Перепиши с инверсией',forms[2][0],'Сохрани would have и начни с Had.',forms[2][0].replace('If '+subject+' had','Had '+subject)),note:'Had заменяет if и встаёт перед подлежащим.'},
        {...prompt('Передай осторожное возражение',inference,'Поставь перед выводом “It could be argued that”. Сохрани все слова вывода.','It could be argued that '+inference[0].toLowerCase()+inference.slice(1)),note:'Could смягчает утверждение и допускает другую трактовку.'},final]});
  });
}
