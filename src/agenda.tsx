import { useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  ListChecks,
  Play,
  Plus,
  Search,
  Sparkles,
  Star,
  Upload,
} from "lucide-react";
import {
  type Task,
  dateOf,
  energies,
  fitDay,
  quickTask,
  keyOf,
  nice,
  schema,
  shift,
  suggest,
  uid,
} from "./model";
import { edit, download, useData } from "./storage";
import { parseCalendar, asCalendar } from "./calendar";
import { Add, Icon, Modal, Panel } from "./ui";

function TaskForm({
  task,
  day,
  close,
}: {
  task?: Task;
  day: string;
  close: () => void;
}) {
  return (
    <Modal
      title={task ? "Görevi düzenle" : "Yeni görev"}
      close={close}
      remove={
        task
          ? () =>
              edit((d) => {
                d.tasks = d.tasks.filter((t) => t.id !== task.id);
              })
          : undefined
      }
      save={(f) =>
        edit((d) => {
          const next: Task = {
            ...task,
            id: task?.id ?? uid(),
            title: String(f.get("title")).trim(),
            date: String(f.get("date")),
            time: String(f.get("time")),
            minutes: Number(f.get("minutes")),
            energy: Number(f.get("energy")),
            star: f.has("star"),
            done: task?.done ?? false,
          };
          if (task) d.tasks[d.tasks.findIndex((t) => t.id === task.id)] = next;
          else d.tasks.push(next);
        })
      }
    >
      <label>
        Görev
        <input
          name="title"
          defaultValue={task?.title}
          placeholder="Ne yapmak istiyorsun?"
          required
          pattern=".*\S.*"
          maxLength={120}
        />
      </label>
      <div className="pair">
        <label>
          Tarih
          <input
            type="date"
            name="date"
            defaultValue={task?.date ?? day}
            required
            max="9999-12-31"
          />
        </label>
        <label>
          Saat
          <input type="time" name="time" defaultValue={task?.time} />
        </label>
      </div>
      <div className="pair">
        <label>
          Süre (dakika)
          <input
            name="minutes"
            type="number"
            min="1"
            max="1440"
            required
            defaultValue={task?.minutes ?? 15}
          />
        </label>
        <label>
          Gereken enerji
          <select name="energy" defaultValue={task?.energy ?? 1}>
            {energies.map((e, i) => (
              <option key={e} value={i}>
                {e}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="inline">
        <input type="checkbox" name="star" defaultChecked={task?.star} />
        Öncelikli
      </label>
    </Modal>
  );
}
export function editTimer(label: string, minutes: number, run: boolean) {
  return edit((d) => {
    d.timer = {
      label,
      minutes,
      end: run ? Date.now() + minutes * 60000 : 0,
      seconds: minutes * 60,
    };
  });
}
export function TaskList({
  today,
  day,
  compact = false,
}: {
  today: string;
  day?: string;
  compact?: boolean;
}) {
  const { tasks, timer } = useData();
  const [form, open] = useState<Task | null | false>(false);
  const [q, search] = useState("");
  const [filter, setFilter] = useState("Açık");
  const [smart, setSmart] = useState(false);
  const [minutes, setTime] = useState(15),
    [level, setLevel] = useState(1);
  const [line, setLine] = useState(""),
    [notice, showNotice] = useState("");
  const preview = quickTask(line, today);
  const chosen = tasks
    .filter((t) =>
      day
        ? t.date === day
        : (filter === "Tümü" || (filter === "Bitenler") === t.done) &&
          t.title.toLocaleLowerCase("tr").includes(q.toLocaleLowerCase("tr")),
    )
    .sort(
      (a, b) =>
        Number(a.done) - Number(b.done) ||
        a.date.localeCompare(b.date) ||
        Number(b.star) - Number(a.star) ||
        (a.time || "z").localeCompare(b.time || "z"),
    );
  const eligible = suggest(tasks, today, minutes, level);
  function focus(t: Task) {
    if (
      (timer.end || timer.seconds !== timer.minutes * 60) &&
      !confirm("Önceki odak turu sıfırlansın mı?")
    )
      return;
    if (editTimer(t.title, t.minutes, true)) {
      setSmart(false);
      window.dispatchEvent(new Event("focus-started"));
    }
  }
  function row(t: Task, recommend = false) {
    return (
      <div key={t.id} className={"task " + (t.done ? "done" : "")}>
        <button
          type="button"
          className="tick"
          role="checkbox"
          aria-checked={t.done}
          aria-label={t.title}
          onClick={() =>
            edit((d) => {
              const item = d.tasks.find((a) => a.id === t.id)!;
              item.done = !item.done;
            })
          }
        >
          {t.done && <Check />}
        </button>
        <button
          type="button"
          className="taskname"
          onClick={() => {
            setSmart(false);
            open(t);
          }}
        >
          {t.star && <Star size={15} fill="#ffd984" color="#ffd984" />}
          <span>{t.title}</span>
          {(!day || recommend) && (
            <small>
              {nice(t.date, { day: "numeric", month: "short" })} ·{" "}
              {energies[t.energy]} enerji
            </small>
          )}
        </button>
        <small>
          {t.time && t.time + " · "}
          {t.minutes} dk
        </small>
        {!t.done && (
          <Icon
            icon={Play}
            label={"Odaklan · " + t.title}
            onClick={() => focus(t)}
          />
        )}
      </div>
    );
  }
  const overdue = tasks.filter((t) => !t.done && t.date < today).length;
  return (
    <Panel
      icon={ListChecks}
      title={
        compact
          ? "Günün görevleri"
          : day
            ? nice(day, { day: "numeric", month: "long" })
            : "Görevler"
      }
      actions={
        <>
          {(!day || compact) && (
            <button className="smart" onClick={() => setSmart(true)}>
              <Sparkles />
              Vaktime göre
            </button>
          )}
          <Add label="Görev ekle" click={() => open(null)} />
        </>
      }
    >
      {!day && (
        <div className="row">
          <Search />
          <input
            type="search"
            placeholder="Görev ara"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <select
            aria-label="Durum"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {["Açık", "Bitenler", "Tümü"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </div>
      )}
      {compact && (
        <form
          className="quick"
          onSubmit={(e) => {
            e.preventDefault();
            if (
              preview.title &&
              edit((d) => d.tasks.push({ ...preview, id: uid() }))
            ) {
              setLine("");
              showNotice(
                preview.date === today
                  ? ""
                  : "Yarına eklendi · " + preview.title,
              );
            }
          }}
        >
          <div className="row">
            <input
              value={line}
              maxLength={120}
              onChange={(e) => {
                setLine(e.target.value);
                showNotice("");
              }}
              placeholder="Yeni görev yaz…"
              aria-label="Hızlı görev"
            />
            <button
              aria-label="Hızlı ekle"
              disabled={!preview.title}
              className="icon primary"
            >
              <Plus />
            </button>
          </div>
          <small aria-live="polite">
            {line
              ? (preview.date === today ? "Bugün" : "Yarın") +
                (preview.time ? " · " + preview.time : "") +
                " · " +
                preview.minutes +
                " dk · " +
                energies[preview.energy] +
                " enerji" +
                (preview.star ? " · Öncelikli" : "")
              : notice ||
                (!chosen.length
                  ? "Örnek: Yarın 18:00 yürüyüş 20dk #kolay"
                  : "")}
          </small>
        </form>
      )}
      {chosen.map((t) => row(t))}
      {!compact && !chosen.length && (
        <button className="empty" onClick={() => open(null)}>
          <Plus />{" "}
          {q
            ? "Eşleşme yok · Görev ekle"
            : day === today
              ? "Bugün için bir görev ekle"
              : "Yeni görev ekle"}
        </button>
      )}
      {compact && overdue > 0 && (
        <button
          className="link"
          onClick={() => {
            if (confirm(overdue + " açık görev bugüne taşınsın mı?"))
              edit((d) =>
                d.tasks.forEach((t) => {
                  if (!t.done && t.date < today) t.date = today;
                }),
              );
          }}
        >
          Geçmişten kalan {overdue} görevi bugüne taşı
        </button>
      )}
      {form !== false && (
        <TaskForm
          day={day ?? today}
          task={form ?? undefined}
          close={() => open(false)}
        />
      )}
      {smart && (
        <Modal close={() => setSmart(false)} title="Şimdi ne yapabilirim?">
          <div className="pair">
            <label>
              Boş vaktim
              <select
                value={minutes}
                onChange={(e) => setTime(+e.target.value)}
              >
                {[5, 15, 30, 45, 60, 90, 120].map((n) => (
                  <option key={n} value={n}>
                    {n} dakika
                  </option>
                ))}
              </select>
            </label>
            <label>
              Enerjim
              <select value={level} onChange={(e) => setLevel(+e.target.value)}>
                {energies.map((n, i) => (
                  <option key={n} value={i}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p>
            Bugün ve önceki günlerden vaktine sığan açık görevler. Yıldızlı
            görevlerin önce gelir.
          </p>
          {eligible.length ? (
            eligible.map((t) => row(t, true))
          ) : (
            <>
              <p>
                Bu aralığa uygun görev yok. Süreyi veya enerjiyi
                değiştirebilirsin.
              </p>
              <button
                type="button"
                className="primary"
                onClick={() => {
                  setSmart(false);
                  open(null);
                }}
              >
                Görev ekle
              </button>
            </>
          )}
        </Modal>
      )}
    </Panel>
  );
}
function Schedule({ day, today }: { day: string; today: string }) {
  const { tasks } = useData();
  const [open, show] = useState(false);
  const now = new Date();
  const [from, start] = useState(
    day === today
      ? String(now.getHours()).padStart(2, "0") +
          ":" +
          String(now.getMinutes()).padStart(2, "0")
      : "09:00",
  );
  const [to, end] = useState(from >= "18:00" ? "23:59" : "18:00");
  const { slots, left } = fitDay(tasks, day, from, to);
  return (
    <>
      <button className="soft" onClick={() => show(true)}>
        <Sparkles />
        Boşluklara yerleştir
      </button>
      {open && (
        <Modal title="Günü planla" close={() => show(false)}>
          <p>
            {nice(day)} için saati olmayan açık görevlerini boş aralıklara
            yerleştir. Önce yıldızlı, ardından uzun görevler değerlendirilir.
          </p>
          <div className="pair">
            <label>
              Başlangıç
              <input
                type="time"
                value={from}
                onChange={(e) => start(e.target.value)}
              />
            </label>
            <label>
              Bitiş
              <input
                type="time"
                value={to}
                onChange={(e) => end(e.target.value)}
              />
            </label>
          </div>
          {!from || !to || from >= to ? (
            <p>Aynı gün içinde geçerli bir saat aralığı seç.</p>
          ) : (
            <>
              {slots.map((s) => (
                <div className="task" key={s.task.id}>
                  <b>{s.time}</b>
                  <span className="grow">{s.task.title}</span>
                  <small>{s.task.minutes} dk</small>
                </div>
              ))}
              {left > 0 ? (
                <p>Bu aralığa sığmayan {left} görev saatsiz kalacak.</p>
              ) : (
                !slots.length && (
                  <p>
                    Bu güne süresi olan, saatsiz bir görev ekleyerek
                    başlayabilirsin.
                  </p>
                )
              )}
              <button
                type="button"
                disabled={!slots.length}
                className="primary"
                onClick={() => {
                  if (
                    edit((d) => {
                      for (const s of slots)
                        d.tasks.find((t) => t.id === s.task.id)!.time = s.time;
                    })
                  )
                    show(false);
                }}
              >
                Planı uygula
              </button>
            </>
          )}
        </Modal>
      )}
    </>
  );
}
export function Calendar({ today }: { today: string }) {
  const data = useData();
  const [day, pick] = useState(today);
  const first = day.slice(0, 8) + "01";
  const start = shift(first, -((dateOf(first).getDay() + 6) % 7));
  function move(n: number) {
    const d = dateOf(first);
    d.setMonth(d.getMonth() + n);
    pick(keyOf(d));
  }
  async function load(file: File) {
    try {
      if (file.size > 2000000) throw Error();
      const { added, skipped } = parseCalendar(await file.text(), data.tasks);
      if (!added.length) {
        alert("Yeni tekil etkinlik yok. Atlanan kayıt: " + skipped);
        return;
      }
      const next = schema.parse({ ...data, tasks: [...data.tasks, ...added] });
      if (
        confirm(
          added.length +
            " etkinlik görev olarak eklensin mi? Atlanan kayıt: " +
            skipped,
        )
      ) {
        if (
          edit((d) => {
            d.tasks.push(...next.tasks.slice(data.tasks.length));
          })
        )
          pick(added[0].date);
      }
    } catch {
      alert("Takvim okunamadı. 2 MB altı bir ICS dosyası seç.");
    }
  }
  return (
    <>
      <Panel
        icon={CalendarDays}
        title={nice(first, { month: "long", year: "numeric" })}
        actions={
          <>
            <button className="link" onClick={() => pick(today)}>
              Bugün
            </button>
            <Icon
              icon={ChevronLeft}
              label="Önceki ay"
              onClick={() => move(-1)}
            />
            <Icon
              icon={ChevronRight}
              label="Sonraki ay"
              onClick={() => move(1)}
            />
          </>
        }
      >
        <div className="calendar">
          {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map((s) => (
            <small key={s}>{s}</small>
          ))}
          {Array.from({ length: 42 }, (_, i) => {
            const date = shift(start, i),
              tasks = data.tasks.filter((t) => t.date === date);
            return (
              <button
                key={date}
                className={
                  (date === today ? "now " : "") +
                  (day === date ? "selected " : "") +
                  (date.slice(0, 7) !== day.slice(0, 7) ? "faint" : "")
                }
                aria-label={nice(date) + " · " + tasks.length + " görev"}
                onClick={() => pick(date)}
              >
                {+date.slice(-2)}
                {tasks.length > 0 && (
                  <i className={tasks.every((t) => t.done) ? "complete" : ""} />
                )}
              </button>
            );
          })}
        </div>
        <div className="wrap">
          <Schedule key={day} day={day} today={today} />
        </div>
      </Panel>
      <TaskList key={day} today={today} day={day} />
      <Panel icon={Clock3} title="Takvim aktarımı">
        <p>
          Tek seferlik etkinlikleri .ics dosyasından al. Tekrarlananlar,
          desteklenmeyen saat dilimleri ve aynı kimliğe sahip etkinlikler
          atlanır. Saat belirtilmeyen görevler tüm gün sürer. Canlı eşitleme
          yapılmaz.
        </p>
        <div className="wrap">
          <label className="soft file">
            <Upload />
            ICS al
            <input
              type="file"
              accept=".ics,text/calendar"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) load(file);
                e.target.value = "";
              }}
            />
          </label>
          <button
            className="soft"
            onClick={() =>
              download("Luma.ics", asCalendar(data.tasks), "text/calendar")
            }
          >
            <Download />
            ICS indir
          </button>
        </div>
      </Panel>
    </>
  );
}
