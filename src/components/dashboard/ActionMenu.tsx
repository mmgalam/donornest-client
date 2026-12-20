"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { FiMoreVertical } from "react-icons/fi";

export type MenuAction = {
  label: string;
  onClick: () => void;
  danger?: boolean;
  hidden?: boolean;
};

export default function ActionMenu({ actions }: { actions: MenuAction[] }) {
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const visible = actions.filter((a) => !a.hidden);

  const toggle = () => {
    if (pos) return setPos(null);
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;

    const menuHeight = visible.length * 44 + 16;
    const opensUp = rect.bottom + menuHeight > window.innerHeight;

    setPos({
      top: opensUp ? rect.top - menuHeight - 4 : rect.bottom + 4,
      right: window.innerWidth - rect.right,
    });
  };

  useEffect(() => {
    if (!pos) return;

    const close = (e: Event) => {
      const target = e.target as Node | null;
      if (
        target &&
        (menuRef.current?.contains(target) || btnRef.current?.contains(target))
      )
        return;
      setPos(null);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPos(null);
    };

    document.addEventListener("mousedown", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    document.addEventListener("keydown", onEsc);

    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
      document.removeEventListener("keydown", onEsc);
    };
  }, [pos]);

  if (visible.length === 0) return null;

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        onClick={toggle}
        className="btn btn-ghost btn-sm btn-square"
        aria-label="Open actions menu"
        aria-expanded={!!pos}
      >
        <FiMoreVertical className="h-4 w-4" />
      </button>

      {pos &&
        createPortal(
          <ul
            ref={menuRef}
            role="menu"
            style={{ position: "fixed", top: pos.top, right: pos.right }}
            className="menu z-50 w-48 rounded-box border border-base-300 bg-base-100 p-2 shadow-lg"
          >
            {visible.map((a) => (
              <li key={a.label} role="none">
                <button
                  role="menuitem"
                  className={a.danger ? "text-error" : ""}
                  onClick={() => {
                    setPos(null);
                    a.onClick();
                  }}
                >
                  {a.label}
                </button>
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </>
  );
}
