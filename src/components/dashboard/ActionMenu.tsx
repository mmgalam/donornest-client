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

type MenuPos = {
  top: number;
  right: number;
};

export default function ActionMenu({ actions }: { actions: MenuAction[] }) {
  const [pos, setPos] = useState<MenuPos | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const visible = actions.filter((a) => !a.hidden);

  const toggle = () => {
    if (pos) return setPos(null);
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;

    const menuWidth = 208; // w-52
    const menuHeight = visible.length * 44 + 16;
    const opensUp = rect.bottom + menuHeight + 8 > window.innerHeight;
    const rawTop = opensUp ? rect.top - menuHeight - 6 : rect.bottom + 6;
    const clampedTop = Math.max(8, Math.min(rawTop, window.innerHeight - 12));
    const clampedRight = Math.max(
      8,
      Math.min(
        window.innerWidth - rect.right,
        window.innerWidth - menuWidth - 8,
      ),
    );

    setPos({ top: clampedTop, right: clampedRight });
  };

  useEffect(() => {
    if (!pos) return;

    const close = (e: Event) => {
      const target = e.target as Node | null;
      if (
        target &&
        (menuRef.current?.contains(target) || btnRef.current?.contains(target))
      ) {
        return;
      }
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
        className={`btn btn-ghost btn-sm btn-square rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
          pos
            ? "bg-base-200 text-primary"
            : "text-base-content/75 hover:bg-base-200"
        }`}
        aria-label="Open actions menu"
        aria-expanded={!!pos}
        aria-haspopup="menu"
      >
        <FiMoreVertical className="h-4 w-4" />
      </button>

      {pos &&
        createPortal(
          <ul
            ref={menuRef}
            role="menu"
            style={{ position: "fixed", top: pos.top, right: pos.right }}
            className="menu z-50 max-h-[calc(100vh-1rem)] w-52 gap-0.5 overflow-y-auto rounded-2xl border border-base-300/90 bg-base-100 p-1.5 shadow-xl shadow-base-300/30"
          >
            {visible.map((a) => (
              <li key={a.label} role="none">
                <button
                  type="button"
                  role="menuitem"
                  className={`rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors ${
                    a.danger
                      ? "text-error hover:bg-error/10 focus:bg-error/10"
                      : "text-base-content/85 hover:bg-base-200/80 hover:text-base-content"
                  }`}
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
