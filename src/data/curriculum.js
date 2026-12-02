/* منهج «حروف عبد المهيمن» — محتوى تعليمي مضمّن في التطبيق ليعمل دون إنترنت */

export const LETTERS = [
  { id: "alif", char: "ا", name: "أَلِف", sound: "أَ", forms: { isolated: "ا", initial: "ا", medial: "ـا", final: "ـا" }, word: "أَسَد", emoji: "🦁", similar: ["ل", "د"] },
  { id: "ba", char: "ب", name: "بَاء", sound: "بَ", forms: { isolated: "ب", initial: "بـ", medial: "ـبـ", final: "ـب" }, word: "بَطَّة", emoji: "🦆", similar: ["ت", "ث", "ن"] },
  { id: "ta", char: "ت", name: "تَاء", sound: "تَ", forms: { isolated: "ت", initial: "تـ", medial: "ـتـ", final: "ـت" }, word: "تُفَّاحَة", emoji: "🍎", similar: ["ب", "ث", "ن"] },
  { id: "tha", char: "ث", name: "ثَاء", sound: "ثَ", forms: { isolated: "ث", initial: "ثـ", medial: "ـثـ", final: "ـث" }, word: "ثَعْلَب", emoji: "🦊", similar: ["ب", "ت", "ن"] },
  { id: "jim", char: "ج", name: "جِيم", sound: "جَ", forms: { isolated: "ج", initial: "جـ", medial: "ـجـ", final: "ـج" }, word: "جَمَل", emoji: "🐪", similar: ["ح", "خ"] },
  { id: "hha", char: "ح", name: "حَاء", sound: "حَ", forms: { isolated: "ح", initial: "حـ", medial: "ـحـ", final: "ـح" }, word: "حِصَان", emoji: "🐴", similar: ["ج", "خ"] },
  { id: "kha", char: "خ", name: "خَاء", sound: "خَ", forms: { isolated: "خ", initial: "خـ", medial: "ـخـ", final: "ـخ" }, word: "خُبْز", emoji: "🍞", similar: ["ج", "ح"] },
  { id: "dal", char: "د", name: "دَال", sound: "دَ", forms: { isolated: "د", initial: "د", medial: "ـد", final: "ـد" }, word: "دُبّ", emoji: "🐻", similar: ["ذ", "ر"] },
  { id: "dhal", char: "ذ", name: "ذَال", sound: "ذَ", forms: { isolated: "ذ", initial: "ذ", medial: "ـذ", final: "ـذ" }, word: "ذِئْب", emoji: "🐺", similar: ["د", "ز"] },
  { id: "ra", char: "ر", name: "رَاء", sound: "رَ", forms: { isolated: "ر", initial: "ر", medial: "ـر", final: "ـر" }, word: "رَجُل", emoji: "🧍", similar: ["ز", "د"] },
  { id: "zay", char: "ز", name: "زَاي", sound: "زَ", forms: { isolated: "ز", initial: "ز", medial: "ـز", final: "ـز" }, word: "زَرَافَة", emoji: "🦒", similar: ["ر", "ذ"] },
  { id: "sin", char: "س", name: "سِين", sound: "سَ", forms: { isolated: "س", initial: "سـ", medial: "ـسـ", final: "ـس" }, word: "سَمَكَة", emoji: "🐟", similar: ["ش", "ص"] },
  { id: "shin", char: "ش", name: "شِين", sound: "شَ", forms: { isolated: "ش", initial: "شـ", medial: "ـشـ", final: "ـش" }, word: "شَمْس", emoji: "☀️", similar: ["س", "ص"] },
  { id: "sad", char: "ص", name: "صَاد", sound: "صَ", forms: { isolated: "ص", initial: "صـ", medial: "ـصـ", final: "ـص" }, word: "صَقْر", emoji: "🦅", similar: ["ض", "س"] },
  { id: "dad", char: "ض", name: "ضَاد", sound: "ضَ", forms: { isolated: "ض", initial: "ضـ", medial: "ـضـ", final: "ـض" }, word: "ضِفْدَع", emoji: "🐸", similar: ["ص", "ط"] },
  { id: "taa", char: "ط", name: "طَاء", sound: "طَ", forms: { isolated: "ط", initial: "طـ", medial: "ـطـ", final: "ـط" }, word: "طَائِرَة", emoji: "✈️", similar: ["ظ", "ض"] },
  { id: "zaa", char: "ظ", name: "ظَاء", sound: "ظَ", forms: { isolated: "ظ", initial: "ظـ", medial: "ـظـ", final: "ـظ" }, word: "ظَرْف", emoji: "✉️", similar: ["ط", "ض"] },
  { id: "ayn", char: "ع", name: "عَيْن", sound: "عَ", forms: { isolated: "ع", initial: "عـ", medial: "ـعـ", final: "ـع" }, word: "عَيْن", emoji: "👁️", similar: ["غ", "ح"] },
  { id: "ghayn", char: "غ", name: "غَيْن", sound: "غَ", forms: { isolated: "غ", initial: "غـ", medial: "ـغـ", final: "ـغ" }, word: "غَزَال", emoji: "🦌", similar: ["ع", "ف"] },
  { id: "fa", char: "ف", name: "فَاء", sound: "فَ", forms: { isolated: "ف", initial: "فـ", medial: "ـفـ", final: "ـف" }, word: "فِيل", emoji: "🐘", similar: ["ق", "غ"] },
  { id: "qaf", char: "ق", name: "قَاف", sound: "قَ", forms: { isolated: "ق", initial: "قـ", medial: "ـقـ", final: "ـق" }, word: "قَمَر", emoji: "🌙", similar: ["ف", "ك"] },
  { id: "kaf", char: "ك", name: "كَاف", sound: "كَ", forms: { isolated: "ك", initial: "كـ", medial: "ـكـ", final: "ـك" }, word: "كِتَاب", emoji: "📖", similar: ["ق", "ل"] },
  { id: "lam", char: "ل", name: "لَام", sound: "لَ", forms: { isolated: "ل", initial: "لـ", medial: "ـلـ", final: "ـل" }, word: "لَيْمُون", emoji: "🍋", similar: ["أ", "ك"] },
  { id: "mim", char: "م", name: "مِيم", sound: "مَ", forms: { isolated: "م", initial: "مـ", medial: "ـمـ", final: "ـم" }, word: "مَوْز", emoji: "🍌", similar: ["ن", "و"] },
  { id: "nun", char: "ن", name: "نُون", sound: "نَ", forms: { isolated: "ن", initial: "نـ", medial: "ـنـ", final: "ـن" }, word: "نَجْمَة", emoji: "⭐", similar: ["ب", "ت"] },
  { id: "ha", char: "ه", name: "هَاء", sound: "هَ", forms: { isolated: "ه", initial: "هـ", medial: "ـهـ", final: "ـه" }, word: "هَدِيَّة", emoji: "🎁", similar: ["ح", "ع"] },
  { id: "waw", char: "و", name: "وَاو", sound: "وَ", forms: { isolated: "و", initial: "و", medial: "ـو", final: "ـو" }, word: "وَرْدَة", emoji: "🌹", similar: ["ر", "ي"] },
  { id: "ya", char: "ي", name: "يَاء", sound: "يَ", forms: { isolated: "ي", initial: "يـ", medial: "ـيـ", final: "ـي" }, word: "يَد", emoji: "✋", similar: ["ب", "ن"] },
];

