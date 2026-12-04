/** Language chosen in @emigro_ebot. `orig` keeps each announcement as published. */

export type CalendarLang = "orig" | "en" | "ru" | "pt";

export const CALENDAR_LANGS: CalendarLang[] = ["orig", "en", "ru", "pt"];

export const CAL_COOKIE = "emigro_cal_lang";

export type CalendarCity = "porto" | "lisboa";

export const CAL_CITY_COOKIE = "emigro_cal_city";

export function parseCalendarCity(value: string | null | undefined): CalendarCity | null {
  if (value === "porto" || value === "lisboa") return value;
  return null;
}

export function parseCalendarLang(value: string | null | undefined): CalendarLang | null {
  if (value === "orig" || value === "en" || value === "ru" || value === "pt") return value;
  return null;
}

export function calendarLangForRequest(input: {
  inApp: boolean;
  query?: string | null;
  cookie?: string | null;
}): CalendarLang {
  if (!input.inApp) return "ru";
  return parseCalendarLang(input.query) || parseCalendarLang(input.cookie) || "ru";
}

/** Dates and the interface. Original keeps the published wording, so the chrome stays readable in English. */
export function intlLocale(lang: CalendarLang): string {
  if (lang === "pt") return "pt-PT";
  if (lang === "ru") return "ru-RU";
  return "en-GB";
}

export function contentLang(lang: CalendarLang): "en" | "pt" | null {
  if (lang === "en" || lang === "pt") return lang;
  return null;
}

const TAGS: Record<CalendarLang, Record<string, string>> = {
  ru: {
    hike: "поход",
    night: "ночь",
    food: "еда",
    water: "вода",
    family: "семья",
    city: "город",
    culture: "культура",
    sport: "спорт",
    bike: "велосипед",
    wellness: "спокойный день",
    social: "встречи",
    talk: "лекции",
    music: "музыка",
    theatre: "театр",
    cinema: "кино",
    dance: "танец",
    exhibition: "выставка",
    literature: "чтение",
    porto: "Порту",
    lisboa: "Лиссабон",
    braga: "Брага",
    geres: "Жереш",
    norte: "север",
  },
  en: {
    hike: "hike",
    night: "night",
    food: "food",
    water: "water",
    family: "family",
    city: "city",
    culture: "culture",
    sport: "sport",
    bike: "bike",
    wellness: "quiet day",
    social: "meetups",
    talk: "talks",
    music: "music",
    theatre: "theatre",
    cinema: "cinema",
    dance: "dance",
    exhibition: "exhibition",
    literature: "reading",
    porto: "Porto",
    lisboa: "Lisbon",
    braga: "Braga",
    geres: "Gerês",
    norte: "north",
  },
  pt: {
    hike: "caminhada",
    night: "noite",
    food: "comida",
    water: "água",
    family: "família",
    city: "cidade",
    culture: "cultura",
    sport: "desporto",
    bike: "bicicleta",
    wellness: "dia calmo",
    social: "encontros",
    talk: "palestras",
    music: "música",
    theatre: "teatro",
    cinema: "cinema",
    dance: "dança",
    exhibition: "exposição",
    literature: "leitura",
    porto: "Porto",
    lisboa: "Lisboa",
    braga: "Braga",
    geres: "Gerês",
    norte: "norte",
  },
  orig: {},
};

TAGS.orig = TAGS.en;

export function tagLabelFor(tag: string, lang: CalendarLang): string {
  return TAGS[lang][tag] || TAGS.ru[tag] || tag;
}

const SPOKEN: Record<CalendarLang, Record<string, string>> = {
  ru: { pt: "на португальском", en: "на английском", "pt+en": "англ. и порт.", ru: "на русском" },
  en: { pt: "in Portuguese", en: "in English", "pt+en": "EN and PT", ru: "in Russian" },
  pt: { pt: "em português", en: "em inglês", "pt+en": "inglês e português", ru: "em russo" },
  orig: {},
};
SPOKEN.orig = SPOKEN.en;

export function spokenLang(code: string | null | undefined, lang: CalendarLang): string | null {
  if (!code) return null;
  return SPOKEN[lang][code] || null;
}

