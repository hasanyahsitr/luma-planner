import { z } from "zod";
export const pad = (n: number) => String(n).padStart(2, "0");
export const keyOf = (d = new Date()) =>
  [
    String(d.getFullYear()).padStart(4, "0"),
    pad(d.getMonth() + 1),
    pad(d.getDate()),
  ].join("-");
export const dateOf = (day: string) => new Date(day + "T12:00:00");
export function shift(day: string, n: number) {
  const d = dateOf(day);
  d.setDate(d.getDate() + n);
  return keyOf(d);
}
export const nice = (
  day: string,
  options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  },
) => dateOf(day).toLocaleDateString("tr-TR", options);
export const uid = () => crypto.randomUUID();
export const themes = [
  "Kış köyü",
  "Koi göleti",
  "Yıldızlı gece",
  "Mercan resifi",
];
export const moods = ["Zor", "Keyifsiz", "Normal", "İyi", "Harika"];
export const energies = ["Düşük", "Orta", "Yüksek"];
export const art = [
  "Kitap",
  "Spor",
  "Lotus",
  "Günlük",
  "🎵",
  "🌱",
  "🎨",
  "💻",
  "🌙",
  "🎯",
  "🥗",
  "🏋️",
];
const num = (max: number, min = 0) => z.number().int().min(min).max(max);
const id = z.string().regex(/^[\w-]{1,90}$/);
const title = z.string().trim().min(1).max(120);
const date = z.iso.date().refine((day) => keyOf(dateOf(day)) === day);
const habit = z.object({
  id,
  title,
  detail: z.string().max(50),
  icon: num(art.length - 1),
  start: date,
  days: z.array(num(6)).min(1).max(7),
});
const task = z.object({
  id,
  title,
  date,
  time: z.union([z.literal(""), z.iso.time({ precision: -1 })]),
  minutes: num(1440, 1),
  energy: num(2),
  done: z.boolean(),
  star: z.boolean(),
  source: z.string().max(600).optional(),
});
const day = z.object({
  water: num(999),
  mood: num(4).optional(),
  sleep: z.number().min(0).max(24).optional(),
  note: z.string().max(12000),
  checks: z.array(id),
  focus: num(100000),
});
const goal = z.object({
  id,
  title,
  progress: num(100),
  image: z
    .string()
    .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/)
    .max(300000)
    .optional(),
});
const book = z
  .object({
    id,
    title,
    author: z.string().max(120),
    total: num(100000, 1),
    page: num(100000),
  })
  .refine((b) => b.page <= b.total);
const expense = z.object({
  id,
  title,
  date,
  cents: z
    .number()
    .int()
    .min(-1e12)
    .max(1e12)
    .refine((v) => v !== 0),
});
const list = <T extends z.ZodType<{ id: string }>>(item: T) =>
  z
    .array(item)
    .refine((items) => new Set(items.map((v) => v.id)).size === items.length);
export const schema = z.object({
  version: z.literal(1),
  name: z.string().max(24),
  theme: num(3),
  daylight: z.enum(["auto", "day", "dusk", "night"]).optional(),
  motion: z.boolean(),
  waterGoal: num(30, 1),
  habits: list(habit),
  tasks: list(task),
  days: z.record(date, day),
  books: list(book),
  goals: list(goal),
  money: list(expense),
  timer: z.object({
    label: z.string().max(120),
    minutes: num(1440, 1),
    seconds: num(86400),
    end: num(1e14),
  }),
});
export type Data = z.infer<typeof schema>;
export type Day = z.infer<typeof day>;
export type Habit = z.infer<typeof habit>;
export type Task = z.infer<typeof task>;
export function fresh(today = keyOf()): Data {
  return {
    version: 1,
    name: "",
    theme: 0,
    motion: true,
    waterGoal: 8,
    habits: [
      ["Kitap oku", "20 sayfa"],
      ["Yürüyüş", "30 dakika"],
      ["Meditasyon", "10 dakika"],
      ["Günlük yaz", "5 dakika"],
    ].map(([title, detail], icon) => ({
      id: uid(),
      title,
      detail,
      icon,
      start: today,
      days: [0, 1, 2, 3, 4, 5, 6],
    })),
    tasks: [],
    days: {},
    goals: [],
    money: [],
    books: [],
    timer: { label: "Odaklan", minutes: 25, seconds: 1500, end: 0 },
  };
}
export function entry(data: Data, key: string): Day {
  return data.days[key] ?? { water: 0, note: "", checks: [], focus: 0 };
}
export const scheduled = (h: Habit, day: string) =>
  day >= h.start && h.days.includes(dateOf(day).getDay());
export const available = (data: Data, day: string) =>
  data.habits.filter((h) => scheduled(h, day));
