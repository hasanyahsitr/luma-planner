import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  Download,
  House,
  ListChecks,
  Menu,
  NotebookPen,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Sparkles,
  Sprout,
  Target,
  Timer,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import { finishTimer, keyOf, pad, themes } from "./model";
import {
  backup,
  edit,
  replace,
  restore,
  storageError,
  useData,
} from "./storage";
import { Icon, Modal, Panel } from "./ui";
import { Hero } from "./village";
import { Calendar, TaskList, editTimer } from "./agenda";
import { Habits, Water, Journal, Stats } from "./daily";
import { Library, Goals, Budget } from "./collections";

const nav = [
  ["Bugün", House],
  ["Takvim", CalendarDays],
  ["Görevler", ListChecks],
  ["Alışkanlıklar", Sprout],
  ["Günlük", NotebookPen],
  ["Hedefler", Target],
  ["Kitaplık", BookOpen],
  ["Bütçe", Wallet],
  ["İstatistikler", ChartNoAxesCombined],
  ["Ayarlar", Settings],
] as const;
const brand = (
  <span className="brand">
    <i />
    Luma
  </span>
);
function Themes() {
  const data = useData();
  return (
    <div className="themes">
      {themes.map((t, i) => (
        <button
          key={t}
          aria-pressed={data.theme === i}
          onClick={() =>
            edit((d) => {
              d.theme = i;
            })
          }
        >
          <span className={"scene theme" + i} />
          {t}
          {data.theme === i && <Check />}
        </button>
      ))}
    </div>
  );
}
function Preferences() {
  const data = useData();
  const [name, set] = useState(data.name);
  const [saved, mark] = useState(false);
  return (
    <>
      <Panel title="Kişiselleştir" icon={Settings}>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            mark(
              edit((d) => {
                d.name = name.trim();
              }),
            );
          }}
        >
          <input
            aria-label="Adın"
            maxLength={24}
            placeholder="Sana nasıl seslenelim?"
            value={name}
            onChange={(e) => {
              set(e.target.value);
              mark(false);
            }}
          />
          <button className="primary">{saved ? "Kaydedildi" : "Kaydet"}</button>
        </form>
        <label className="inline">
          <input
            type="checkbox"
            checked={data.motion}
            onChange={(e) =>
              edit((d) => {
                d.motion = e.target.checked;
              })
            }
          />
          Manzara ve kart animasyonları
        </label>
        <Themes />
      </Panel>
      <Panel title="Verilerim" icon={Download}>
        <p>
          Verilerin bu tarayıcıda saklanır. Başka bir tarayıcıya veya cihaza
          geçmeden, dosyayı taşımadan ya da site verilerini temizlemeden önce
          yedek al. JSON yedeği şifresizdir.
        </p>
        <div className="wrap">
          <button className="primary" onClick={backup}>
            <Download />
            Yedek indir
          </button>
          <label className="file soft">
            <Upload />
            Yedekten yükle
            <input
              type="file"
              accept="application/json,.json"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file && (await restore(file))) location.reload();
              }}
            />
          </label>
        </div>
      </Panel>
      <Panel title="Luma Planner · 0.2.0" icon={Sparkles}>
        <p>
          MIT lisanslı, açık kaynak günlük planlayıcı. İnternetsiz kullanım için
          kurulu web sürümünü veya taşınabilir HTML dosyasını kullan.
        </p>
        <a
          href="https://github.com/hasanyahsitr/luma-planner"
          target="_blank"
          rel="noreferrer"
        >
          Kaynak kodu ve kurulum
        </a>
      </Panel>
    </>
  );
}
function Focus() {
  const data = useData(),
    t = data.timer;
  const [now, tick] = useState(Date.now),
    [show, set] = useState(false),
    [done, mark] = useState(false);
  const left = t.end
    ? Math.min(t.seconds, Math.max(0, Math.ceil((t.end - now) / 1000)))
    : t.seconds;
  useEffect(() => {
    if (!t.end) return;
    tick(Date.now());
    const i = setInterval(() => tick(Date.now()), 500);
    return () => clearInterval(i);
  }, [t.end]);
  useEffect(() => {
    if (t.end && now >= t.end && replace(finishTimer(data, now))) mark(true);
  }, [data, now, t]);
  useEffect(() => {
    const f = () => {
      mark(false);
      set(true);
    };
    window.addEventListener("focus-started", f);
    return () => window.removeEventListener("focus-started", f);
  }, []);
  function toggle() {
    mark(false);
    const n = Date.now();
    tick(n);
    edit((d) => {
      if (t.end) {
        d.timer.seconds = Math.max(1, Math.ceil((t.end - n) / 1000));
        d.timer.end = 0;
      } else d.timer.end = n + t.seconds * 1000;
    });
  }
  const time = pad(Math.floor(left / 60)) + ":" + pad(left % 60);
  const control = (
    <Icon
      cls="primary round"
      icon={t.end ? Pause : Play}
      label={t.end ? "Duraklat" : "Başlat"}
      onClick={toggle}
    />
  );
  return (
    <>
      <div className="focusbox">
        <button onClick={() => set(true)}>
          <small>
            <Timer />
            {done ? "Tur bitti" : t.label}
          </small>
          <b>{time}</b>
        </button>
        {control}
      </div>
      <button className="mobiletime" onClick={() => set(true)}>
        <Timer />
        {time}
      </button>
      {show && (
        <Modal title="Odak süresi" close={() => set(false)}>
          <p>
            {done ? "Tur tamamlandı. Süre istatistiklerine eklendi." : t.label}
          </p>
          <strong className="clock">{time}</strong>
          <div className="center">
            {control}
            <Icon
              icon={RotateCcw}
              label="Sıfırla"
              cls="soft round"
              onClick={() => {
                mark(false);
                editTimer(t.label, t.minutes, false);
              }}
            />
          </div>
          <div className="center">
            {[5, 15, 25, 50].map((n) => (
              <button
                type="button"
                className="soft"
                key={n}
                disabled={!!t.end}
                onClick={() => {
                  mark(false);
                  editTimer("Odaklan", n, false);
                }}
              >
                {n} dk
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  );
}
function App() {
  const data = useData();
  const [page, go] = useState(0),
    [menu, toggle] = useState(false),
    [today, set] = useState(keyOf());
  useEffect(() => {
    const update = () => set(keyOf());
    const handle = (e: KeyboardEvent) => {
      if (e.key === "Escape") toggle(false);
    };
    const i = setInterval(update, 30000);
    const media = matchMedia("(max-width:1040px)");
    const closeMenu = () => toggle(false);
    media.addEventListener("change", closeMenu);
    window.addEventListener("focus", update);
    window.addEventListener("keydown", handle);
    return () => {
      clearInterval(i);
      media.removeEventListener("change", closeMenu);
      window.removeEventListener("focus", update);
      window.removeEventListener("keydown", handle);
    };
  }, []);
  function link(i: number) {
    const [title, I] = nav[i];
    return (
      <button
        key={i}
        aria-current={page === i ? "page" : undefined}
        onClick={() => {
          go(i);
          toggle(false);
          window.scrollTo(0, 0);
        }}
      >
        <I />
        {title}
      </button>
    );
  }
  const screens = [
    <>
      <Hero today={today} themes={<Themes />} />
      <div className="dashboard">
        <Habits today={today} />
        <Water today={today} />
        <TaskList compact today={today} day={today} />
        <Journal today={today} />
      </div>
    </>,
    <Calendar today={today} />,
    <TaskList today={today} />,
    <Habits today={today} manage />,
    <Journal full today={today} />,
    <Goals />,
    <Library />,
    <Budget today={today} />,
    <Stats today={today} />,
    <Preferences />,
  ];
  if (storageError())
    return (
      <main>
        <h1>Kayıt alanı okunamadı</h1>
        <p>
          Önceki kayıtların korunuyor. Tarayıcı depolama izinlerini kontrol et.
        </p>
        <button className="primary" onClick={backup}>
          Kurtarma yedeği indir
        </button>
      </main>
    );
  return (
    <div
      className={
        "layout " + (!data.motion ? "still " : "") + (menu ? "expanded" : "")
      }
      data-theme={data.theme}
    >
      <div className="mobilebar">
        <Icon label="Menüyü aç" icon={Menu} onClick={() => toggle(true)} />
        {brand}
      </div>
      {menu && (
        <button
          className="backdrop"
          aria-label="Menüyü kapat"
          onClick={() => toggle(false)}
        />
      )}
      <aside>
        <div className="row">
          {brand}
          <Icon
            cls="closemenu"
            icon={X}
            label="Kapat"
            onClick={() => toggle(false)}
          />
        </div>
        <nav>
          <small>PLANLAMA</small>
          {[0, 1, 2, 3].map(link)}
          <small>KİŞİSEL</small>
          {[4, 5, 6, 7, 8].map(link)}
        </nav>
        <div className="grow" />
        <Focus />
        <nav>{link(9)}</nav>
      </aside>
      <main inert={menu} key={page + "-" + today}>
        {page !== 0 && <h1>{nav[page][0]}</h1>}
        {screens[page]}
      </main>
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
