import { useEffect, useId, useState, type ReactNode } from "react";
import {
  CalendarDays,
  Check,
  Clock3,
  Droplet,
  Minus,
  Moon,
  Palette,
  Plus,
  Sparkles,
  Star,
  Sun,
  Sunset,
} from "lucide-react";
import { dailyLights, entry, nice, villageTime, type Light } from "./model";
import { useData, edit, toggleHabit, changeDay } from "./storage";
import { Icon, Modal, Art } from "./ui";

const choices = [
  ["auto", "Otomatik", Clock3],
  ["day", "Gündüz", Sun],
  ["dusk", "Gün batımı", Sunset],
  ["night", "Gece", Moon],
] as const;

// Each glass surface has its own highlights, distinct silhouette and metal cap.
const shapes = [
  "M24 10a18.5 18.5 0 1 0 .01 0Z",
  "M24 9C25 19 41 19 41 31Q41 40 29 44L24 50L19 44Q7 40 7 31C7 19 23 19 24 9Z",
  "M24 10C46 12 46 36 24 49C2 36 2 12 24 10Z",
  "M24 8L30 20L44 22Q47 23 44 26L35 34L37 47L24 41L11 47L13 34L4 25Q2 22 5 22L18 20Z",
  "M24 8Q28 15 36 24C54 49 -6 56 12 24Q20 15 24 8Z",
];
const colors = ["#bd97ff", "#69e2b3", "#ff98b9", "#ffb86b", "#70d5ff"];
function Ornament({ light }: { light: Light }) {
  const id = useId(),
    i = light.icon < 0 ? 4 : light.icon % 4;
  return (
    <svg
      aria-hidden
      className="bauble"
      viewBox="0 0 48 54"
      style={{ color: colors[i] }}
    >
      <defs>
        <radialGradient id={id} cx=".36" cy=".29" r=".74">
          <stop stopColor="white" stopOpacity=".98" />
          <stop offset=".21" stopColor="currentColor" />
          <stop offset=".7" stopColor="currentColor" stopOpacity=".42" />
          <stop offset="1" stopColor="currentColor" />
        </radialGradient>
        <linearGradient id={id + "cap"}>
          <stop stopColor="#c78440" />
          <stop offset=".4" stopColor="#fff8cc" />
          <stop offset="1" stopColor="#e4a04b" />
        </linearGradient>
      </defs>
      <path
        d="M21 7V4a3 3 0 1 1 6 0v3"
        fill="none"
        stroke="#ffe4a0"
        strokeWidth="1.3"
      />
      <path d={shapes[i]} fill="#242240" />
      <path
        d={shapes[i]}
        fill={"url(#" + id + ")"}
        stroke="currentColor"
        strokeWidth="1.3"
      />
      <path
        d="M19 6H29L30 12L27 11L24 13L21 11L18 12Z"
        fill={"url(#" + id + "cap)"}
      />
      <path
        d={
          [
            "M7 25Q23 32 41 25M7 30Q23 37 41 30",
            "M9 32L14 28L19 32L24 28L29 32L34 28L39 32",
            "M24 19V38M16 24L32 33M16 33L32 24",
            "M24 19L27 27L34 29L27 31L24 38L21 31L14 29L21 27Z",
            "M14 33Q16 39 23 40",
          ][i]
        }
        stroke="#fff7dc"
        strokeWidth="2"
        fill={i === 3 ? "#fff2c0" : "none"}
        strokeLinecap="round"
      />
      {i !== 3 && (
        <ellipse
          cx={i === 4 ? 19 : 17}
          cy={i === 4 ? 25 : 20}
          rx="2"
          ry="4.5"
          transform={"rotate(32 " + (i === 4 ? "19 25" : "17 20") + ")"}
          fill="white"
          opacity=".86"
        />
      )}
    </svg>
  );
}
// Same quadratic curve for the wire, tiny bulbs and the clickable ornaments.
const position = (t: number) => ({
  left: 100 * t + "%",
  top: 3 + 112 * t * (1 - t) + "px",
});
function Garland({
  lights,
  today,
  open,
}: {
  lights: Light[];
  today: string;
  open: () => void;
}) {
  const [group, setGroup] = useState(0);
  const perPage = 7;
  const pages = Math.ceil(lights.length / perPage),
    page = Math.min(group, pages - 1);
  const items = lights.slice(page * perPage, (page + 1) * perPage);
  return (
    <div className="garland" role="group" aria-label="Köy süsleri">
      <svg
        className="wire"
        viewBox="0 0 500 36"
        preserveAspectRatio="none"
        aria-hidden
      >
        <path
          d="M0 3Q250 59 500 3"
          stroke="#ffe4ac"
          strokeWidth="1.1"
          fill="none"
        />
      </svg>
      {Array.from({ length: 34 }, (_, i) => (
        <i
          aria-hidden
          key={i}
          style={{
            ...position(i / 33),
            animationDelay: -((i * 1.2) % 4) + "s",
          }}
        />
      ))}
      {items.map((l, i) => {
        const t = (i + 1) / (items.length + 1);
        return (
          <button
            type="button"
            key={l.id ?? "@water"}
            className={"pendant " + (l.on ? "burning" : "")}
            aria-pressed={l.id === null ? undefined : l.on}
            aria-label={"Süs · " + l.title}
            onClick={() => (l.id === null ? open() : toggleHabit(l.id, today))}
            style={position(t)}
          >
            <span className="swing" style={{ animationDelay: -i * 0.86 + "s" }}>
              <Ornament light={l} />
            </span>
            <span
              aria-hidden
              className={
                "hint " + (t < 0.25 ? "first" : t > 0.75 ? "last" : "")
              }
            >
              <b>{l.title}</b>
              {l.detail && <span>{l.detail}</span>}
            </span>
          </button>
        );
      })}
      {pages > 1 && (
        <button
          className="nextset"
          aria-label="Sonraki süsler"
          onClick={() => setGroup((page + 1) % pages)}
        >
          {page + 1} / {pages} ›
        </button>
      )}
    </div>
  );
}

