/* محرك توزيع الحراسة: خوارزمية قيود (Constraint-Based) وليست توزيعا عشوائيا */

export const GUARDS_PER_SPACE = 3;
export const MAX_PER_DAY = 2;

export function sortPeriods(periods = []) {
  return [...periods].sort((a, b) => (a.order || 0) - (b.order || 0));
}

export function isAvailableOn(professor, day, periodOrder) {
  if (!professor) return false;
  if (professor.available === false) return false;
  if ((professor.unavailable_dates || []).includes(day?.date)) return false;
  if ((professor.unavailable_periods || []).includes(String(periodOrder))) return false;
  return true;
}

export function examPeriodsByProfessor(subjects = []) {
  const map = {};
  subjects.forEach((subject) => {
    if (!subject.professor_id || !subject.period_id) return;
    if (!map[subject.professor_id]) map[subject.professor_id] = new Set();
    map[subject.professor_id].add(subject.period_id);
  });
  return map;
}

function jitter(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return (h % 997) / 100;
}

/**
 * بناء التوزيع ليوم واحد.
 * baseLoad: عدد الحراسات المسندة لكل أستاذ في بقية الأيام (لتحقيق العدالة)
 */
export function buildDistribution({ professors = [], periods = [], spaces = [], subjects = [], day, baseLoad = {}, excludedIds = [] }) {
  const cells = {};
  const uncovered = [];
  const pool = professors.filter((p) => !excludedIds.includes(p.id));
  const orderedPeriods = sortPeriods(periods);
  const examPeriods = examPeriodsByProfessor(subjects);
  const subjectProfessors = new Set(Object.keys(examPeriods));
  const dayCount = {};
  const periodAssigned = {};
  const spaceUsed = {};
  const assignedToday = new Set();

  orderedPeriods.forEach((period, index) => {
    cells[period.id] = {};
    periodAssigned[period.id] = new Set();
    const previous = index > 0 ? periodAssigned[orderedPeriods[index - 1].id] : new Set();

    spaces.forEach((space) => {
      const candidates = pool.filter(
        (p) =>
          isAvailableOn(p, day, period.order) &&
          !(examPeriods[p.id] && examPeriods[p.id].has(period.id)) &&
          (dayCount[p.id] || 0) < MAX_PER_DAY &&
          !periodAssigned[period.id].has(p.id),
      );

      const score = (p) => {
        let total = 0;
        total += (dayCount[p.id] || 0) * 100; // الأقل تكليفا اليوم أولا
        total += (baseLoad[p.id] || 0) * 14; // العدالة بين الأيام
        if (previous.has(p.id)) total += 45; // تجنب الفترات المتتالية
        if (spaceUsed[p.id] && spaceUsed[p.id].has(space.id)) total += 30; // تجنب تكرار نفس الفضاء
        if (subjectProfessors.has(p.id) && !assignedToday.has(p.id)) total -= 35; // أولوية أساتذة المقاييس الممتحنة
        total += jitter(`${p.id}-${period.id}-${space.id}`);
        return total;
      };

      const chosen = [...candidates].sort((a, b) => score(a) - score(b)).slice(0, GUARDS_PER_SPACE).map((p) => p.id);

      chosen.forEach((id) => {
        dayCount[id] = (dayCount[id] || 0) + 1;
        periodAssigned[period.id].add(id);
        assignedToday.add(id);
        if (!spaceUsed[id]) spaceUsed[id] = new Set();
        spaceUsed[id].add(space.id);
      });

      cells[period.id][space.id] = chosen;
      if (chosen.length < GUARDS_PER_SPACE) {
        uncovered.push({
          periodId: period.id,
          spaceId: space.id,
          missing: GUARDS_PER_SPACE - chosen.length,
        });
      }
    });
  });

  const missingSubjectProfessors = [...subjectProfessors].filter((id) => !assignedToday.has(id));
  return { cells, uncovered, missingSubjectProfessors, dayCount };
}

/** التحقق الفوري من كل الشروط بعد أي تعديل يدوي */
export function validateCells({ cells = {}, periods = [], spaces = [], professors = [], subjects = [], day, excludedIds = [] }) {
  const issues = [];
  const byId = {};
  professors.forEach((p) => {
    byId[p.id] = p;
  });
  const examPeriods = examPeriodsByProfessor(subjects);
  const dayCount = {};
  const orderedPeriods = sortPeriods(periods);

  orderedPeriods.forEach((period) => {
    const seen = new Map();
    spaces.forEach((space) => {
      const list = (cells[period.id] || {})[space.id] || [];
      if (list.length > GUARDS_PER_SPACE) {
        issues.push(`${space.name} — ${period.time}: عدد الحراس أكثر من ${GUARDS_PER_SPACE}`);
      }
      list.forEach((professorId) => {
        const professor = byId[professorId];
        if (!professor) {
          issues.push(`${space.name} — ${period.time}: أستاذ محذوف من القائمة`);
          return;
        }
        if (seen.has(professorId)) {
          issues.push(`${professor.full_name} معين مرتين في نفس التوقيت (${period.time})`);
        } else {
          seen.set(professorId, space.name);
        }
        if (!isAvailableOn(professor, day, period.order)) {
          issues.push(`${professor.full_name} غير متاح في فترة ${period.time}`);
        }
        if (examPeriods[professorId] && examPeriods[professorId].has(period.id)) {
          issues.push(`${professor.full_name} لديه امتحان في نفس توقيت ${period.time}`);
        }
        if (excludedIds.includes(professorId)) {
          issues.push(`${professor.full_name} مستبعد من توزيع هذا اليوم`);
        }
        dayCount[professorId] = (dayCount[professorId] || 0) + 1;
      });
    });
  });

  Object.entries(dayCount).forEach(([professorId, count]) => {
    const professor = byId[professorId];
    if (professor && count > MAX_PER_DAY) {
      issues.push(`${professor.full_name} مكلف ${count} مرات في اليوم (الحد الأقصى ${MAX_PER_DAY})`);
    }
  });

  return issues;
}

export function cellsToAssignments(cells = {}, dayId) {
  const records = [];
  Object.entries(cells).forEach(([periodId, bySpace]) => {
    Object.entries(bySpace || {}).forEach(([spaceId, list]) => {
      (list || []).forEach((professorId, index) => {
        if (!professorId) return;
        records.push({
          day_id: dayId,
          period_id: periodId,
          space_id: spaceId,
          professor_id: professorId,
          slot: index + 1,
          source: "auto",
        });
      });
    });
  });
  return records;
}

export function assignmentsToCells(assignments = []) {
  const cells = {};
  assignments.forEach((item) => {
    if (!cells[item.period_id]) cells[item.period_id] = {};
    if (!cells[item.period_id][item.space_id]) cells[item.period_id][item.space_id] = [];
    cells[item.period_id][item.space_id].push(item.professor_id);
  });
  return cells;
}