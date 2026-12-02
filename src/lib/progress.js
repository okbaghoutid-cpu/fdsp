import { LETTERS, WORDS, STORIES, GAMES } from "@/data/curriculum";
import { emptyProgress, lastNDays, dateKey } from "@/lib/storage";

export const letterStatus = (progress, id) => {
  const entry = (progress?.letters || {})[id];
  if (!entry) return "new";
  if (entry.mastered) return "mastered";
  return "learning";
};

export const masteredLetters = (progress) =>
  LETTERS.filter((l) => (progress?.letters?.[l.id]?.mastered ? true : false));

export const masteredCount = (progress) => masteredLetters(progress).length;

export const lettersForReview = (progress) =>
  LETTERS.filter((l) => {
    const entry = progress?.letters?.[l.id];
    return entry && !entry.mastered && entry.wrong > 0;
  });

export const lessonsDone = (progress) => Object.values(progress?.lessons || {}).filter((l) => l.done).length;

export const weekLessons = (progress) => {
  const since = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return Object.values(progress?.lessons || {}).filter(
    (lesson) => lesson?.done && new Date(lesson.date).getTime() >= since,
  ).length;
};

export const levelInfo = (progress) => {
  const mastered = masteredCount(progress);
  const level = Math.floor(mastered / 4) + 1;
  const inLevel = mastered % 4;
  return { level, mastered, inLevel, percent: Math.round((inLevel / 4) * 100) };
};

export const BADGES = [
  { id: "first-step", title: "أول خطوة", emoji: "🌱", desc: "أكملت أول درس", earned: (p) => lessonsDone(p) >= 1 },
  { id: "letters-5", title: "خمسة حروف", emoji: "🖐️", desc: "أتقنت 5 حروف", earned: (p) => masteredCount(p) >= 5 },
  { id: "letters-10", title: "عشرة حروف", emoji: "🔟", desc: "أتقنت 10 حروف", earned: (p) => masteredCount(p) >= 10 },
  { id: "letters-all", title: "بطل الحروف", emoji: "🏆", desc: "أتقنت الحروف الثمانية والعشرين", earned: (p) => masteredCount(p) >= 28 },
  { id: "stars-50", title: "نجم لامع", emoji: "⭐", desc: "جمعت 50 نجمة", earned: (p) => (p?.stars || 0) >= 50 },
  { id: "stars-100", title: "سماء النجوم", emoji: "🌟", desc: "جمعت 100 نجمة", earned: (p) => (p?.stars || 0) >= 100 },
  { id: "words-10", title: "قارئ صغير", emoji: "📖", desc: "قرأت 10 كلمات", earned: (p) => (p?.wordsRead?.length || 0) >= 10 },
  { id: "story", title: "حكواتي", emoji: "📚", desc: "أكملت قصة كاملة", earned: (p) => Object.keys(p?.stories || {}).length >= 1 },
  { id: "games", title: "لاعب نشيط", emoji: "🎮", desc: "لعبت 5 ألعاب", earned: (p) => Object.values(p?.games || {}).reduce((a, b) => a + b, 0) >= 5 },
  { id: "test", title: "متفوق", emoji: "🎓", desc: "حصلت على نتيجة كاملة في اختبار", earned: (p) => (p?.tests || []).some((t) => t.total > 0 && t.correct === t.total) },
];

export const earnedBadges = (progress) => BADGES.filter((b) => b.earned(progress || emptyProgress()));

export const weeklyActivity = (progress) =>
  lastNDays(7).map((day) => {
    const entry = progress?.activity?.[day] || { minutes: 0, stars: 0, correct: 0, wrong: 0 };
    return {
      day,
      label: ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"][new Date(`${day}T12:00:00`).getDay()],
      minutes: entry.minutes || 0,
      stars: entry.stars || 0,
      correct: entry.correct || 0,
    };
  });

export const todayActivity = (progress) => {
  const entry = progress?.activity?.[dateKey()];
  return entry || { minutes: 0, stars: 0, correct: 0, wrong: 0 };
};

export const totalMinutes = (progress) => progress?.minutes || 0;

export const testAverage = (progress) => {
  const tests = progress?.tests || [];
  if (!tests.length) return null;
  const correct = tests.reduce((a, t) => a + t.correct, 0);
  const total = tests.reduce((a, t) => a + t.total, 0);
  return total ? Math.round((correct / total) * 100) : null;
};

export const nextLessonLetter = (progress) =>
  LETTERS.find((l) => !progress?.letters?.[l.id]?.mastered) || null;

export const curriculumSummary = () => ({
  letters: LETTERS.length,
  words: WORDS.length,
  stories: STORIES.length,
  games: GAMES.length,
});