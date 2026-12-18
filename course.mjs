import { advanced } from './advanced.mjs';
import { topics } from './topics.mjs';
import { conversations } from './dialogues.mjs';

const choice = (prompt, options, key, note, extra = {}) => ({ type: 'choice', prompt, options, key, note, ...extra });
const build = (cue, options, key, note) => ({ type: 'build', prompt: 'Собери фразу', cue, options, key, note });
const write = (cue, key, note) => ({ type: 'write', prompt: 'Напиши по-английски', cue, key, note });
const listen = (audio, options, key, note) => choice('Что ты услышал?', options, key, note, { type: 'listen', audio });
const scene = (cue, quote, options, key, note) => choice('Выбери реплику', options, key, note, { type: 'scene', cue, quote });
const pairs = (items, note) => ({ type: 'pairs', prompt: 'Соедини слова с переводом', items, note });

export const course = [
  {
    id: 'hello', title: 'Давай знакомиться', icon: 'chat', color: 'mint', time: 5, free: true,
    description: 'Поздоровайся и расскажи, как тебя зовут.',
    intro: ['Hi! I’m Alex.', 'Привет! Я Алекс.', 'При знакомстве можно сказать I’m и назвать своё имя. My name is звучит чуть формальнее.'],
    words: [['hi', 'привет'], ['good morning', 'доброе утро'], ['my name is', 'меня зовут'], ['what’s your name?', 'как тебя зовут?'], ['nice to meet you', 'приятно познакомиться'], ['see you', 'до встречи']],
    exercises: [
      choice('Подбери перевод', ['До встречи!', 'Доброе утро!', 'Как тебя зовут?'], 1, 'Good morning — обычное утреннее приветствие.', { quote: 'Good morning!', audio: 'Good morning!' }),
      pairs([['hi', 'привет'], ['see you', 'до встречи'], ['good morning', 'доброе утро']], 'See you говорят при прощании, когда рассчитывают увидеться снова.'),
      build('Меня зовут Алекс.', ['name', 'Alex', 'your', 'My', 'is'], [3, 0, 4, 1], 'My name is Alex. После is называем имя.'),
      listen('What’s your name?', ['Как дела?', 'Откуда ты?', 'Как тебя зовут?'], 2, 'Your name означает «твоё имя». What’s — короткая форма what is.'),
      scene('Тебя знакомят с Сэмом.', 'Hi! I’m Sam.', ['Nice to meet you!', 'Good night!', 'Here you go.'], 0, 'Nice to meet you — ответ при первой встрече.'),
      write('Я Алекс.', ["I'm Alex", 'I am Alex'], 'I’m Alex — короткая форма I am Alex. Оба варианта подходят.'),
    ],
  },
  {
    id: 'cafe', title: 'Кофе, пожалуйста', icon: 'coffee', color: 'peach', time: 6, free: true,
    description: 'Сделай заказ в кафе и ответь бариста.',
    intro: ['Can I have a coffee, please?', 'Можно мне кофе, пожалуйста?', 'Can I have…? пригодится, чтобы вежливо попросить что-то в кафе.'],
    words: [['coffee', 'кофе'], ['tea', 'чай'], ['milk', 'молоко'], ['please', 'пожалуйста'], ['to go', 'с собой'], ['for here', 'здесь, в кафе'], ['can I have…?', 'можно мне…?']],
    exercises: [
      pairs([['coffee', 'кофе'], ['milk', 'молоко'], ['tea', 'чай']], 'Когда заказываешь одну порцию, можно сказать a coffee или a tea.'),
      build('Можно мне чай, пожалуйста?', ['a', 'have', 'tea', 'please', 'I', 'Can', 'want'], [5, 4, 1, 0, 2, 3], 'Can I have a tea, please? В вежливой просьбе Can I идёт в начале.'),
      listen('A coffee with milk, please.', ['Чай с молоком, пожалуйста.', 'Кофе без молока, пожалуйста.', 'Кофе с молоком, пожалуйста.'], 2, 'With milk — «с молоком». Without milk — «без молока».'),
      scene('Ты спешишь на поезд и хочешь взять напиток с собой.', 'For here or to go?', ['No milk, please.', 'To go, please.', 'For here, please.'], 1, 'To go означает «с собой». For here — выпить на месте.'),
      choice('Что ответить, когда тебе протягивают кофе?', ['Here you go.', 'Can I have a coffee?', 'Thank you!'], 2, 'Here you go говорит тот, кто что-то передаёт. В ответ можно сказать Thank you!'),
      write('С собой, пожалуйста.', ['To go please', 'To go'], 'To go, please. Запятая и точка при проверке не обязательны.'),
    ],
  },
  {
    id: 'city', title: 'Где здесь станция?', icon: 'pin', color: 'blue', time: 7, free: false,
    description: 'Спроси дорогу и пойми, куда идти.',
    intro: ['Excuse me, where is the station?', 'Извините, где станция?', 'Начни с Excuse me, чтобы вежливо привлечь внимание прохожего.'],
    words: [['station', 'станция'], ['left', 'налево'], ['right', 'направо'], ['straight ahead', 'прямо'], ['next to', 'рядом с'], ['excuse me', 'извините']],
    exercises: [
      pairs([['left', 'налево'], ['right', 'направо'], ['straight ahead', 'прямо']], 'После turn говорят left или right, а со straight ahead обычно используют go.'),
      scene('Ты ищешь станцию и останавливаешь прохожего.', 'Hello! Can I help?', ['How much is it?', 'Where is the station?', 'For here, please.'], 1, 'Where is…? подходит, чтобы спросить, где находится место.'),
      listen('Go straight and turn left.', ['Иди прямо и поверни направо.', 'Иди прямо и поверни налево.', 'Поверни налево, затем иди прямо.'], 1, 'And соединяет шаги. Left — «налево».'),
      build('Станция рядом с кафе.', ['to', 'The', 'is', 'café', 'next', 'the', 'station'], [1, 6, 2, 4, 0, 5, 3], 'Next to — «рядом с». Эти два слова идут вместе.'),
      choice('Переведи фразу', ['Поверни направо у парка.', 'Иди прямо через парк.', 'Поверни налево у парка.'], 0, 'Turn right — «поверни направо», at the park — «у парка».', { quote: 'Turn right at the park.' }),
      write('Где станция?', ['Where is the station', "Where's the station"], 'Where is the station? Артикль the указывает на конкретную станцию.'),
    ],
  },
  {
    id: 'plans', title: 'Увидимся в субботу?', icon: 'calendar', color: 'yellow', time: 7, free: false,
    description: 'Договорись о встрече и предложи время.',
    intro: ['Are you free on Saturday?', 'Ты свободен в субботу?', 'С днями недели используем on, а с точным временем — at.'],
    words: [['Saturday', 'суббота'], ['Sunday', 'воскресенье'], ['free', 'свободен'], ['busy', 'занят'], ['after lunch', 'после обеда'], ['see you then', 'до встречи']],
    exercises: [
      pairs([['free', 'свободен'], ['busy', 'занят'], ['after lunch', 'после обеда']], 'Free в разговоре о планах означает «свободен».'),
      choice('Вставь пропущенное слово', ['at', 'on', 'in'], 1, 'Говорим on Saturday, когда называем день недели.', { quote: 'Are you free ___ Saturday?' }),
      listen('Let’s meet at three.', ['Давай встретимся в три.', 'Давай встретимся втроём.', 'Давай встретимся после трёх.'], 0, 'At three — «в три часа».'),
      scene('В субботу ты занят. Предложи воскресенье.', 'How about Saturday?', ['See you on Saturday!', 'That’s a good price.', 'How about Sunday?'], 2, 'How about…? помогает предложить другой вариант.'),
      build('Давай встретимся после обеда.', ['lunch', 'at', 'Let’s', 'after', 'meet'], [2, 4, 3, 0], 'Let’s + глагол — предложение сделать что-то вместе.'),
      write('Я занят в субботу.', ["I'm busy on Saturday", 'I am busy on Saturday'], 'I’m busy on Saturday. Busy — «занят».'),
    ],
  },
  {
    id: 'shop', title: 'Сколько это стоит?', icon: 'bag', color: 'peach', time: 8, free: false,
    description: 'Узнай цену, попроси другой размер и оплати покупку.',
    intro: ['How much is this?', 'Сколько это стоит?', 'How much is this? — вопрос о цене одного предмета, который рядом с тобой.'],
    words: [['price', 'цена'], ['size', 'размер'], ['smaller', 'меньше'], ['receipt', 'чек'], ['by card', 'картой'], ['try on', 'примерить']],
    exercises: [
      pairs([['price', 'цена'], ['size', 'размер'], ['receipt', 'чек']], 'Receipt — это чек. Буква p в этом слове не произносится.'),
      listen('It’s fifteen pounds.', ['Это стоит пять фунтов.', 'Это стоит пятьдесят фунтов.', 'Это стоит пятнадцать фунтов.'], 2, 'Fifteen — 15, fifty — 50. Прислушайся к окончанию -teen.'),
      scene('Куртка велика. Попроси размер поменьше.', 'How does it fit?', ['Do you have a smaller size?', 'Can I pay by card?', 'I’ll take it.'], 0, 'Smaller size — размер поменьше.'),
      build('Можно примерить это?', ['on', 'it', 'try', 'Can', 'I', 'do'], [3, 4, 2, 1, 0], 'С местоимением it говорим try it on.'),
      choice('Выбери перевод', ['Можно оплатить картой?', 'Можно вернуть покупку?', 'Можно получить чек?'], 2, 'Can I have a receipt? — вежливая просьба выдать чек.', { quote: 'Can I have a receipt?' }),
      write('Можно заплатить картой?', ['Can I pay by card', 'Can I pay with a card', 'Can I pay with my card'], 'Обычная короткая формулировка — Can I pay by card?'),
    ],
  },
  {
    id: 'train', title: 'Следующая остановка', icon: 'train', color: 'mint', time: 8, free: false,
    description: 'Купи билет и найди свой поезд.',
    intro: ['A ticket to York, please.', 'Билет до Йорка, пожалуйста.', 'Для пункта назначения используют to. Например, a ticket to York.'],
    words: [['ticket', 'билет'], ['platform', 'платформа'], ['return ticket', 'билет туда-обратно'], ['single ticket', 'билет в одну сторону'], ['delayed', 'задерживается'], ['leave', 'отправляться']],
    exercises: [
      pairs([['ticket', 'билет'], ['platform', 'платформа'], ['delayed', 'задерживается']], 'The train is delayed означает, что поезд отправится позже.'),
      scene('Ты едешь в Йорк и вернёшься вечером. Выбери билет.', 'Single or return?', ['A single, please.', 'A return, please.', 'Platform two, please.'], 1, 'Return — билет туда и обратно. Single — в одну сторону.'),
      listen('The train leaves from platform four.', ['Поезд отправляется с четвёртой платформы.', 'Поезд отправляется в четыре часа.', 'Поезд прибывает на первую платформу.'], 0, 'From platform four — «с четвёртой платформы».'),
      build('Во сколько отправляется поезд?', ['does', 'leave', 'time', 'the', 'What', 'train', 'is'], [4, 2, 0, 3, 5, 1], 'После does глагол leave используется без окончания -s.'),
      choice('Что случилось с поездом?', ['Поезд прибыл раньше.', 'Поезд отменили.', 'Поезд опаздывает на десять минут.'], 2, 'Delayed by ten minutes означает задержку на десять минут.', { quote: 'The train is delayed by ten minutes.' }),
      write('Билет до Йорка, пожалуйста.', ['A ticket to York please', 'One ticket to York please'], 'Для просьбы у кассы подойдут A ticket to York, please и One ticket to York, please.'),
    ],
  },
];

