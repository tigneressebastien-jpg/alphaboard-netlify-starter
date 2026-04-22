"use client";

import { useState } from "react";

export function TooltipHelp({ title, text }: { title: string; text: string }) {
  const [open, setOpen] = useState(false);
  return (
    <span style={{ position: "relative", display: "inline-flex", alignItems: "center" }}>
      <button className="btn small" style={{ padding: "2px 8px" }} type="button" onClick={() => setOpen((v) => !v)}>?</button>
      {open ? (
        <span style={{ position: "absolute", top: 28, left: 0, width: 260, zIndex: 10 }} className="card small">
          <strong style={{ display: "block", marginBottom: 6 }}>{title}</strong>
          {text}
        </span>
      ) : null}
    </span>
  );
}