const LANG_NAME: Record<CalendarLang, Record<string, string>> = {
  ru: { pt: "португальский", en: "английский", "pt+en": "английский и португальский", ru: "русский", missing: "не указан" },
  en: { pt: "Portuguese", en: "English", "pt+en": "English and Portuguese", ru: "Russian", missing: "not listed" },
  pt: { pt: "português", en: "inglês", "pt+en": "inglês e português", ru: "russo", missing: "não indicado" },
  orig: {},
};
LANG_NAME.orig = LANG_NAME.en;

export function languageName(code: string | null | undefined, lang: CalendarLang): string {
  const table = LANG_NAME[lang];
  if (!code) return table.missing;
  return table[code] || table.missing;
}

type Copy = {
  h1: Record<"all" | "porto" | "lisboa", string>;
  lede: Record<"all" | "porto" | "lisboa", string>;
  allDates: string;
  weekend: string;
  questions: string;
  channel: string;
  today: string;
  allDay: string;
  until: string;
  free: string;
  savedOnDevice: (n: number) => string;
  heartHint: string;
  mine: string;
  savedKicker: string;
  emptySaved: string;
  emptyDays: string;
  going: string;
  goingDone: string;
  cantGo: string;
  goingOne: string;
  goingMany: string;
  nobody: string;
  loginHint: string;
  loginError: string;
  saveError: string;
  save: string;
  saved: string;
  unsave: string;
  invite: string;
  inviteAgain: string;
  inviteHint: string;
  inviteSent: string;
  membersEmpty: string;
  membersIn: string;
  peopleOne: string;
  peopleFew: string;
  peopleMany: string;
  back: string;
  when: string;
  where: string;
  language: string;
  price: string;
  host: string;
  atOrganizer: string;
  signup: string;
  ticket: string;
  toCalendar: string;
  map: string;
  openOnMap: string;
  channelPost: string;
  funnelTitle: string;
  funnelBody: string;
  openChat: string;
  pickVisa: string;
  nif: string;
  faq: Array<{ q: string; a: string }>;
};