const units = ['Первые разговоры', 'Дом и семья', 'Еда и рестораны', 'На свежем воздухе', 'Путешествия', 'На связи', 'Учёба и работа', 'Свободное время'];
const symbols = ['user', 'coffee', 'pin', 'train', 'chat', 'book', 'star'];
const lines = topics.map(row => row.split('|'));
function variants(correct, wrong, position) {
  const options = [...wrong];
  options.splice(position, 0, correct);
  return options;
}
for (const [index, [title, phrase, meaning, partner, alternative, vocabulary, note]] of lines.entries()) {
  const words = vocabulary.split(',').map(pair => pair.split('='));
  const tokens = phrase.replace(/[.,?!]/g, '').split(' ');
  const order = tokens.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const swap = (index + i * 7 + 3) % i;
    [order[i], order[swap]] = [order[swap], order[i]];
  }
  const position = index % 3;
  const other = offset => lines[(index + offset) % lines.length];
  const listenKey = (index + 1) % 3;
  const dialogueKey = (index + 2) % 3;
  const [word, translation] = words[position];
  const review = [
    choice('Что значит это слово?', words.map(pair => pair[1]), position, word + ' — ' + translation, {quote:word}),
    listen(word, words.map(pair => pair[1]), position, word + ' — ' + translation),
    write('Как по-английски «' + translation + '»?', [word], word + ' — ' + translation),
  ][Math.floor(index / 3) % 3];
  const tasks = [
    pairs(words, words.map(pair => pair.join(' — ')).join(' · ')),
    listen(phrase, variants(meaning, [other(1)[2], other(2)[2]], listenKey), listenKey, phrase + ' — ' + meaning),
    scene('Передай смысл фразы «' + meaning + '»', partner, variants(phrase, [alternative, other(6)[1]], dialogueKey), dialogueKey, note),
    build(meaning, order.map(i => tokens[i]), tokens.map((_, i) => order.indexOf(i)), note),
    review,
    write('Вспомни фразу из урока. ' + meaning, [phrase, phrase.replace('cannot', "can't").replace('I am ', "I'm ").replace('It is ', "It's ").replace('I would ', "I'd ")], note),
  ];
  const sequence = [[0, 1, 4, 2, 3, 5], [2, 0, 3, 1, 4, 5], [1, 4, 0, 3, 2, 5]][position];
  course.push({
    id: 'topic-' + (index + 1), title, icon: symbols[Math.floor(index / 6)], color: 'mint',
    time: 5, free: false, description: meaning, intro: [phrase, meaning, note],
    words: [...words, [phrase, meaning]], exercises: sequence.map(i => tasks[i]),
  });
}
course.forEach((lesson, index) => { lesson.unit = units[Math.floor(index / 6)]; });

