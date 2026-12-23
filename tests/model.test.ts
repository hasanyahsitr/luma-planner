import test from "node:test";
import assert from "node:assert/strict";
import {
  fitDay,
  villageTime,
  habitHistory,
  dailyLights,
  entry,
  finishTimer,
  fresh,
  quickTask,
  schema,
  shift,
  streak,
  suggest,
} from "../src/model";
import { parseCalendar, asCalendar } from "../src/calendar";
const date = "2026-12-31";
const task = { ...quickTask("Yarın 8:05 Koşu 20dk #kolay !", date), id: "run" };
test("Turkish input and rollover", () => {
  assert.deepEqual(task, {
    date: "2027-01-01",
    title: "Koşu",
    time: "08:05",
    energy: 0,
    minutes: 20,
    done: false,
    star: true,
    id: "run",
  });
  assert.equal(shift("2024-03-01", -1), "2024-02-29");
});
test("recommendations match time, energy, status and date", () => {
  const a = { ...task, date },
    b = { ...a, star: false, id: "b" };
  assert.deepEqual(
    suggest(
      [b, task, { ...a, done: true }, { ...a, energy: 1 }, a],
      date,
      20,
      0,
    ),
    [a, b],
  );
  assert.deepEqual(suggest([a], date, 19, 0), []);
});
test("streaks ignore rest days and an unfinished current day", () => {
  const data = fresh("2026-12-01"),
    h = data.habits[0];
  h.days = [1, 3, 5];
  for (const day of ["2026-12-25", "2026-12-28"])
    data.days[day] = { ...entry(data, day), checks: [h.id] };
  assert.equal(streak(data, h, "2026-12-30"), 2);
  assert.equal(streak(data, h, "2026-12-31"), 0);
});
test("timer credits the end date exactly once, even after reopening", () => {
  const d = fresh(date);
  d.timer.end = new Date(date + "T23:00:00").getTime();
  const result = finishTimer(d, d.timer.end + 36000000);
  assert.equal(result.days[date].focus, 25);
  assert.equal(
    finishTimer(result, d.timer.end + 40000000).days[date].focus,
    25,
  );
});
test("reject corrupted backup or invalid identifiers", () => {
  const d = fresh(date);
  assert.ok(schema.safeParse({ ...d, tasks: [task] }).success);
  for (const bad of [
    { version: 2 },
    { tasks: [task, task] },
    { waterGoal: 0 },
    { days: { bad: {} } },
    {
      goals: [
        { title: "abc", id: "a", progress: 0, image: "https://example.com" },
      ],
    },
  ])
    assert.ok(!schema.safeParse({ ...d, ...bad }).success);
});
test("calendar round trip: UTF-8, all day, timed event and duplicate protection", () => {
  const ics = asCalendar([
    task,
    { ...task, id: "2", title: "Öğle, kahve; mola", time: "" },
  ]);
  const { added } = parseCalendar(ics, []);
  assert.equal(added.length, 2);
  assert.equal(added[0].minutes, 20);
  assert.equal(added[0].time, "08:05");
  assert.equal(added[1].time, "");
  assert.equal(added[1].title, "Öğle, kahve; mola");
  assert.equal(added[1].date, task.date);
  assert.equal(parseCalendar(ics, added).skipped, 2);
  assert.equal(parseCalendar(ics, [task]).skipped, 1);
});

test("planning respects fixed blocks, priority, midnight and smaller gaps", () => {
  const short = {
    ...task,
    id: "short",
    time: "",
    date,
    minutes: 5,
    star: false,
  };
  const long = { ...short, id: "long", minutes: 25, star: true };
  const busy = { ...task, date, time: "09:10", minutes: 15 };
  const plan = fitDay(
    [busy, short, long, { ...short, id: "tooLong", minutes: 70 }],
    date,
    "09:00",
    "09:55",
  );
  assert.deepEqual(plan, {
    slots: [
      { time: "09:00", task: short },
      { time: "09:25", task: long },
    ],
    left: 1,
  });
  assert.equal(
    fitDay(
      [short, { ...busy, date: shift(date, -1), time: "23:55" }],
      date,
      "00:00",
      "01:00",
    ).slots[0].time,
    "00:10",
  );
});

test("clock follows local time and respects a manual override", () => {
  assert.deepEqual(
    [0, 6, 7, 16, 17, 18, 19, 23].map((h) => villageTime(h)),
    ["night", "night", "day", "day", "dusk", "dusk", "night", "night"],
  );
  assert.equal(villageTime(8, "night"), "night");
  const old = fresh(date);
  assert.equal(villageTime(12, schema.parse(old).daylight), "day");
});
test("a light stays attached to its habit when an earlier check is undone", () => {
  const d = fresh(date);
  const checks = d.habits.slice(0, 2).map((h) => h.id);
  d.days[date] = { ...entry(d, date), water: d.waterGoal, checks };
  checks.shift();
  assert.deepEqual(
    dailyLights(d, date).map((l) => l.on),
    [false, true, false, false, true],
  );
});
test("12 weeks from Monday include only planned habits and valid dates", () => {
  const d = fresh(date);
  d.days[date] = { ...entry(d, date), checks: [d.habits[0].id] };
  const history = habitHistory(d, date);
  assert.equal(history.length, 84);
  assert.equal(history[77].date, "2026-12-28");
  assert.equal(history[80].level, 1);
  assert.equal(history[81].level, -1);
  assert.equal(history[79].level, -1);
});