const RU: Copy = {
  h1: { all: "Календарь Порту и Лиссабона", porto: "Куда пойти в Порту", lisboa: "Афиша Лиссабона" },
  lede: {
    all: "Куда пойти в Порту и Лиссабоне в 2026: походы севера, концерты, ночи, театр и матчи. Час, место и цена на эти выходные. Для тех, кто живёт в Португалии.",
    porto: "Куда пойти в Порту на выходных 2026: концерты, ночи и матчи в городе, походы в Жереше, Браге и на севере. Час, место и цена. Для жизни в Порту и на севере.",
    lisboa: "Афиша Лиссабона 2026: концерты, театр, кино и выставки с часом и местом. Куда пойти сегодня и на ближайшие выходные. Для тех, кто живёт в Лиссабоне.",
  },
  allDates: "Все даты",
  weekend: "Выходные",
  questions: "Вопросы",
  channel: "Три события в день публикуем в",
  today: "сегодня",
  allDay: "весь день",
  until: "до",
  free: "бесплатно",
  savedOnDevice: (n) => `Сохранено на этом устройстве: ${n}`,
  heartHint: "Сердечко сохраняет событие на этом устройстве",
  mine: "Мои",
  savedKicker: "Сохранённые",
  emptySaved: "Здесь пока пусто. Нажмите сердечко у события, и оно появится в этом списке.",
  emptyDays: "На эти дни событий нет. Откройте все даты или уберите фильтр.",
  going: "Я иду",
  goingDone: "Вы идёте",
  cantGo: "Не смогу пойти",
  goingOne: "идёт",
  goingMany: "идут",
  nobody: "Пока никто не отметился. Отметьтесь первым, чтобы другие знали, с кем встретиться.",
  loginHint: "Имя и аватар из Telegram. Отдельный вход не нужен.",
  loginError: "Нажмите здесь — бот пришлёт кнопку, которая вас узнает.",
  saveError: "Не получилось сохранить. Обновите страницу и нажмите ещё раз.",
  save: "В избранное",
  saved: "В избранном",
  unsave: "Убрать из избранного",
  invite: "Позвать друзей",
  inviteAgain: "Позвать ещё",
  inviteHint: "Другу в личку или сразу в общий чат.",
  inviteSent: "Ушло в чат. Можно отправить ещё кому-нибудь.",
  membersEmpty: "Отмечайтесь на событиях, чтобы видеть, кто ещё идёт.",
  membersIn: "в календаре.",
  peopleOne: "человек",
  peopleFew: "человека",
  peopleMany: "человек",
  back: "Календарь",
  when: "Время",
  where: "Место",
  language: "Язык",
  price: "Цена",
  host: "Кто зовёт",
  atOrganizer: "У организатора",
  signup: "Записаться у организатора",
  ticket: "Билет",
  toCalendar: "В календарь",
  map: "Карта",
  openOnMap: "Открыть на карте",
  channelPost: "Пост в канале",
  funnelTitle: "Новенькие в Порту собираются в чате",
  funnelBody: "Там зовут на встречи из календаря и отвечают про NIF, аренду и школы. Если карты ВНЖ ещё нет, подбор визы D8 или D7 займёт пару минут.",
  openChat: "Открыть чат Порту",
  pickVisa: "Подобрать визу",
  nif: "NIF в Порту",
  faq: [
    { q: "Куда пойти в Порту на выходных?", a: "В Порту на эти выходные есть концерты, ночи и матчи с часом и ценой. Походы вынесены на север: Жереш, Брага и окрестности. Отдельный список — на странице Порту." },
    { q: "Где афиша Лиссабона?", a: "Концерты, театр, кино и выставки Лиссабона с часом и местом собраны на странице афиши. Часы, которых не было в карточке, стоят у организатора. Основа списка — Agenda Cultural de Lisboa." },
    { q: "Какие походы есть на севере Португалии?", a: "В календаре походы с часом старта и ценой: Жереш, Пенеда-Жереш, Брага и выезды из Порту. Запись идёт на странице организатора, часто это Gerês Viver Turismo и клубы севера." },
    { q: "Это все события Португалии?", a: "Нет. Здесь Порту, Лиссабон и север: походы, ночи, концерты Casa da Música, афиша Лиссабона и матчи Primeira Liga в этих городах. Алгарве, Мадейра и центр страны в календарь не входят. Закрытые площадки без открытой афиши тоже." },
    { q: "Как не забыть событие?", a: "Сердечко сохраняет его в этом браузере. Кнопка «Мои» показывает только сохранённые. На странице события есть файл для календаря телефона." },
    { q: "Как попасть на событие?", a: "На карточке есть страница организатора: там билет и точное время, если на афише его не было. Карта открывает точку старта или клуб." },
  ],
};

