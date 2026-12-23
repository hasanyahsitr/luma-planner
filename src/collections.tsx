import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Target,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import { dateOf, keyOf, nice, uid } from "./model";
import { edit, useData } from "./storage";
import { Add, Icon, Modal, Panel } from "./ui";
export function Library() {
  const { books } = useData();
  const [id, open] = useState("");
  const book = books.find((b) => b.id === id);
  return (
    <Panel
      icon={BookOpen}
      title="Kitaplığım"
      actions={
        <>
          <small>{books.filter((b) => b.page === b.total).length} bitti</small>
          <Add label="Kitap ekle" click={() => open("+")} />
        </>
      }
    >
      {!books.length && (
        <button className="empty" onClick={() => open("+")}>
          İlk kitabını ekle
        </button>
      )}
      <div className="shelf">
        {books.map((b, i) => (
          <button
            key={b.id}
            className={"book tint" + (i % 4)}
            onClick={() => open(b.id)}
          >
            <b>{b.title}</b>
            <small>{b.author}</small>
            <span className="grow" />
            {b.page === b.total ? <Check /> : <BookOpen />}
            <progress value={b.page} max={b.total} />
            {b.page} / {b.total}
          </button>
        ))}
      </div>
      {id && (
        <Modal
          title={book ? "Okuma ilerlemesi" : "Yeni kitap"}
          close={() => open("")}
          remove={
            book
              ? () =>
                  edit((d) => {
                    d.books = d.books.filter((b) => b.id !== id);
                  })
              : undefined
          }
          save={(f) => {
            const next = {
              id: book?.id ?? uid(),
              title: String(f.get("title")).trim(),
              author: String(f.get("author")),
              page: Number(f.get("page")),
              total: Number(f.get("total")),
            };
            if (next.page > next.total) {
              alert("Okunan sayfa toplamdan büyük olamaz.");
              return false;
            }
            return edit((d) => {
              if (book)
                Object.assign(
                  d.books.find((b) => b.id === id)!,
                  next,
                );
              else d.books.push(next);
            });
          }}
        >
          <label>
            Kitap adı
            <input
              required
              pattern=".*\S.*"
              maxLength={120}
              name="title"
              defaultValue={book?.title}
            />
          </label>
          <label>
            Yazar
            <input name="author" maxLength={120} defaultValue={book?.author} />
          </label>
          <div className="pair">
            <label>
              Toplam sayfa
              <input
                required
                type="number"
                min="1"
                max="100000"
                name="total"
                defaultValue={book?.total}
              />
            </label>
            <label>
              Okunan sayfa
              <input
                required
                type="number"
                min="0"
                max="100000"
                name="page"
                defaultValue={book?.page ?? 0}
              />
            </label>
          </div>
        </Modal>
      )}
    </Panel>
  );
}
async function thumbnail(file: File) {
  if (
    file.size > 10000000 ||
    !["image/jpeg", "image/png", "image/webp"].includes(file.type)
  )
    throw Error();
  const image = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  const ratio = Math.min(1, 640 / Math.max(image.width, image.height));
  canvas.width = Math.max(1, Math.round(image.width * ratio));
  canvas.height = Math.max(1, Math.round(image.height * ratio));
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  const value = canvas.toDataURL("image/jpeg", 0.77);
  if (value.length > 300000) throw Error();
  return value;
}
export function Goals() {
  const { goals } = useData();
  const [id, open] = useState("");
  const [image, set] = useState<string>();
  const [busy, wait] = useState(false);
  const goal = goals.find((g) => g.id === id);
  return (
    <Panel
      icon={Target}
      title="Hayal panom"
      actions={
        <Add
          label="Hedef ekle"
          click={() => {
            set(undefined);
            open("+");
          }}
        />
      }
    >
      {!goals.length && (
        <button
          className="empty"
          onClick={() => {
            set(undefined);
            open("+");
          }}
        >
          İlk hedefine bir görsel ve ilerleme ekle
        </button>
      )}
      <div className="goals">
        {goals.map((g, i) => (
          <button
            key={g.id}
            className={"goal tint" + (i % 4)}
            onClick={() => {
              set(g.image);
              open(g.id);
            }}
          >
            {g.image ? (
              <img alt="" src={g.image} />
            ) : (
              <div className={"scene theme" + (i % 4)} />
            )}
            <div className="row">
              <b>{g.title}</b>%{g.progress}
            </div>
            <progress max={100} value={g.progress} />
          </button>
        ))}
      </div>
      {id && (
        <Modal
          title={goal ? "Hedefi düzenle" : "Yeni hedef"}
          close={() => {
            if (!busy) open("");
          }}
          remove={
            goal
              ? () =>
                  edit((d) => {
                    d.goals = d.goals.filter((g) => g.id !== id);
                  })
              : undefined
          }
          save={(f) => {
            if (busy) return false;
            const next = {
              id: goal?.id ?? uid(),
              title: String(f.get("title")).trim(),
              progress: Number(f.get("progress")),
              image,
            };
            return edit((d) => {
              if (goal)
                Object.assign(
                  d.goals.find((g) => g.id === id)!,
                  next,
                );
              else d.goals.push(next);
            });
          }}
        >
          <label>
            Hedef
            <input
              required
              pattern=".*\S.*"
              maxLength={120}
              name="title"
              defaultValue={goal?.title}
            />
          </label>
          <label>
            İlerleme (%)
            <input
              required
              name="progress"
              type="number"
              min="0"
              max="100"
              defaultValue={goal?.progress ?? 0}
            />
          </label>
          <label>
            Görsel (isteğe bağlı)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              disabled={busy}
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                wait(true);
                try {
                  set(await thumbnail(f));
                } catch {
                  alert("10 MB altında bir JPEG, PNG veya WebP seç.");
                } finally {
                  wait(false);
                }
              }}
            />
          </label>
          {busy
            ? "Hazırlanıyor…"
            : image && (
                <>
                  <img src={image} className="preview" alt="Seçilen görsel" />
                  <button
                    type="button"
                    className="link"
                    onClick={() => set(undefined)}
                  >
                    Görseli kaldır
                  </button>
                </>
              )}
        </Modal>
      )}
    </Panel>
  );
}
const tl = (cents: number) =>
  (cents / 100).toLocaleString("tr-TR", { currency: "TRY", style: "currency" });
