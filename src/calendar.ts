import ICAL from "ical.js";
import { type Task, keyOf, pad, uid } from "./model";
export function parseCalendar(text: string, tasks: Task[]) {
  const cal = new ICAL.Component(ICAL.parse(text));
  if (cal.name !== "vcalendar") throw Error();
  const known = new Set(
    tasks.flatMap((t) => [t.source, t.id + "@luma-planner"]),
  );
  const added: Task[] = [];
  let skipped = 0;
  for (const item of cal.getAllSubcomponents("vevent")) {
    try {
      const e = new ICAL.Event(item);
      const start = e.startDate;
      if (
        !start ||
        e.isRecurring() ||
        item.hasProperty("recurrence-id") ||
        item.getFirstPropertyValue("status") === "CANCELLED" ||
        !e.uid ||
        e.uid.length > 600 ||
        known.has(e.uid)
      )
        throw Error();
      if (
        start.zone.tzid === "floating" &&
        item.getFirstProperty("dtstart")?.getParameter("tzid")
      )
        throw Error();
      const d = start.toJSDate();
      if (!Number.isFinite(d.getTime())) throw Error();
      const time = start.isDate
        ? ""
        : pad(d.getHours()) + ":" + pad(d.getMinutes());
      const minutes = start.isDate
        ? 15
        : Math.round(e.duration.toSeconds() / 60) || 15;
      if (minutes < 1 || minutes > 1440) throw Error();
      const date = keyOf(d),
        title = (e.summary?.trim() || "Etkinlik").slice(0, 120);
      added.push({
        id: uid(),
        date,
        title,
        time,
        minutes,
        source: e.uid,
        done: false,
        energy: 1,
        star: false,
      });
      known.add(e.uid);
    } catch {
      skipped++;
    }
  }
  return { added, skipped };
}
export function asCalendar(tasks: Task[]) {
  const cal = new ICAL.Component("vcalendar");
  cal.updatePropertyWithValue("version", "2.0");
  cal.updatePropertyWithValue("prodid", "-//Luma Planner//TR");
  for (const task of tasks) {
    const e = new ICAL.Event();
    e.uid = task.id + "@luma-planner";
    e.summary = task.title;
    const d = new Date(task.date + "T" + (task.time || "00:00"));
    const start = ICAL.Time.fromJSDate(d, !!task.time);
    start.isDate = !task.time;
    e.startDate = start;
    e.duration = ICAL.Duration.fromSeconds(
      task.time ? task.minutes * 60 : 86400,
    );
    e.component.updatePropertyWithValue(
      "dtstamp",
      ICAL.Time.now().convertToZone(ICAL.Timezone.utcTimezone),
    );
    cal.addSubcomponent(e.component);
  }
  return cal.toString() + "\r\n";
}