export const FORM_LABELS = [
  { key: "isolated", label: "منفردا" },
  { key: "initial", label: "في البداية" },
  { key: "medial", label: "في الوسط" },
  { key: "final", label: "في النهاية" },
];

export const getLetter = (id) => LETTERS.find((l) => l.id === id);

export const HARAKAT = [
  { id: "fatha", name: "الفَتْحَة", mark: "َ", example: "بَ", note: "شَرْطَة صَغِيرَة فَوْق الحَرْف", sound: "بَ" },
  { id: "damma", name: "الضَّمَّة", mark: "ُ", example: "بُ", note: "وَاو صَغِيرَة فَوْق الحَرْف", sound: "بُ" },
  { id: "kasra", name: "الكَسْرَة", mark: "ِ", example: "بِ", note: "شَرْطَة صَغِيرَة تَحْت الحَرْف", sound: "بِ" },
  { id: "sukun", name: "السُّكُون", mark: "ْ", example: "بْ", note: "دَائِرَة صَغِيرَة فَوْق الحَرْف", sound: "بْ" },
  { id: "shadda", name: "الشَّدَّة", mark: "ّ", example: "بَّ", note: "تَضْعِيف الحَرْف", sound: "بَّ" },
  { id: "tanween-fath", name: "تَنْوِين الفَتْح", mark: "ً", example: "بًا", note: "فَتْحَتَان فَوْق الحَرْف", sound: "بًا" },
  { id: "tanween-damm", name: "تَنْوِين الضَّم", mark: "ٌ", example: "بٌ", note: "ضَمَّتَان فَوْق الحَرْف", sound: "بٌ" },
  { id: "tanween-kasr", name: "تَنْوِين الكَسْر", mark: "ٍ", example: "بٍ", note: "كَسْرَتَان تَحْت الحَرْف", sound: "بٍ" },
  { id: "madd-alif", name: "المَدّ بالأَلِف", mark: "َا", example: "بَا", note: "أَلِف بَعْد الفَتْحَة", sound: "بَا" },
  { id: "madd-waw", name: "المَدّ بالوَاو", mark: "ُو", example: "بُو", note: "وَاو بَعْد الضَّمَّة", sound: "بُو" },
  { id: "madd-ya", name: "المَدّ باليَاء", mark: "ِي", example: "بِي", note: "يَاء بَعْد الكَسْرَة", sound: "بِي" },
];