// Group whole topics so bookmarks, results and lesson IDs survive a curriculum change.
const stages = [
  ['Первые фразы', [0, 9, 11, 10, 13, 1]],
  ['Собираем предложения', [8, 14, 15, 16, 18, 2]],
  ['Вспоминаем слова', [12, 17, 19, 20, 21, 22, 3]],
  ['Слушаем детали', [23, 24, 25, 26, 27, 28, 4]],
  ['Пишем на слух', [29, 30, 31, 32, 33, 5, 42]],
  ['Переводим фразы', [34, 35, 36, 37, 6, 45]],
  ['Используем в разговоре', [38, 39, 40, 41, 46, 47]],
  ['Самостоятельная практика', [7, 43, 44, 48, 49, 50, 51]],
];
const topicNames = [...units, ...conversations.filter((_, i) => i % 9 === 0).map(row => row.split('|')[0])];
const progression = new Map();
stages.forEach(([skill, topics], index) => {
  for (const topic of topics) progression.set(topicNames[topic], { stage: index + 1, skill, rank: progression.size });
});

function arrange(en, ru, seed, note, distractors = []) {
  const words = en.replace(/[.,?!]/g, '').split(' ');
  const positions = [...words, ...distractors].map((_, i) => i);
  for (let j = positions.length - 1; j > 0; j--) {
    const k = (seed + j * 3) % j;
    [positions[k], positions[j]] = [positions[j], positions[k]];
  }
  const bank = [...words, ...distractors];
  return build(ru, positions.map(i => bank[i]), words.map((_, i) => positions.indexOf(i)), note);
}

