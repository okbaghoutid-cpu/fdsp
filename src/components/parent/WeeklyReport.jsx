import { LETTERS } from "@/data/curriculum";
import { masteredLetters, lettersForReview, lessonsDone, testAverage } from "@/lib/progress";

export default function WeeklyReport({ child, progress, settings }) {
  const mastered = masteredLetters(progress);
  const review = lettersForReview(progress);
  const avg = testAverage(progress);
  const today = new Date().toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });

  return (
    <section id="report" className="rounded-3xl border border-[#DCEBF7] bg-white p-6">
      <div className="flex items-start justify-between border-b border-[#EAF3FB] pb-3">
        <div>
          <h2 className="text-xl text-[#1E3A5F]">تقرير التقدم الأسبوعي</h2>
          <p className="text-xs text-[#7A93AC]">حروف عبد المهيمن — رحلتي الأولى نحو القراءة</p>
        </div>
        <div className="text-left text-[11px] text-[#7A93AC]">
          <p>التاريخ: {today}</p>
          <p>الطفل: {child?.name}</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div className="rounded-2xl bg-[#F7FCFF] p-3">
          <p className="text-[11px] text-[#7A93AC]">الحروف المتقنة</p>
          <p className="text-lg font-extrabold text-[#1E3A5F]">
            {mastered.length} / {LETTERS.length}
          </p>
        </div>
        <div className="rounded-2xl bg-[#F7FCFF] p-3">
          <p className="text-[11px] text-[#7A93AC]">الدروس المكتملة</p>
          <p className="text-lg font-extrabold text-[#1E3A5F]">{lessonsDone(progress)}</p>
        </div>
        <div className="rounded-2xl bg-[#F7FCFF] p-3">
          <p className="text-[11px] text-[#7A93AC]">النجوم</p>
          <p className="text-lg font-extrabold text-[#1E3A5F]">{progress?.stars || 0}</p>
        </div>
        <div className="rounded-2xl bg-[#F7FCFF] p-3">
          <p className="text-[11px] text-[#7A93AC]">متوسط الاختبارات</p>
          <p className="text-lg font-extrabold text-[#1E3A5F]">{avg === null ? "—" : `${avg}%`}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <h3 className="text-sm font-extrabold text-[#1E3A5F]">الحروف المتقنة</h3>
          <p className="arabic-letter mt-1 text-base text-[#2B4A6F]">
            {mastered.length ? mastered.map((l) => l.char).join(" · ") : "لا يوجد بعد"}
          </p>
        </div>
        <div>
          <h3 className="text-sm font-extrabold text-[#1E3A5F]">حروف تحتاج مراجعة</h3>
          <p className="arabic-letter mt-1 text-base text-[#8A5A00]">
            {review.length ? review.map((l) => l.char).join(" · ") : "لا يوجد"}
          </p>
        </div>
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-extrabold text-[#1E3A5F]">الكلمات التي يقرأها</h3>
        <p className="arabic-letter mt-1 text-base text-[#2B4A6F]">
          {(progress?.wordsRead || []).length ? progress.wordsRead.join(" · ") : "لا يوجد بعد"}
        </p>
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-extrabold text-[#1E3A5F]">القراءة بصوت مرتفع</h3>
        <p className="mt-1 text-sm text-[#2B4A6F]">
          {progress?.speech?.attempts || 0} محاولة تسجيل · {progress?.speech?.good || 0} تقييم «قريب من الصحيح»
        </p>
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-extrabold text-[#1E3A5F]">ملاحظات</h3>
        <div className="mt-6 space-y-4">
          <div className="border-b border-dashed border-[#C3D5E5]" />
          <div className="border-b border-dashed border-[#C3D5E5]" />
        </div>
        <p className="mt-2 text-[11px] text-[#7A93AC]">
          الهدف اليومي المحدد: {settings?.dailyGoal || 15} دقيقة — إجمالي وقت التعلم: {progress?.minutes || 0} دقيقة.
        </p>
      </div>
    </section>
  );
}