export const SYLLABLES = LETTERS.map((l) => {
  const base = l.id === "alif" ? "أ" : l.char;
  return { id: l.id, base, items: [`${base}َ`, `${base}ُ`, `${base}ِ`] };
});

export const WORDS = [
  { id: "w1", text: "أَب", emoji: "👨", size: 2, parts: ["أَ", "ب"] },
  { id: "w2", text: "أُمّ", emoji: "👩", size: 2, parts: ["أُ", "مّ"] },
  { id: "w3", text: "يَد", emoji: "✋", size: 2, parts: ["يَ", "د"] },
  { id: "w4", text: "دُبّ", emoji: "🐻", size: 2, parts: ["دُ", "بّ"] },
  { id: "w5", text: "بَاب", emoji: "🚪", size: 3, parts: ["بَ", "ا", "ب"] },
  { id: "w6", text: "قَمَر", emoji: "🌙", size: 3, parts: ["قَ", "مَ", "ر"] },
  { id: "w7", text: "شَمْس", emoji: "☀️", size: 3, parts: ["شَ", "مْ", "س"] },
  { id: "w8", text: "سَمَك", emoji: "🐟", size: 3, parts: ["سَ", "مَ", "ك"] },
  { id: "w9", text: "قَلَم", emoji: "✏️", size: 3, parts: ["قَ", "لَ", "م"] },
  { id: "w10", text: "زَهْرَة", emoji: "🌸", size: 3, parts: ["زَهْ", "رَ", "ة"] },
  { id: "w11", text: "كِتَاب", emoji: "📖", size: 4, parts: ["كِ", "تَا", "ب"] },
  { id: "w12", text: "مِفْتَاح", emoji: "🔑", size: 4, parts: ["مِ", "فْ", "تَا", "ح"] },
  { id: "w13", text: "حَقِيبَة", emoji: "🎒", size: 4, parts: ["حَ", "قِي", "بَ", "ة"] },
  { id: "w14", text: "بُرْتُقَال", emoji: "🍊", size: 4, parts: ["بُرْ", "تُ", "قَا", "ل"] },
  { id: "w15", text: "عُصْفُور", emoji: "🐦", size: 3, parts: ["عُصْ", "فُو", "ر"] },
  { id: "w16", text: "مَدْرَسَة", emoji: "🏫", size: 5, parts: ["مَ", "دْ", "رَ", "سَ", "ة"] },
];

export const WORD_SIZES = [2, 3, 4, 5];