const EN: Copy = {
  h1: { all: "Porto and Lisbon calendar", porto: "What to do in Porto", lisboa: "Lisbon listings" },
  lede: {
    all: "What to do in Porto and Lisbon in 2026: northern hikes, concerts, nights, theatre and matches. Time, place and price this weekend.",
    porto: "Porto this weekend: concerts, nights and matches in the city, hikes in Gerês, Braga and the north. Time, place and price.",
    lisboa: "Lisbon in 2026: concerts, theatre, cinema and exhibitions with a time and a place.",
  },
  allDates: "All dates",
  weekend: "Weekend",
  questions: "Questions",
  channel: "Three events a day go to",
  today: "today",
  allDay: "all day",
  until: "until",
  free: "free",
  savedOnDevice: (n) => `Saved on this device: ${n}`,
  heartHint: "The heart saves an event on this device",
  mine: "Mine",
  savedKicker: "Saved",
  emptySaved: "Nothing here yet. Tap the heart on an event and it will show up in this list.",
  emptyDays: "Nothing on these days. Open all dates or clear the filter.",
  going: "I'm going",
  goingDone: "You're going",
  cantGo: "I can't make it",
  goingOne: "is going",
  goingMany: "are going",
  nobody: "No one has marked this yet. Be the first so others know who they'll meet.",
  loginHint: "Your name and photo come from Telegram. No separate sign-in.",
  loginError: "Tap here. The bot will send a button that recognises you.",
  saveError: "Couldn't save that. Refresh the page and tap again.",
  save: "Save",
  saved: "Saved",
  unsave: "Remove from saved",
  invite: "Invite friends",
  inviteAgain: "Invite more",
  inviteHint: "A friend in a private chat, or a group.",
  inviteSent: "Sent. You can send it to someone else.",
  membersEmpty: "Mark the events you're going to, so you can see who else is.",
  membersIn: "in the calendar.",
  peopleOne: "person",
  peopleFew: "people",
  peopleMany: "people",
  back: "Calendar",
  when: "Time",
  where: "Place",
  language: "Language",
  price: "Price",
  host: "Host",
  atOrganizer: "Ask the organiser",
  signup: "Sign up with the organiser",
  ticket: "Ticket",
  toCalendar: "Add to calendar",
  map: "Map",
  openOnMap: "Open in Maps",
  channelPost: "Channel post",
  funnelTitle: "New in Porto, the chat is where people meet",
  funnelBody: "People post the meetups from this calendar and answer questions about NIF, rent and schools. If you don't have a residence card yet, a D8 or D7 check takes a couple of minutes.",
  openChat: "Open the Porto chat",
  pickVisa: "Check a visa",
  nif: "NIF in Porto",
  faq: [
    { q: "What is on in Porto this weekend?", a: "Porto has concerts, nights and matches with a time and a price. Hikes are north: Gerês, Braga and around. The Porto page lists them on their own." },
    { q: "Where is the Lisbon listing?", a: "Lisbon concerts, theatre, cinema and exhibitions, with time and place, are on the Lisbon page. A time missing from the card is on the organiser's page. The list is based on Agenda Cultural de Lisboa." },
    { q: "Which hikes are in the north?", a: "The calendar has hikes with a start time and a price: Gerês, Peneda-Gerês, Braga and trips out of Porto. You sign up on the organiser's page, often Gerês Viver Turismo and northern clubs." },
    { q: "Is this every event in Portugal?", a: "No. This is Porto, Lisbon and the north: hikes, nights, Casa da Música, the Lisbon listing and Primeira Liga matches in these cities. The Algarve, Madeira and the centre of the country are not in the calendar. Neither are closed venues with no public listing." },
    { q: "How do I remember an event?", a: "The heart saves it in this browser. Mine shows only saved events. The event page has a file for the phone calendar." },
    { q: "How do I get in?", a: "The card links to the organiser: the ticket and the exact time, if the listing didn't have one. The map opens the start point or the venue." },
  ],
};

