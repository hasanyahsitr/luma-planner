import { useState } from "react";
import {
  ChartNoAxesCombined,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplet,
  Flame,
  Heart,
  Minus,
  Moon,
  NotebookPen,
  Pencil,
  Plus,
  Settings2,
  Sprout,
} from "lucide-react";
import {
  type Habit,
  art,
  available,
  entry,
  habitHistory,
  moods,
  nice,
  scheduled,
  shift,
  streak,
  uid,
} from "./model";
import { changeDay, edit, useData, toggleHabit } from "./storage";
import { Add, Art, Face, Glass, Icon, Modal, Panel } from "./ui";
const days = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
export function Habits({
  today,
  manage = false,
}: {
  today: string;
  manage?: boolean;
}) {
  const data = useData();
  const { checks } = entry(data, today);
  const items = manage ? data.habits : available(data, today);
  const [form, setForm] = useState<Habit | null | false>(false);
  const [icon, choose] = useState(0);
  function open(h: Habit | null) {
    setForm(h);
    choose(h?.icon ?? 0);
  }
  const dates = Array.from({ length: 7 }, (_, i) => shift(today, i - 6));
  return (
    <Panel
      title="Alışkanlıklar"
      icon={Sprout}
      actions={
        <>
          {!manage && (
            <small>
              {items.filter((h) => checks.includes(h.id)).length} /{" "}
              {items.length}
            </small>
          )}
          <Add label="Alışkanlık ekle" click={() => open(null)} />
        </>
      }
    >
      {!items.length && (
        <button className="empty" onClick={() => open(null)}>
          <Plus />
          Alışkanlık ekle
        </button>
      )}
      {manage ? (
        <>
          {items.map((h) => (
            <div key={h.id} className="habitrow">
              <div className="row">
                <Art i={h.icon} />
                <div className="grow">
                  <b>{h.title}</b>
                  <small>{h.detail}</small>
                </div>
                <span className="streak">
                  <Flame />
                  {streak(data, h, today)} gün
                </span>
                <Icon
                  icon={Pencil}
                  label={h.title + " düzenle"}
                  onClick={() => open(h)}
                />
              </div>
              <div className="week">
                {dates.map((d) => (
                  <button
                    key={d}
                    disabled={!scheduled(h, d)}
                    aria-label={nice(d) + " " + h.title}
                    aria-pressed={entry(data, d).checks.includes(h.id)}
                    onClick={() => toggleHabit(h.id, d)}
                  >
                    <small>{nice(d, { weekday: "short" })}</small>
                    {entry(data, d).checks.includes(h.id) ? (
                      <Check />
                    ) : (
                      +d.slice(-2)
                    )}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </>
      ) : (
        <div className="habitgrid">
          {items.map((h) => (
            <button
              key={h.id}
              aria-label={h.title}
              aria-describedby={
                "goal-" +
                h.id +
                (checks.includes(h.id) ? " series-" + h.id : "")
              }
              aria-pressed={checks.includes(h.id)}
              className={"habit tint" + (h.icon % 4)}
              onClick={() => toggleHabit(h.id, today)}
            >
              <span className="tick">{checks.includes(h.id) && <Check />}</span>
              {checks.includes(h.id) && (
                <span id={"series-" + h.id} className="streak mini">
                  <Flame />
                  {streak(data, h, today)} gün
                </span>
              )}
              <Art i={h.icon} />
              <b>{h.title}</b>
              <small id={"goal-" + h.id}>
                {h.detail ||
                  (h.days.length === 7
                    ? "Her gün"
                    : "Haftada " + h.days.length + " gün")}
              </small>
            </button>
          ))}
        </div>
      )}
      {form !== false && (
        <Modal
          title={form ? "Alışkanlığı düzenle" : "Yeni alışkanlık"}
          close={() => setForm(false)}
          remove={
            form
              ? () =>
                  edit((d) => {
                    d.habits = d.habits.filter((h) => h.id !== form.id);
                    for (const day of Object.values(d.days))
                      day.checks = day.checks.filter((id) => id !== form.id);
                  })
              : undefined
          }
          save={(f) => {
            const selected = f.getAll("day").map(Number);
            if (!selected.length) {
              alert("En az bir gün seç.");
              return false;
            }
            return edit((d) => {
              const next = {
                id: form?.id ?? uid(),
                start: form?.start ?? today,
                title: String(f.get("title")).trim(),
                detail: String(f.get("detail")).trim(),
                days: selected,
                icon,
              };
              if (form)
                d.habits[d.habits.findIndex((h) => h.id === form.id)] = next;
              else d.habits.push(next);
            });
          }}
        >
          <label>
            Alışkanlık
            <input
              required
              name="title"
              pattern=".*\S.*"
              maxLength={40}
              defaultValue={form?.title}
            />
          </label>
          <label>
            Hedef
            <input
              name="detail"
              placeholder="Örn. 15 dakika"
              maxLength={50}
              defaultValue={form?.detail}
            />
          </label>
          <div className="week">
            {[1, 2, 3, 4, 5, 6, 0].map((i) => (
              <label key={i}>
                {days[i]}
                <input
                  type="checkbox"
                  name="day"
                  value={i}
                  defaultChecked={form ? form.days.includes(i) : true}
                />
              </label>
            ))}
          </div>
          <div className="icons">
            {art.map((name, i) => (
              <button
                type="button"
                key={name}
                aria-label={name}
                aria-pressed={i === icon}
                onClick={() => choose(i)}
              >
                <Art i={i} />
              </button>
            ))}
          </div>
        </Modal>
      )}
    </Panel>
  );
}
export function Water({ today }: { today: string }) {
  const data = useData(),
    count = entry(data, today).water;
  const [config, set] = useState(false);
  const goal = data.waterGoal;
  return (
    <Panel
      title="Su takibi"
      color="#79caff"
      cls="water"
      icon={Droplet}
      actions={
        <Icon icon={Settings2} label="Su hedefi" onClick={() => set(true)} />
      }
    >
      <div className="waterbody">
        <Glass fraction={Math.min(1, count / goal)} />
        <div className="waterinfo">
          <div aria-live="polite">
            <strong>{count}</strong>
            <span> / {goal} bardak</span>
          </div>
          <div className="drops">
            {Array.from({ length: goal }, (_, i) => (
              <Droplet fill={count > i ? "currentColor" : "none"} key={i} />
            ))}
          </div>
          <div className="row">
            <Icon
              cls="soft"
              disabled={!count}
              icon={Minus}
              label="Bir bardak çıkar"
              onClick={() =>
                changeDay(today, (d) => {
                  d.water--;
                })
              }
            />
            <Icon
              cls="primary"
              icon={Plus}
              disabled={count >= 999}
              label="Bir bardak ekle"
              onClick={() =>
                changeDay(today, (d) => {
                  d.water++;
                })
              }
            />
          </div>
        </div>
      </div>
      {config && (
        <Modal
          title="Su hedefi"
          close={() => set(false)}
          save={(f) =>
            edit((d) => {
              d.waterGoal = Number(f.get("goal"));
            })
          }
        >
          <label>
            Günlük bardak sayısı
            <input
              name="goal"
              min="1"
              max="30"
              type="number"
              required
              defaultValue={goal}
            />
          </label>
        </Modal>
      )}
    </Panel>
  );
}
export function Journal({
  today,
  full = false,
}: {
  today: string;
  full?: boolean;
}) {
  const data = useData();
  const [selected, pick] = useState(today);
  const [form, open] = useState(false);
  const date = full ? selected : today;
  const record = entry(data, date);
  return (
    <>
      {full && (
        <div className="row">
          <Icon
            label="Önceki gün"
            icon={ChevronLeft}
            onClick={() => pick(shift(date, -1))}
          />
          <input
            type="date"
            aria-label="Günlük tarihi"
            max={today}
            value={date}
            onChange={(e) => {
              const v = e.target.value;
              if (v && v <= today) pick(v);
            }}
          />
          <Icon
            label="Sonraki gün"
            icon={ChevronRight}
            disabled={date === today}
            onClick={() => pick(shift(date, 1))}
          />
        </div>
      )}
      <Panel
        title={
          full
            ? nice(date, { day: "numeric", month: "long" })
            : "Nasıl hissediyorsun?"
        }
        icon={Heart}
        color="#ff9cbd"
        cls="mood"
      >
        <div className="moods">
          {moods.map((m, i) => (
            <button
              key={m}
              aria-pressed={record.mood === i}
              onClick={() =>
                changeDay(date, (r) => {
                  r.mood = r.mood === i ? undefined : i;
                })
              }
            >
              <Face i={i} />
              <small>{m}</small>
            </button>
          ))}
        </div>
        <button className="sleep" onClick={() => open(true)}>
          <Moon />
          {record.sleep != null ? record.sleep + " saat uyku" : "Uyku ekle"}
          <span className="grow" />
          <NotebookPen />
          {record.note ? "Notu düzenle" : "Not ekle"}
        </button>
      </Panel>
      {full && (
        <>
          <Panel
            icon={NotebookPen}
            title="Günün notu"
            actions={
              <Icon
                label="Günlüğü düzenle"
                icon={Pencil}
                onClick={() => open(true)}
              />
            }
          >
            <p className="note">
              {record.note || "Bu gün için henüz bir not yok."}
            </p>
          </Panel>
          <Panel title="Önceki notlar" icon={Moon}>
            {Object.keys(data.days)
              .filter((k) => data.days[k].note && k !== date)
              .sort()
              .reverse()
              .map((k) => (
                <button
                  key={k}
                  className="history"
                  onClick={() => {
                    pick(k);
                    window.scrollTo(0, 0);
                  }}
                >
                  {nice(k)}
                  <small>{data.days[k].note.slice(0, 100)}</small>
                </button>
              ))}
          </Panel>
        </>
      )}
      {form && (
        <Modal
          title={nice(date, { day: "numeric", month: "long" })}
          close={() => open(false)}
          save={(f) =>
            changeDay(date, (r) => {
              r.sleep = f.get("sleep") ? Number(f.get("sleep")) : undefined;
              r.note = String(f.get("text"));
            })
          }
        >
          <label>
            Uyku süresi (saat)
            <input
              type="number"
              name="sleep"
              defaultValue={record.sleep}
              min="0"
              max="24"
              step=".25"
            />
          </label>
          <label>
            Günlük
            <textarea
              rows={7}
              name="text"
              maxLength={12000}
              defaultValue={record.note}
              placeholder="Bugün aklında ne var?"
            />
          </label>
        </Modal>
      )}
    </>
  );
}
function History({ today }: { today: string }) {
  const data = useData();
  const [selected, pick] = useState(today);
  const history = habitHistory(data, today);
  const active =
    history.find((d) => d.date === selected) ??
    history.find((d) => d.date === today)!;
  const count = history.filter((d) => d.done.length).length;
  return (
    <Panel
      icon={Sprout}
      title="Alışkanlık takvimi"
      actions={<small>12 hafta</small>}
    >
      <div className="heatmap">
        <div className="activity">
          <div className="weeklabels" aria-hidden>
            {[1, 2, 3, 4, 5, 6, 0].map((i) => (
              <small key={i}>{days[i]}</small>
            ))}
          </div>
          <div
            className="weeks"
            role="group"
            aria-label="Son 12 haftanın alışkanlıkları"
          >
            {history.map(({ date, planned, done, level }) => {
              const label =
                nice(date) + " · " + done.length + " / " + planned.length;
              return (
                <button
                  key={date}
                  disabled={date > today}
                  title={label}
                  aria-label={label}
                  aria-pressed={selected === date}
                  data-level={level}
                  onClick={() => pick(date)}
                />
              );
            })}
          </div>
        </div>
        <div className="details" aria-live="polite">
          <b>
            {nice(active.date, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </b>
          <small>
            {active.planned.length
              ? active.done.length +
                " / " +
                active.planned.length +
                " alışkanlık tamamlandı"
              : "Bu gün için planlanmış alışkanlık yok."}
          </small>
          {active.planned.map((h) => (
            <div className="row" key={h.id}>
              <span
                className="tick"
                aria-label={active.done.includes(h) ? "Tamamlandı" : "Açık"}
              >
                {active.done.includes(h) && <Check />}
              </span>
              {h.title}
            </div>
          ))}
        </div>
      </div>
      <div className="heatkey">
        <small>{count} aktif gün</small>
        <span className="grow" />
        <small>Az</small>
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} data-level={i} />
        ))}
        <small>Çok</small>
      </div>
    </Panel>
  );
}
export function Stats({ today }: { today: string }) {
  const data = useData();
  const dates = Array.from({ length: 7 }, (_, i) => shift(today, i - 6));
  const records = dates.map((d) => entry(data, d));
  const slept = records.flatMap((r) => (r.sleep == null ? [] : [r.sleep]));
  const tasks = data.tasks.filter((t) => dates.includes(t.date));
  return (
    <>
      <div className="tiles">
        {[
          [
            "Tamamlanan görev",
            tasks.filter((t) => t.done).length + " / " + tasks.length,
          ],
          ["Odak süresi", records.reduce((n, r) => n + r.focus, 0) + " dk"],
          ["Su", records.reduce((n, r) => n + r.water, 0) + " bardak"],
          [
            "Ortalama uyku",
            slept.length
              ? (slept.reduce((a, b) => a + b) / slept.length).toLocaleString(
                  "tr",
                  { maximumFractionDigits: 1 },
                ) + " saat"
              : "—",
          ],
        ].map(([k, v]) => (
          <div className="panel" key={k}>
            <small>{k}</small>
            <h2>{v}</h2>
          </div>
        ))}
      </div>
      <History today={today} />
      <Panel icon={ChartNoAxesCombined} title="Son 7 gün">
        {dates.map((date, i) => {
          const hs = available(data, date),
            r = records[i],
            n = hs.filter((h) => r.checks.includes(h.id)).length;
          return (
            <div className="stat" key={date}>
              <b>{nice(date, { day: "numeric", month: "short" })}</b>
              <progress value={n} max={hs.length || 1} />
              <small>
                {n}/{hs.length}
              </small>
              <small>{r.focus} dk</small>
              {r.mood === undefined ? "—" : <Face i={r.mood} />}
            </div>
          );
        })}
        <p>Günlük alışkanlıkların, odak dakikaların ve ruh halin.</p>
      </Panel>
    </>
  );
}