export const SENTENCES = [
  { id: "s1", text: "الوَلَدُ يَقْرَأُ الكِتَابَ.", emoji: "👦", question: "مَاذَا يَقْرَأُ الوَلَد؟", options: ["الكِتَاب", "البَاب", "التُّفَّاحَة"], answer: 0 },
  { id: "s2", text: "البِنْتُ تَشْرَبُ الحَلِيبَ.", emoji: "👧", question: "مَاذَا تَشْرَبُ البِنْت؟", options: ["الحَلِيب", "المَاء", "العَصِير"], answer: 0 },
  { id: "s3", text: "القِطُّ يَنَامُ عَلَى السَّرِيرِ.", emoji: "🐱", question: "أَيْنَ يَنَامُ القِطّ؟", options: ["عَلَى السَّرِير", "فِي الحَدِيقَة", "تَحْتَ الطَّاوِلَة"], answer: 0 },
  { id: "s4", text: "الشَّمْسُ تُشْرِقُ فِي الصَّبَاحِ.", emoji: "🌅", question: "مَتَى تُشْرِقُ الشَّمْس؟", options: ["فِي الصَّبَاح", "فِي اللَّيْل", "فِي المَسَاء"], answer: 0 },
  { id: "s5", text: "أُمِّي تُعِدُّ الطَّعَامَ فِي المَطْبَخِ.", emoji: "👩‍🍳", question: "أَيْنَ تُعِدُّ الأُمُّ الطَّعَام؟", options: ["فِي المَطْبَخ", "فِي الحَدِيقَة", "فِي الغُرْفَة"], answer: 0 },
  { id: "s6", text: "الطَّائِرُ يُغَرِّدُ عَلَى الشَّجَرَةِ.", emoji: "🐦", question: "أَيْنَ يُغَرِّدُ الطَّائِر؟", options: ["عَلَى الشَّجَرَة", "فِي البَحْر", "فَوْقَ الجَبَل"], answer: 0 },
];