export function Budget({ today }: { today: string }) {
  const { money } = useData();
  const [id, open] = useState("");
  const [month, setMonth] = useState(today.slice(0, 7));
  const item = money.find((x) => x.id === id);
  const items = money
    .filter((m) => m.date.startsWith(month))
    .sort((a, b) => b.date.localeCompare(a.date));
  const income = items.reduce((sum, m) => sum + Math.max(0, m.cents), 0),
    out = items.reduce((sum, m) => sum + Math.min(0, m.cents), 0);
  function move(n: number) {
    const d = dateOf(month + "-01");
    d.setMonth(d.getMonth() + n);
    setMonth(keyOf(d).slice(0, 7));
  }
  return (
    <Panel
      title={nice(month + "-01", { month: "long", year: "numeric" })}
      icon={Wallet}
      actions={
        <>
          <Icon icon={ChevronLeft} label="Önceki ay" onClick={() => move(-1)} />
          <Icon
            icon={ChevronRight}
            label="Sonraki ay"
            onClick={() => move(1)}
          />
          <Add label="İşlem ekle" click={() => open("+")} />
        </>
      }
    >
      <div className="tiles">
        {["Gelir", "Gider", "Bakiye"].map((s, i) => (
          <div key={s} className="panel">
            <small>{s}</small>
            <h2>{tl([income, -out, income + out][i])}</h2>
          </div>
        ))}
      </div>
      {items.map((m) => (
        <div className="task" key={m.id}>
          <small>{+m.date.slice(-2)}.</small>
          <b className="grow">{m.title}</b>
          <span className={m.cents < 0 ? "danger" : "positive"}>
            {tl(m.cents)}
          </span>
          <Icon
            icon={Pencil}
            label={m.title + " düzenle"}
            onClick={() => open(m.id)}
          />
        </div>
      ))}
      {!items.length && (
        <button className="empty" onClick={() => open("+")}>
          Gelir veya gider ekle
        </button>
      )}
      {id && (
        <Modal
          title="Bütçe kaydı"
          close={() => open("")}
          remove={
            item
              ? () =>
                  edit((d) => {
                    d.money = d.money.filter((m) => m.id !== id);
                  })
              : undefined
          }
          save={(f) => {
            const next = {
              id: item?.id ?? uid(),
              title: String(f.get("title")).trim(),
              cents:
                Number(f.get("sign")) *
                Math.round(Number(f.get("amount")) * 100),
              date: String(f.get("date")),
            };
            const ok = edit((d) => {
              if (item)
                Object.assign(
                  d.money.find((m) => m.id === id)!,
                  next,
                );
              else d.money.push(next);
            });
            if (ok) setMonth(next.date.slice(0, 7));
            return ok;
          }}
        >
          <label>
            Açıklama
            <input
              name="title"
              required
              pattern=".*\S.*"
              maxLength={120}
              defaultValue={item?.title}
            />
          </label>
          <div className="pair">
            <label>
              Tür
              <select
                name="sign"
                defaultValue={item && item.cents > 0 ? 1 : -1}
              >
                <option value="-1">Gider</option>
                <option value="1">Gelir</option>
              </select>
            </label>
            <label>
              Tutar (₺)
              <input
                type="number"
                name="amount"
                required
                min=".01"
                max="10000000000"
                step=".01"
                defaultValue={item ? Math.abs(item.cents) / 100 : undefined}
              />
            </label>
          </div>
          <label>
            Tarih
            <input
              name="date"
              type="date"
              required
              max="9999-12-31"
              defaultValue={
                item?.date ?? (today.startsWith(month) ? today : month + "-01")
              }
            />
          </label>
        </Modal>
      )}
    </Panel>
  );
}
