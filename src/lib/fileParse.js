/* قراءة ملفات Excel و Word و CSV في المتصفح دون أي مكتبة خارجية */

function decode(bytes) {
  return new TextDecoder("utf-8").decode(bytes);
}

function decodeEntities(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, "&");
}

function findEocd(view, length) {
  const min = Math.max(0, length - 66000);
  for (let i = length - 22; i >= min; i -= 1) {
    if (view.getUint32(i, true) === 0x06054b50) return i;
  }
  return -1;
}

async function openZip(file) {
  const buf = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(buf.buffer);
  const eocd = findEocd(view, buf.length);
  if (eocd < 0) throw new Error("تعذر قراءة الملف، تأكد أنه ملف صالح");
  const total = view.getUint16(eocd + 10, true);
  let ptr = view.getUint32(eocd + 16, true);
  const entries = {};
  for (let i = 0; i < total; i += 1) {
    if (ptr + 46 > buf.length || view.getUint32(ptr, true) !== 0x02014b50) break;
    const method = view.getUint16(ptr + 10, true);
    const compSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localOffset = view.getUint32(ptr + 42, true);
    const name = decode(buf.subarray(ptr + 46, ptr + 46 + nameLen));
    entries[name] = { method, compSize, localOffset };
    ptr += 46 + nameLen + extraLen + commentLen;
  }
  return { buf, view, entries };
}

async function entryText(zip, name) {
  const entry = zip.entries[name];
  if (!entry) return "";
  const { buf, view } = zip;
  const nameLen = view.getUint16(entry.localOffset + 26, true);
  const extraLen = view.getUint16(entry.localOffset + 28, true);
  const start = entry.localOffset + 30 + nameLen + extraLen;
  const data = buf.subarray(start, start + entry.compSize);
  if (entry.method === 0) return decode(data);
  if (typeof DecompressionStream === "undefined") {
    throw new Error("هذا المتصفح لا يدعم قراءة هذا النوع من الملفات، جرّب Chrome");
  }
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
  const out = await new Response(stream).arrayBuffer();
  return decode(new Uint8Array(out));
}

function cleanRows(rows) {
  return rows
    .map((cells) => {
      const copy = [...cells].map((c) => String(c || "").trim());
      while (copy.length && !copy[copy.length - 1]) copy.pop();
      return copy;
    })
    .filter((cells) => cells.some((c) => c));
}

async function parseDocx(file) {
  const zip = await openZip(file);
  const xml = await entryText(zip, "word/document.xml");
  if (!xml) throw new Error("ملف وورد غير صالح");
  const text = xml
    .replace(/<w:br[^>]*\/>/g, "\n")
    .replace(/<\/w:tc>/g, "\t")
    .replace(/<\/w:p>/g, "\n")
    .replace(/<[^>]+>/g, "");
  const lines = decodeEntities(text).split(/\r?\n/);
  return cleanRows(lines.map((line) => line.split("\t")));
}

function columnIndex(ref) {
  const letters = (ref.match(/[A-Z]+/) || ["A"])[0];
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}

async function parseXlsx(file) {
  const zip = await openZip(file);
  const sharedXml = await entryText(zip, "xl/sharedStrings.xml");
  const shared = [];
  if (sharedXml) {
    const items = sharedXml.match(/<si>[\s\S]*?<\/si>/g) || [];
    items.forEach((si) => {
      const parts = si.match(/<t[^>]*>[\s\S]*?<\/t>/g) || [];
      shared.push(decodeEntities(parts.map((p) => p.replace(/<[^>]+>/g, "")).join("")));
    });
  }
  const sheetName = Object.keys(zip.entries).find((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n));
  if (!sheetName) throw new Error("ملف إكسل غير صالح");
  const sheetXml = await entryText(zip, sheetName);
  const rows = [];
  const rowMatches = sheetXml.match(/<row[^>]*>[\s\S]*?<\/row>/g) || [];
  rowMatches.forEach((rowXml) => {
    const cells = [];
    const cellMatches = rowXml.match(/<c[^>]*\/>|<c[^>]*>[\s\S]*?<\/c>/g) || [];
    cellMatches.forEach((cellXml) => {
      const refMatch = cellXml.match(/r="([A-Z]+\d+)"/);
      const idx = refMatch ? columnIndex(refMatch[1]) : cells.length;
      const typeMatch = cellXml.match(/t="([^"]+)"/);
      const type = typeMatch ? typeMatch[1] : "";
      let value = "";
      if (type === "inlineStr") {
        const t = cellXml.match(/<t[^>]*>([\s\S]*?)<\/t>/);
        value = t ? decodeEntities(t[1].replace(/<[^>]+>/g, "")) : "";
      } else {
        const v = cellXml.match(/<v>([\s\S]*?)<\/v>/);
        if (v) value = type === "s" ? shared[Number(v[1])] || "" : decodeEntities(v[1]);
      }
      while (cells.length < idx) cells.push("");
      cells[idx] = value;
    });
    if (cells.some((c) => c)) rows.push(cells);
  });
  return cleanRows(rows);
}

function splitLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') {
        cur += '"';
        i += 1;
      } else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) {
      out.push(cur.trim());
      cur = "";
    } else cur += ch;
  }
  out.push(cur.trim());
  return out;
}

function parseDelimited(text) {
  const clean = text.replace(/^\uFEFF/, "");
  const first = clean.split(/\r?\n/)[0] || "";
  const counts = {
    ",": (first.match(/,/g) || []).length,
    ";": (first.match(/;/g) || []).length,
    "\t": (first.match(/\t/g) || []).length,
  };
  const delim = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0];
  if (!counts[delim]) return cleanRows(clean.split(/\r?\n/).map((line) => [line]));
  return cleanRows(clean.split(/\r?\n/).map((line) => splitLine(line, delim)));
}

export async function parseFileToRows(file) {
  const name = (file?.name || "").toLowerCase();
  if (name.endsWith(".csv") || name.endsWith(".txt")) return parseDelimited(await file.text());
  if (name.endsWith(".docx")) return parseDocx(file);
  if (name.endsWith(".xlsx")) return parseXlsx(file);
  if (name.endsWith(".doc")) throw new Error("صيغة .doc القديمة غير مدعومة، احفظ الملف بصيغة .docx");
  if (name.endsWith(".xls")) throw new Error("صيغة .xls القديمة غير مدعومة، احفظ الملف بصيغة .xlsx");
  throw new Error("صيغة غير مدعومة: استخدم Excel (.xlsx) أو Word (.docx) أو CSV");
}

export function isHeaderRow(cells = []) {
  const text = cells.join(" ").toLowerCase();
  return /اسم|اللقب|الرتبة|القسم|التوقيت|التاريخ|الفضاء|القاعة|name|rank/.test(text);
}