export const STORIES = [
  {
    id: "st1",
    title: "النَّجْمَةُ الصَّغِيرَة",
    emoji: "⭐",
    level: "سهلة",
    pages: [
      { text: "فِي السَّمَاءِ نَجْمَةٌ صَغِيرَةٌ تُحِبُّ أَنْ تَلْعَبَ.", emoji: "🌌" },
      { text: "قَالَتِ النَّجْمَةُ: أَنَا صَغِيرَةٌ، لَكِنِّي أُضِيءُ.", emoji: "✨" },
      { text: "سَأَلَهَا القَمَرُ: لِمَاذَا تَبْتَسِمِينَ؟", emoji: "🌙" },
      { text: "قَالَتْ: لِأَنِّي أُسَاعِدُ الأَطْفَالَ عَلَى النَّوْمِ.", emoji: "😴" },
    ],
    questions: [
      { q: "أَيْنَ تَعِيشُ النَّجْمَة؟", options: ["فِي السَّمَاء", "فِي البَحْر", "فِي الغَابَة"], answer: 0 },
      { q: "لِمَاذَا تَبْتَسِمُ النَّجْمَة؟", options: ["لِأَنَّهَا تُسَاعِدُ الأَطْفَال", "لِأَنَّهَا جَائِعَة", "لِأَنَّهَا نَائِمَة"], answer: 0 },
    ],
  },
  {
    id: "st2",
    title: "قِطٌّ ذَكِيّ",
    emoji: "🐱",
    level: "سهلة",
    pages: [
      { text: "كَانَ قِطٌّ صَغِيرٌ اسْمُهُ مِشْمِش.", emoji: "🐱" },
      { text: "رَأَى سَمَكَةً فِي الوِعَاءِ، فَحَاوَلَ أَنْ يَصِلَ إِلَيْهَا.", emoji: "🐟" },
      { text: "قَفَزَ عَلَى الكُرْسِيِّ، ثُمَّ عَلَى الطَّاوِلَةِ.", emoji: "🪑" },
      { text: "أَخَذَ السَّمَكَةَ، وَنَامَ سَعِيدًا.", emoji: "😸" },
    ],
    questions: [
      { q: "مَا اسْمُ القِطّ؟", options: ["مِشْمِش", "بَسْبُوس", "نُمُور"], answer: 0 },
      { q: "مَاذَا أَخَذَ القِطّ؟", options: ["السَّمَكَة", "الحَلِيب", "الخُبْز"], answer: 0 },
    ],
  },
  {
    id: "st3",
    title: "أَحْمَدُ وَالحَدِيقَة",
    emoji: "🌳",
    level: "متوسطة",
    pages: [
      { text: "ذَهَبَ أَحْمَدُ إِلَى الحَدِيقَةِ مَعَ أُمِّهِ.", emoji: "🌳" },
      { text: "رَأَى فَرَاشَةً مُلَوَّنَةً عَلَى الزَّهْرَةِ.", emoji: "🦋" },
      { text: "قَالَ: لَنْ أَقْطِفَ الزَّهْرَةَ، الفَرَاشَةُ تُحِبُّهَا.", emoji: "🌸" },
      { text: "عَادَ إِلَى البَيْتِ فَرِحًا، وَحَكَى لِأَبِيهِ.", emoji: "🏠" },
    ],
    questions: [
      { q: "مَعَ مَنْ ذَهَبَ أَحْمَد؟", options: ["مَعَ أُمِّه", "مَعَ أَبِيه", "مَعَ أَخِيه"], answer: 0 },
      { q: "لِمَاذَا لَمْ يَقْطِفِ الزَّهْرَة؟", options: ["لِأَنَّ الفَرَاشَةَ تُحِبُّهَا", "لِأَنَّهُ تَعِب", "لِأَنَّهَا بَعِيدَة"], answer: 0 },
    ],
  },
  {
    id: "st4",
    title: "العُصْفُورُ الجَرِيء",
    emoji: "🐦",
    level: "متوسطة",
    pages: [
      { text: "عُصْفُورٌ صَغِيرٌ يَسْكُنُ فَوْقَ الشَّجَرَةِ.", emoji: "🌳" },
      { text: "فِي الصَّبَاحِ يُغَرِّدُ بِصَوْتٍ جَمِيلٍ.", emoji: "🎵" },
      { text: "قَالَتْ لَهُ أُمُّهُ: صَوْتُكَ يُفَرِّحُ الجَمِيعَ.", emoji: "🐦" },
      { text: "طَارَ عَالِيًا وَهُوَ يَقُولُ: أَنَا سَعِيدٌ!", emoji: "☁️" },
    ],
    questions: [
      { q: "أَيْنَ يَسْكُنُ العُصْفُور؟", options: ["فَوْقَ الشَّجَرَة", "فِي الكَهْف", "فِي البَحْر"], answer: 0 },
      { q: "مَتَى يُغَرِّد؟", options: ["فِي الصَّبَاح", "فِي اللَّيْل", "فِي الشِّتَاء"], answer: 0 },
    ],
  },
];

export const GAMES = [
  { id: "hunt", title: "صيد الحروف", emoji: "🎯", desc: "اختر الحرف المطلوب بين الحروف.", color: "sky" },
  { id: "balloons", title: "البالونات", emoji: "🎈", desc: "فرقع البالون الذي يحمل الحرف الصحيح.", color: "rose" },
  { id: "match", title: "الحرف والصورة", emoji: "🖼️", desc: "طابق الحرف مع الصورة التي تبدأ به.", color: "mint" },
  { id: "build", title: "تركيب الكلمات", emoji: "🧩", desc: "رتب الحروف لتكوين الكلمة.", color: "gold" },
  { id: "missing", title: "الكلمة الناقصة", emoji: "❓", desc: "اختر الحرف المفقود في الكلمة.", color: "lavender" },
  { id: "memory", title: "الذاكرة", emoji: "🃏", desc: "اعثر على البطاقات المتشابهة.", color: "sky" },
  { id: "listen", title: "استمع واختر", emoji: "👂", desc: "اسمع الحرف ثم اختر شكله.", color: "mint" },
  { id: "visual", title: "التمييز البصري", emoji: "👀", desc: "ميّز الحروف المتشابهة مثل ب ت ث.", color: "gold" },
  { id: "order", title: "ترتيب الجمل", emoji: "🔤", desc: "رتب الكلمات لتكوين جملة صحيحة.", color: "lavender" },
  { id: "reading", title: "تحدي القراءة", emoji: "📣", desc: "اقرأ الكلمات بصوتك وسجّل نفسك.", color: "rose" },
];

export const getGame = (id) => GAMES.find((g) => g.id === id);