function LightList({ lights, today }: { lights: Light[]; today: string }) {
  const data = useData();
  const water = entry(data, today).water;
  return (
    <div className="lightlist">
      {lights.map((l) =>
        l.id === null ? (
          <div key="@water" className="row">
            <Droplet color="#86dfff" />
            <span className="grow">
              {l.title}
              <small>{l.detail}</small>
            </span>
            <Icon
              label="Bardak azalt"
              cls="soft"
              icon={Minus}
              disabled={!water}
              onClick={() => changeDay(today, (r) => r.water--)}
            />
            <Icon
              label="Bardak artır"
              cls="soft"
              icon={Plus}
              disabled={water >= 999}
              onClick={() => changeDay(today, (r) => r.water++)}
            />
          </div>
        ) : (
          <button
            type="button"
            className="row"
            key={l.id}
            aria-pressed={l.on}
            onClick={() => toggleHabit(l.id!, today)}
          >
            <Art i={l.icon} />
            <span className="grow">
              {l.title}
              <small>{l.detail}</small>
            </span>
            <span className="tick">{l.on && <Check />}</span>
          </button>
        ),
      )}
    </div>
  );
}

// Window coordinates are percentages of the uncropped Luma artwork.
const anchors = [
  [79.8, 67],
  [51.9, 79],
  [62.3, 56.4],
  [83.5, 33.5],
  [70.6, 51],
  [55, 64],
  [74.5, 70],
  [84.4, 68],
  [58.4, 69.4],
  [61.4, 74],
];
function Winter({ lights, phase }: { lights: Light[]; phase: string }) {
  return (
    <div className={"scene theme0 " + phase} aria-hidden>
      <div className="sunlight" />
      <div className="twilight" />
      {lights.map((l, i) => {
        const [x, y] = l.id === null ? [86, 66] : anchors[i % anchors.length];
        return (
          l.on && (
            <i
              key={l.id ?? "@water"}
              className="windowglow"
              style={{ left: x + "%", top: y + "%" }}
            />
          )
        );
      })}
      <span className="treestar">✦</span>
    </div>
  );
}
export function Hero({ today, themes }: { today: string; themes: ReactNode }) {
  const data = useData();
  const [modal, show] = useState("");
  const [h, setHour] = useState(() => new Date().getHours());
  useEffect(() => {
    const read = () => setHour(new Date().getHours());
    const id = setInterval(read, 30000);
    window.addEventListener("focus", read);
    return () => {
      clearInterval(id);
      window.removeEventListener("focus", read);
    };
  }, []);
  const phase = villageTime(h, data.daylight);
  const greeting =
    h < 5
      ? "İyi geceler"
      : h < 12
        ? "Günaydın"
        : h < 18
          ? "İyi günler"
          : "İyi akşamlar";
  const lights = dailyLights(data, today),
    score = lights.filter((l) => l.on).length;
  const full = score === lights.length,
    winter = data.theme === 0;
  const open = () => show("Günün ışıkları");
  return (
    <section className={"hero theme" + data.theme + (full ? " lit" : "")}>
      {winter ? (
        <Winter lights={lights} phase={phase} />
      ) : (
        <div className={"scene theme" + data.theme} />
      )}
      <div className="particles" aria-hidden>
        {Array.from({ length: winter ? 64 : 38 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 37) % 100) + "%",
              animationDelay: -((i * 13) % 19) + "s",
              animationDuration: 8 + (i % 11) + "s",
              opacity: 0.35 + (i % 6) * 0.1,
              width: 1.5 + (i % 3) + "px",
            }}
          />
        ))}
      </div>
      {!winter && (
        <div className="glints" aria-hidden>
          {lights
            .slice(0, 12)
            .map(
              (l, i) =>
                l.on && (
                  <i
                    key={l.id ?? "@water"}
                    style={{
                      left:
                        [69, 81, 56, 91, 61, 75, 48, 85, 66, 77, 93, 53][i] +
                        "%",
                      top:
                        [23, 58, 41, 32, 64, 46, 24, 36, 59, 14, 69, 55][i] +
                        "%",
                      animationDelay: i * 0.13 + "s",
                    }}
                  />
                ),
            )}
        </div>
      )}
      {winter && (
        <Icon
          cls="palette phasepick"
          icon={phase === "day" ? Sun : phase === "dusk" ? Sunset : Moon}
          label="Köyün saati"
          onClick={() => show("Köyün saati")}
        />
      )}
      <Icon
        cls="palette"
        icon={Palette}
        label="Manzara seç"
        onClick={() => show("Manzara seç")}
      />
      <div className="welcome">
        <h1>
          {greeting}
          {data.name ? ", " + data.name : "!"} <Sparkles />
        </h1>
        <div className="date">
          <CalendarDays />
          {nice(today)}
        </div>
        <button
          className="lights"
          onClick={open}
          aria-label={"Günün ışıkları " + score + " / " + lights.length}
        >
          {winter ? (
            <Star className="signal" fill="currentColor" />
          ) : (
            <span className="stars">
              {lights.slice(0, 7).map((l) => (
                <Star
                  key={l.id ?? "@water"}
                  className={l.on ? "on" : ""}
                  fill="currentColor"
                />
              ))}
            </span>
          )}
          <span aria-live="polite">
            {full
              ? "Tüm ışıklar yandı!"
              : score + " / " + lights.length + " ışık"}
          </span>
        </button>
      </div>
      {winter && <Garland lights={lights} today={today} open={open} />}
      {modal && (
        <Modal title={modal} close={() => show("")}>
          {modal === "Manzara seç" ? (
            themes
          ) : modal === "Köyün saati" ? (
            <>
              <p>
                Otomatik modda köy, cihazının saatine göre 07.00’de aydınlanır.
                Gün batımı 17.00’de, gece 19.00’da başlar.
              </p>
              <div className="timechoices">
                {choices.map(([key, title, I]) => (
                  <button
                    type="button"
                    key={key}
                    className="soft"
                    aria-pressed={(data.daylight ?? "auto") === key}
                    onClick={() => {
                      if (
                        edit((d) => {
                          d.daylight = key;
                        })
                      )
                        show("");
                    }}
                  >
                    <I />
                    {title}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p>
                {winter
                  ? "Her süs bir alışkanlığa veya su hedefine bağlı. Hepsini tamamladığında köyün yıldızı yanar."
                  : "Alışkanlıkların ve su hedefin tamamlandığında manzara ışıldar."}
              </p>
              <LightList lights={lights} today={today} />
            </>
          )}
        </Modal>
      )}
    </section>
  );
}
