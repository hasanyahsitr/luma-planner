import { useEffect, useRef, type ReactNode } from "react";
import { Plus, X, Trash2, type LucideIcon } from "lucide-react";
import { art, moods } from "./model";
export function Icon({
  icon: I,
  label,
  onClick,
  disabled = false,
  cls = "",
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  cls?: string;
}) {
  return (
    <button
      type="button"
      className={"icon " + cls}
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
      <I />
    </button>
  );
}
export function Panel({
  title,
  icon: I,
  children,
  actions,
  color,
  cls = "",
}: {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
  actions?: ReactNode;
  color?: string;
  cls?: string;
}) {
  return (
    <section className={"panel " + cls}>
      <div className="heading">
        <I color={color || "var(--accent)"} />
        <h2>{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
export function Add({ label, click }: { label: string; click: () => void }) {
  return <Icon cls="soft" icon={Plus} label={label} onClick={click} />;
}
export function Modal({
  title,
  children,
  close,
  save,
  remove,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  save?: (form: FormData) => boolean | void;
  remove?: () => boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    d.querySelector<HTMLElement>("input:not([type=hidden]),textarea")?.focus();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (save && save(new FormData(e.currentTarget)) !== false) close();
        }}
      >
        <div className="row">
          <h2>{title}</h2>
          <Icon label="Kapat" icon={X} onClick={close} />
        </div>
        {children}
        {save && (
          <div className="row">
            {remove && (
              <Icon
                cls="danger"
                icon={Trash2}
                label="Sil"
                onClick={() => {
                  if (confirm("Bu kayıt silinsin mi?") && remove()) close();
                }}
              />
            )}
            <span className="grow" />
            <button type="button" className="soft" onClick={close}>
              Vazgeç
            </button>
            <button className="primary">Kaydet</button>
          </div>
        )}
      </form>
    </dialog>
  );
}
export function Art({ i }: { i: number }) {
  return (
    <span aria-hidden className={"art a" + i}>
      {i > 3 ? art[i] : ""}
    </span>
  );
}
export function Face({ i }: { i: number }) {
  const fill = ["#f18f99", "#f7b381", "#ffda7f", "#78daba", "#ba9aff"][i];
  return (
    <svg viewBox="0 0 48 48" className="face" aria-label={moods[i]}>
      <circle cx="24" cy="25" r="21" fill={fill} />
      <circle cx="24" cy="23" r="20" fill="#fff" opacity=".12" />
      <path
        d="M10 15Q14 8 22 8"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity=".45"
        fill="none"
      />
      <g fill="none" stroke="#382d46" strokeLinecap="round" strokeWidth="2.5">
        {[16, 32].map((x) =>
          i === 4 ? (
            <path key={x} d={"M" + (x - 3) + " 23q3-7 6 0"} />
          ) : (
            <path key={x} d={"M" + x + " 21v2"} />
          ),
        )}
        <path
          d={
            [
              "M17 34q7-10 14 0",
              "M19 32q5-5 10 0",
              "M19 31h10",
              "M18 29q6 8 12 0",
              "M17 28h14q-7 13-14 0Z",
            ][i]
          }
          fill={i === 4 ? "#382d46" : "none"}
        />
      </g>
      {[12, 36].map((x) => (
        <ellipse
          key={x}
          cx={x}
          cy="28"
          rx="3.6"
          ry="2"
          fill="#e35977"
          opacity=".37"
        />
      ))}
    </svg>
  );
}
export function Glass({ fraction }: { fraction: number }) {
  return (
    <svg className="glass" viewBox="0 0 126 148" aria-hidden>
      <defs>
        <linearGradient id="pane">
          <stop stopColor="#b9e8ff" stopOpacity=".4" />
          <stop offset=".22" stopColor="#9acadf" stopOpacity=".13" />
          <stop offset=".75" stopColor="#8abffa" stopOpacity=".22" />
          <stop offset="1" stopColor="#bdeaff" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id="blue" x2="0" y2="1">
          <stop stopColor="#6de6ff" />
          <stop offset="1" stopColor="#4478ee" />
        </linearGradient>
        <clipPath id="cup">
          <path d="M20 19L31 124Q62 136 95 124L106 19Z" />
        </clipPath>
      </defs>
      <ellipse cx="63" cy="135" rx="36" ry="5" fill="#111634" opacity=".4" />
      <path
        d="M15 16L27 128Q63 143 99 128L111 16"
        stroke="#bde4ff"
        strokeWidth="2"
        fill="url(#pane)"
      />
      <ellipse
        cx="63"
        cy="16"
        rx="48"
        ry="8"
        stroke="#cfedff"
        strokeWidth="2.5"
        fill="#a7d7ff44"
      />
      <g clipPath="url(#cup)">
        <g
          style={{
            transform:
              "translateY(" + (fraction ? 110 * (1 - fraction) : 130) + "px)",
            transition: "transform .6s",
          }}
        >
          <path d="M10 22Q34 12 62 22T119 21V140H10" fill="url(#blue)" />
          <ellipse cx="63" cy="22" rx="46" ry="6" fill="#affaff" opacity=".7" />
          {[32, 66, 51, 77, 43, 88, 58].map((x, i) => (
            <circle
              key={x}
              cx={x}
              cy={32 + i * 13}
              r={(i % 3) + 1.5}
              fill="#defaff"
            />
          ))}
        </g>
      </g>
      <path
        d="M24 32l6 58m1 7 1 10M102 33l-3 30M37 128q20 6 47 1"
        stroke="#fff"
        opacity=".75"
        strokeWidth="3.4"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M13 41q2 10 10 11-9 2-10 12-1-10-10-12 9-2 10-11M111 78q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8"
        fill="#e1f7ff"
      />
    </svg>
  );
}