function gapTask(en, ru, count, seed, audio = false) {
  const words = en.replace(/[.,?!]/g, '').split(' ');
  const length = Math.min(count, words.length - 1);
  const start = seed % (words.length - length + 1);
  const answer = words.splice(start, length, '___').join(' ');
  return {
    ...write(ru, [answer], en + ' — ' + ru), quote: words.join(' '),
    prompt: length === 1 ? 'Вставь слово' : 'Вставь два слова',
    ...(audio ? { audio: en } : {}),
  };
}

for (const [index, lesson] of course.entries()) {
  const { stage } = progression.get(lesson.unit);
  lesson.exercises = lesson.exercises.map(task => {
    if (task.type !== 'write') return task;
    const en = task.key[0];
    if (stage === 1) {
      if (lesson.id === 'hello') return scene('Тебя зовут Алекс. Представься.', 'Hi, what’s your name?', ['See you!', 'I’m Alex.', 'Good morning!'], 1, task.note);
      if (lesson.id === 'cafe') return build('С собой, пожалуйста.', ['please', 'To', 'go', 'here'], [1, 2, 0], task.note);
      return arrange(en, task.cue, index, task.note);
    }
    if (stage === 2 && en.includes(' ')) return gapTask(en, lesson.intro[1], 1, index, en === lesson.intro[0]);
    return task;
  });
}

