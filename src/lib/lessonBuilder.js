import { LETTERS, WORDS, HARAKAT, SENTENCES, getLetter } from "@/data/curriculum";
import { shuffle, sample, pickRandom } from "@/lib/random";

const letterOption = (l) => ({ value: l.char, label: l.char });

export function letterPractice(letter) {
  const similar = letter.similar
    .map((ch) => LETTERS.find((l) => l.char === ch))
    .filter(Boolean);
  const distractors = [...similar, ...sample(LETTERS.filter((l) => l.id !== letter.id), 4)].slice(0, 3);
  const wordOptions = sample(WORDS.filter((w) => w.text !== letter.word), 2);
  const emojiOptions = sample(WORDS.filter((w) => w.emoji !== letter.emoji), 2);

  return [
    {
      id: "find",
      prompt: `أَيْنَ حَرْفُ ${letter.name}؟`,
      options: shuffle([letterOption(letter), ...distractors.map(letterOption)]),
      answer: letter.char,
      big: true,
    },
    {
      id: "word",
      prompt: `أَيُّ كَلِمَةٍ تَبْدَأُ بِحَرْفِ ${letter.name}؟`,
      options: shuffle([
        { value: letter.word, label: `${letter.emoji} ${letter.word}` },
        ...wordOptions.map((w) => ({ value: w.text, label: `${w.emoji} ${w.text}` })),
      ]),
      answer: letter.word,
    },
    {
      id: "sound",
      prompt: "اسْتَمِعْ ثُمَّ اخْتَرِ الحَرْفَ الصَّحِيح",
      speak: letter.sound,
      options: shuffle([letterOption(letter), ...distractors.map(letterOption)]),
      answer: letter.char,
      big: true,
    },
    {
      id: "emoji",
      prompt: `أَيُّ صُورَةٍ تَبْدَأُ بِحَرْفِ ${letter.name}؟`,
      options: shuffle([
        { value: letter.emoji, label: letter.emoji },
        ...emojiOptions.map((w) => ({ value: w.emoji, label: w.emoji })),
      ]),
      answer: letter.emoji,
      big: true,
    },
  ];
}

export function letterQuiz(letter) {
  return sample(letterPractice(letter), 3);
}

export function syllableQuestions(count = 6) {
  return Array.from({ length: count }, () => {
    const letter = pickRandom(LETTERS);
    const base = letter.id === "alif" ? "أ" : letter.char;
    const target = pickRandom([`${base}َ`, `${base}ُ`, `${base}ِ`]);
    const others = LETTERS.filter((l) => l.id !== letter.id).slice(0, 2).map((l) => {
      const b = l.id === "alif" ? "أ" : l.char;
      return `${b}${target.slice(-1)}`;
    });
    return {
      id: `syl-${letter.id}-${target}`,
      prompt: "اسْتَمِعْ إِلَى المَقْطَعِ ثُمَّ اخْتَرْهُ",
      speak: target,
      options: shuffle([{ value: target, label: target }, ...others.map((v) => ({ value: v, label: v }))]),
      answer: target,
      big: true,
    };
  });
}

export function wordQuestions(count = 6) {
  return sample(WORDS, count).map((word) => {
    const distractors = sample(WORDS.filter((w) => w.id !== word.id), 2);
    return {
      id: `word-${word.id}`,
      prompt: "أَيُّ كَلِمَةٍ تَدُلُّ عَلَى الصُّورَة؟",
      display: word.emoji,
      options: shuffle([
        { value: word.text, label: word.text },
        ...distractors.map((w) => ({ value: w.text, label: w.text })),
      ]),
      answer: word.text,
    };
  });
}

export function sentenceQuestions() {
  return SENTENCES.map((s) => ({
    id: `sent-${s.id}`,
    prompt: s.text,
    display: s.emoji,
    speak: s.text,
    options: shuffle(s.options.map((o, i) => ({ value: `${s.id}-${i}`, label: o }))),
    answer: `${s.id}-${s.answer}`,
  }));
}

export function harakaQuestions(count = 6) {
  return Array.from({ length: count }, () => {
    const h = pickRandom(HARAKAT);
    const others = sample(HARAKAT.filter((x) => x.id !== h.id), 2);
    return {
      id: `haraka-${h.id}`,
      prompt: "أَيُّ الشَّكْلِ يُطَابِقُ الحَرَكَة؟",
      speak: h.sound,
      options: shuffle([h, ...others].map((x) => ({ value: x.example, label: x.example }))),
      answer: h.example,
      big: true,
    };
  });
}

export function buildTest({ progress, kind = "letters", count = 6 }) {
  if (kind === "syllables") return syllableQuestions(count);
  if (kind === "words") return wordQuestions(count);
  if (kind === "harakat") return harakaQuestions(count);

  const mastered = LETTERS.filter((l) => progress?.letters?.[l.id]?.mastered);
  const pool = mastered.length >= 4 ? mastered : LETTERS.slice(0, 10);
  const letters = sample(pool, Math.min(3, pool.length));
  const questions = [];
  letters.forEach((letter) => {
    questions.push(...sample(letterPractice(letter), 2));
  });
  return sample(questions, count);
}

export const nextLetterId = (id) => {
  const idx = LETTERS.findIndex((l) => l.id === id);
  if (idx === -1 || idx === LETTERS.length - 1) return null;
  return LETTERS[idx + 1].id;
};

export const previousLetterId = (id) => {
  const idx = LETTERS.findIndex((l) => l.id === id);
  if (idx <= 0) return null;
  return LETTERS[idx - 1].id;
};

export { getLetter };