const PT: Copy = {
  h1: { all: "Calendário do Porto e de Lisboa", porto: "O que fazer no Porto", lisboa: "Agenda de Lisboa" },
  lede: {
    all: "O que fazer no Porto e em Lisboa em 2026: caminhadas no norte, concertos, noites, teatro e jogos. Hora, lugar e preço neste fim de semana.",
    porto: "Porto neste fim de semana: concertos, noites e jogos na cidade, caminhadas no Gerês, em Braga e no norte. Hora, lugar e preço.",
    lisboa: "Lisboa em 2026: concertos, teatro, cinema e exposições com hora e lugar.",
  },
  allDates: "Todas as datas",
  weekend: "Fim de semana",
  questions: "Perguntas",
  channel: "Três eventos por dia vão para",
  today: "hoje",
  allDay: "o dia todo",
  until: "até",
  free: "grátis",
  savedOnDevice: (n) => `Guardados neste aparelho: ${n}`,
  heartHint: "O coração guarda o evento neste aparelho",
  mine: "Meus",
  savedKicker: "Guardados",
  emptySaved: "Ainda não há nada. Toque no coração de um evento e ele aparece nesta lista.",
  emptyDays: "Não há eventos nestes dias. Abra todas as datas ou tire o filtro.",
  going: "Eu vou",
  goingDone: "Você vai",
  cantGo: "Já não posso ir",
  goingOne: "vai",
  goingMany: "vão",
  nobody: "Ainda ninguém marcou. Seja o primeiro, para os outros saberem com quem se encontram.",
  loginHint: "O nome e a foto vêm do Telegram. Não há outro início de sessão.",
  loginError: "Toque aqui. O bot envia um botão que o reconhece.",
  saveError: "Não foi possível guardar. Atualize a página e toque outra vez.",
  save: "Guardar",
  saved: "Guardado",
  unsave: "Tirar dos guardados",
  invite: "Chamar amigos",
  inviteAgain: "Chamar mais",
  inviteHint: "A um amigo em privado, ou a um grupo.",
  inviteSent: "Enviado. Pode mandar a mais alguém.",
  membersEmpty: "Marque os eventos a que vai, para ver quem mais vai.",
  membersIn: "no calendário.",
  peopleOne: "pessoa",
  peopleFew: "pessoas",
  peopleMany: "pessoas",
  back: "Calendário",
  when: "Hora",
  where: "Lugar",
  language: "Língua",
  price: "Preço",
  host: "Quem organiza",
  atOrganizer: "No organizador",
  signup: "Inscrever-se com o organizador",
  ticket: "Bilhete",
  toCalendar: "No calendário",
  map: "Mapa",
  openOnMap: "Abrir no mapa",
  channelPost: "Publicação no canal",
  funnelTitle: "Quem chegou ao Porto junta-se no chat",
  funnelBody: "Lá chamam para os encontros deste calendário e respondem sobre NIF, renda e escolas. Sem cartão de residência, a escolha entre D8 e D7 leva uns minutos.",
  openChat: "Abrir o chat do Porto",
  pickVisa: "Ver o visto",
  nif: "NIF no Porto",
  faq: [
    { q: "O que há no Porto neste fim de semana?", a: "No Porto há concertos, noites e jogos com hora e preço. As caminhadas ficam no norte: Gerês, Braga e arredores. A página do Porto lista-as à parte." },
    { q: "Onde está a agenda de Lisboa?", a: "Concertos, teatro, cinema e exposições de Lisboa, com hora e lugar, estão na página da agenda. Uma hora que não vinha no cartão está na página do organizador. A base é a Agenda Cultural de Lisboa." },
    { q: "Que caminhadas há no norte?", a: "O calendário tem caminhadas com hora de saída e preço: Gerês, Peneda-Gerês, Braga e saídas do Porto. A inscrição é na página do organizador, muitas vezes Gerês Viver Turismo e clubes do norte." },
    { q: "Isto são todos os eventos de Portugal?", a: "Não. Aqui é Porto, Lisboa e o norte: caminhadas, noites, Casa da Música, a agenda de Lisboa e jogos da Primeira Liga nestas cidades. Algarve, Madeira e o centro do país não entram. Também não entram salas fechadas sem agenda pública." },
    { q: "Como não me esqueço de um evento?", a: "O coração guarda-o neste browser. Meus mostra só os guardados. Na página do evento há um ficheiro para o calendário do telefone." },
    { q: "Como entro?", a: "O cartão liga à página do organizador: o bilhete e a hora exacta, se a agenda não a tinha. O mapa abre o ponto de encontro ou a sala." },
  ],
};

const COPY: Record<CalendarLang, Copy> = { ru: RU, en: EN, pt: PT, orig: EN };

export function calendarCopy(lang: CalendarLang): Copy {
  return COPY[lang];
}

export function writeCalendarLangCookie(lang: CalendarLang): void {
  document.cookie = `${CAL_COOKIE}=${lang}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function readCalendarLangCookie(): CalendarLang | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CAL_COOKIE}=([^;]+)`));
  return parseCalendarLang(match?.[1] ? decodeURIComponent(match[1]) : null);
}

export function writeCalendarCityCookie(city: CalendarCity): void {
  document.cookie = `${CAL_CITY_COOKIE}=${city}; Path=/; Max-Age=31536000; SameSite=Lax`;
}

export function readCalendarCityCookie(): CalendarCity | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CAL_CITY_COOKIE}=([^;]+)`));
  return parseCalendarCity(match?.[1] ? decodeURIComponent(match[1]) : null);
}