export function streak(data: Data, h: Habit, today: string) {
  let n = 0;
  for (let d = today; d >= h.start; d = shift(d, -1)) {
    if (!scheduled(h, d)) continue;
    if (entry(data, d).checks.includes(h.id)) n++;
    else if (d !== today) break;
  }
  return n;
}
export function suggest(
  tasks: Task[],
  today: string,
  minutes: number,
  energy: number,
) {
  return tasks
    .filter(
      (t) =>
        !t.done &&
        t.date <= today &&
        t.minutes <= minutes &&
        t.energy <= energy,
    )
    .sort(
      (a, b) =>
        Number(b.star) - Number(a.star) ||
        a.date.localeCompare(b.date) ||
        b.minutes - a.minutes,
    );
}
export function finishTimer(data: Data, now: number) {
  const t = data.timer;
  if (!t.end || now < t.end) return data;
  const day = keyOf(new Date(t.end)),
    record = entry(data, day);
  return {
    ...data,
    timer: { ...t, end: 0, seconds: t.minutes * 60 },
    days: {
      ...data.days,
      [day]: { ...record, focus: record.focus + t.minutes },
    },
  };
}

/** Parse whole tokens only. The preview is shown before saving. */
export function quickTask(input: string, today: string) {
  let date = today,
    time = "",
    minutes = 15,
    star = false,
    energy = 1;
  const words: string[] = [];
  for (const part of input.trim().split(/\s+/)) {
    const word = part.toLocaleLowerCase("tr");
    if (word === "yarın" || word === "yarin") date = shift(today, 1);
    else if (word === "bugün") date = today;
    else if (/^(?:[01]?\d|2[0-3]):[0-5]\d$/.test(word))
      time = word.padStart(5, "0");
    else if (/^[1-9]\d{0,3}dk$/.test(word) && parseInt(word) <= 1440)
      minutes = parseInt(word);
    else if (word === "!") star = true;
    else if (word === "#kolay") energy = 0;
    else if (word === "#zor") energy = 2;
    else words.push(part);
  }
  return {
    date,
    time,
    minutes,
    energy,
    star,
    title: words.join(" "),
    done: false,
  };
}

export function clockMinutes(value: string) {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}
/** Leave existing appointments untouched, including ones that started yesterday. */
export function fitDay(tasks: Task[], day: string, from: string, to: string) {
  const last = clockMinutes(to);
  const busy = tasks
    .filter((t) => t.time && (t.date === day || t.date === shift(day, -1)))
    .map((t) => {
      const start = clockMinutes(t.time) - (t.date === day ? 0 : 1440);
      return { start, end: start + t.minutes };
    })
    .sort((a, b) => a.start - b.start);
  const waiting = tasks
    .filter((t) => t.date === day && !t.time && !t.done)
    .sort((a, b) => Number(b.star) - Number(a.star) || b.minutes - a.minutes);
  const slots: { task: Task; time: string }[] = [];
  for (const task of waiting) {
    let start = clockMinutes(from);
    for (const block of busy) {
      if (start + task.minutes <= block.start) break;
      start = Math.max(start, block.end);
    }
    if (start + task.minutes > last) continue;
    slots.push({
      task,
      time: pad(Math.floor(start / 60)) + ":" + pad(start % 60),
    });
    busy.push({ start, end: start + task.minutes });
    busy.sort((a, b) => a.start - b.start);
  }
  return {
    slots: slots.sort((a, b) => a.time.localeCompare(b.time)),
    left: waiting.length - slots.length,
  };
}

export function villageTime(hour: number, choice: Data["daylight"] = "auto") {
  if (choice !== "auto") return choice;
  return hour >= 7 && hour < 17
    ? "day"
    : hour >= 17 && hour < 19
      ? "dusk"
      : "night";
}
export function dailyLights(data: Data, date: string) {
  const record = entry(data, date);
  const habits = available(data, date).map((h) => ({
    id: h.id,
    title: h.title,
    detail: h.detail,
    icon: h.icon,
    on: record.checks.includes(h.id),
  }));
  return [
    ...habits,
    {
      id: null,
      title: "Su hedefi",
      detail: record.water + " / " + data.waterGoal + " bardak",
      icon: -1,
      on: record.water >= data.waterGoal,
    },
  ];
}
export type Light = ReturnType<typeof dailyLights>[number];

export function habitHistory(data: Data, today: string) {
  const monday = shift(today, -77 - ((dateOf(today).getDay() + 6) % 7));
  return Array.from({ length: 84 }, (_, index) => {
    const date = shift(monday, index);
    const checks = entry(data, date).checks;
    const planned = date > today ? [] : available(data, date);
    const done = planned.filter((h) => checks.includes(h.id));
    return {
      date,
      planned,
      done,
      level: planned.length
        ? Math.ceil((4 * done.length) / planned.length)
        : -1,
    };
  });
}
