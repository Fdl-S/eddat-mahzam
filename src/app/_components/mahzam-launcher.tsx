"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { MahzamView } from "./mahzam-view";
import { useSitePreferences } from "./site-preferences";
import { translate } from "@/lib/site-language";

const openEvent = "mahzam:open";

export function MahzamButton({ label, className = "market-button" }: { label?: string; className?: string }) {
  const { language } = useSitePreferences();
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(openEvent))}>{label ?? translate(language, "احكي مع محزم", "Chat with Mahzam")}</button>;
}

export function StandaloneMahzam() { return <MahzamView />; }

export function MahzamLauncher() {
  const { language } = useSitePreferences();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const launcher = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const openChat = () => setOpen(true);
    window.addEventListener(openEvent, openChat);
    return () => window.removeEventListener(openEvent, openChat);
  }, []);

  function closeChat() {
    setOpen(false);
    launcher.current?.focus({ preventScroll: true });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (open && event.key === "Escape") {
      event.stopPropagation();
      closeChat();
    }
  }

  return (
    <div className="mahzam-widget" onKeyDown={handleKeyDown}>
      <button
        className="mahzam-launcher"
        type="button"
        ref={launcher}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? translate(language, "إغلاق محادثة محزم", "Close Mahzam chat") : translate(language, "احكي مع محزم", "Chat with Mahzam")}
        onClick={() => open ? closeChat() : setOpen(true)}
      >
        <span className="mahzam-launcher-icon" aria-hidden="true">✦</span>
      </button>
      <div id={panelId} className="mahzam-popover" role="dialog" aria-label={translate(language, "محادثة محزم", "Mahzam chat")} hidden={!open}>
        <MahzamView active={open} onClose={closeChat} />
      </div>
    </div>
  );
}
