import test from "node:test";
import assert from "node:assert/strict";
import {
  fitDay,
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
