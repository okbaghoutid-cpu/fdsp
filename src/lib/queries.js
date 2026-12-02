import { base44 } from "@/api/base44Client";

function items(result) {
  if (!result) return [];
  if (Array.isArray(result)) return result;
  return result.items || [];
}

export async function fetchAssignments(dayId) {
  const page = await base44.entities.Assignment.filter(
    { day_id: dayId },
    { sort: "-created_date", limit: 3000 },
  );
  return items(page);
}

export async function fetchAllAssignments() {
  const page = await base44.entities.Assignment.list({ sort: "-created_date", limit: 5000 });
  return items(page);
}

export async function replaceDayAssignments(dayId, records) {
  await base44.entities.Assignment.deleteMany({ day_id: dayId });
  if (records.length) {
    for (let i = 0; i < records.length; i += 200) {
      await base44.entities.Assignment.bulkCreate(records.slice(i, i + 200));
    }
  }
}