for (let offset = 0; offset < conversations.length; offset += 9) {
  const [unit, tip] = conversations[offset].split('|');
  const { stage } = progression.get(unit);
  const phrases = conversations.slice(offset + 1, offset + 9).map(line => line.split('='));
  for (const [i, [en, ru]] of phrases.entries()) {
    const nearby = n => phrases[(i + n) % phrases.length];
    const seed = offset / 9 + i;
    const key = seed % 3;
    const reverse = (seed + 1) % 3;
    const phraseNote = en + ' — ' + ru;
    const matching = [nearby(0), nearby(7), nearby(6)];
    const listenTask = listen(en, variants(ru, [nearby(1)[1], nearby(2)[1]], key), key, phraseNote);
    const extra = ['has', 'on', 'will', 'there', 'can'].filter(word => !normalize(en).split(' ').includes(word));
    const assemble = arrange(en, ru, seed, phraseNote, extra.slice(0, Math.min(2, Math.floor((stage - 1) / 2))));
    const translation = choice('Как это сказать по-английски?', variants(nearby(7)[0], [nearby(2)[0], nearby(4)[0]], reverse), reverse, nearby(7).join(' — '), {cue: nearby(7)[1]});
    const compare = pairs(matching, matching.map(row => row.join(' — ')).join(' · '));
    const recall = gapTask(en, ru, stage >= 4 ? 2 : 1, seed, stage === 2 || stage === 4);
    const dictation = { ...write('Запиши фразу из урока.', [en], phraseNote), audio: en, prompt: 'Запиши фразу на слух' };
    const listenAgain = listen(nearby(6)[0], variants(nearby(6)[1], [nearby(5)[1], ru], reverse), reverse, nearby(6).join(' — '));
    const recognise = choice('Выбери перевод', variants(ru, [nearby(3)[1], nearby(4)[1]], reverse), reverse, phraseNote, {quote: en});
    const express = write('Вспомни фразу урока. ' + ru, [en], phraseNote);
    const [prior, meaning] = phrases[Math.max(0, i - 1)];
    const review = i ? write('Повтори предыдущую фразу. ' + meaning, [prior], prior + ' — ' + meaning) : recognise;
    const earlier = phrases[Math.max(0, i - 2)];
    const exercises = [
      [recognise, listenTask, compare, translation, listenAgain, assemble],
      [listenTask, recognise, translation, compare, assemble, recall],
      [compare, listenAgain, translation, assemble, listenTask, recall],
      [listenTask, compare, assemble, gapTask(prior, meaning, 1, seed, true), translation, recall],
      [listenAgain, compare, recall, translation, assemble, dictation],
      [listenTask, translation, recall, assemble, dictation, express],
      [compare, listenAgain, review, assemble, dictation, express],
      [listenAgain, review, i > 1 ? gapTask(earlier[0], earlier[1], 2, seed, true) : assemble, recall,
        i ? { ...dictation, audio: prior, key: [prior], note: prior + ' — ' + meaning } : dictation, express],
    ][stage - 1];
    course.push({
      id: 'speak-' + (offset / 9 * 8 + i + 1), unit, title: ru, icon: symbols[seed % symbols.length],
      description: unit + ' · ' + (i + 1) + ' из 8', color: 'mint', time: 5,
      free: false, words: [nearby(0)], intro: [en, ru, tip], exercises,
    });
  }
}

course.sort((a, b) => progression.get(a.unit).rank - progression.get(b.unit).rank);
for (const lesson of course) {
  const { stage, skill } = progression.get(lesson.unit);
  Object.assign(lesson, {stage, skill});
}

advanced(course, arrange);

export const phrases = [
  ['One step at a time.', 'Шаг за шагом.'],
  ['I’m on my way.', 'Я уже в пути.'],
  ['It’s up to you.', 'Тебе решать.'],
  ['Take your time.', 'Не торопись.'],
  ['Sounds good!', 'Отлично! Договорились.'],
  ['See you around!', 'Ещё увидимся!'],
  ['Let’s give it a try.', 'Давай попробуем.'],
];

export function normalize(text) {
  return typeof text === 'string'
    ? text.toLowerCase().normalize('NFKC').replace(/[’‘]/g, "'").replace(/[.!?,…]/g, '').replace(/\s+/g, ' ').trim()
    : '';
}

export function isCorrect(exercise, answer) {
  switch (exercise.type) {
    case 'build':
      return Array.isArray(answer) && answer.length === exercise.key.length && new Set(answer).size === answer.length &&
        exercise.key.every((item, i) => Number.isInteger(answer[i]) && exercise.options[answer[i]] === exercise.options[item]);
    case 'pairs':
      return Array.isArray(answer) && answer.length === exercise.items.length && answer.every((item, i) => item === i);
    case 'write':
      return exercise.key.some(item => normalize(item) === normalize(answer));
    default:
      return answer === exercise.key;
  }
}

export function solution(exercise) {
  if (exercise.type === 'write') return exercise.key[0];
  if (exercise.type === 'build') return exercise.key.map(i => exercise.options[i]).join(' ');
  if (exercise.type === 'pairs') return exercise.items.map(([en, ru]) => en + ' — ' + ru).join(' · ');
  return exercise.options[exercise.key];
}
