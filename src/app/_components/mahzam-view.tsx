import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { formatIls } from "@/lib/demo-data";
import { catalogHref } from "@/lib/catalog-filters";
import { useSitePreferences } from "./site-preferences";
import {
  containsPersonalDetails,
  getMahzamLanguage,
  mahzamRoleHelp,
  MAHZAM_COPY,
  MAHZAM_MAX_QUESTION_LENGTH,
  MAHZAM_MAX_QUESTIONS,
  type MahzamLanguage,
  type MahzamReply,
} from "@/lib/mahzam";

type Message = MahzamReply & { role: "user" | "assistant"; language: MahzamLanguage };

export function MahzamView({ active = true, onClose }: { active?: boolean; onClose?: () => void }) {
  const { language: siteLanguage } = useSitePreferences();
  const [conversationLanguage, setConversationLanguage] = useState<MahzamLanguage>();
  const [messages, setMessages] = useState<Message[]>([]);
  const language = conversationLanguage ?? siteLanguage;
  const greeting: Message = { role: "assistant", language: siteLanguage, reply: MAHZAM_COPY[siteLanguage].greeting, toolIds: [] };
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [role, setRole] = useState<"renter" | keyof typeof mahzamRoleHelp.ar>("renter");
  const questions = useRef<string[]>([]);
  const sending = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const messagesRef = useRef<HTMLDivElement>(null);
  const copy = MAHZAM_COPY[language];
  const prompts = role === "renter" ? copy.questions : [mahzamRoleHelp[language][role].question, ...copy.questions.slice(0, 2)];

  useEffect(() => {
    if (!active) return;
    const request = new AbortController();
    void fetch("/api/mahzam", { cache: "no-store", signal: request.signal }).then((response) => response.json()).then(({ role }) => {
      if (role === "owner" || role === "delivery" || role === "admin") setRole(role);
      else setRole("renter");
    }).catch(() => { /* Visitor prompts are available when the account request fails. */ });
    return () => request.abort();
  }, [active]);

  useEffect(() => {
    if (active) inputRef.current?.focus({ preventScroll: true });
  }, [active]);

  useEffect(() => {
    const list = messagesRef.current;
    if (active && list) list.scrollTop = list.scrollHeight;
  }, [active, messages, pending]);

  async function send(value: string) {
    const question = value.trim();
    if (!question || question.length > MAHZAM_MAX_QUESTION_LENGTH || sending.current) return;

    const replyLanguage = getMahzamLanguage(question, language);
    const replyCopy = MAHZAM_COPY[replyLanguage];
    setConversationLanguage(replyLanguage);
    setInput("");
    if (containsPersonalDetails(question)) {
      setMessages((current) => [...current, { role: "assistant", language: replyLanguage, reply: replyCopy.privacy, toolIds: [] }]);
      inputRef.current?.focus({ preventScroll: true });
      return;
    }

    setMessages((current) => [...current, { role: "user", language: replyLanguage, reply: question, toolIds: [] }]);
    sending.current = true;
    setPending(true);
    const recent = [...questions.current, question].slice(-MAHZAM_MAX_QUESTIONS);
    let answer: MahzamReply = { reply: replyCopy.unavailable, toolIds: [] };
    try {
      const response = await fetch("/api/mahzam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ questions: recent }),
      });
      const data: MahzamReply = await response.json();
      if (typeof data.reply === "string" && Array.isArray(data.toolIds)) answer = data;
      if (response.ok) questions.current = recent;
    } catch {
      // Show the same retry message for a failed network request or invalid response.
    } finally {
      setMessages((current) => [...current, { role: "assistant", language: replyLanguage, ...answer }]);
      sending.current = false;
      setPending(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  const chat = (
    <div className="chat-card" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
      <div className="chat-header">
        <span className="mahzam-avatar" aria-hidden="true">م</span>
        <b>{language === "ar" ? "محزم" : "Mahzam"}</b>
        {onClose && (
          <button className="chat-close" type="button" onClick={onClose} aria-label={language === "ar" ? "إغلاق المحادثة" : "Close chat"}>×</button>
        )}
      </div>
      <div className="chat-messages" ref={messagesRef} role="log" aria-live="polite">
        {[greeting, ...messages].map((message, index) => (
          <div key={index} className={`chat-message from-${message.role}`} lang={message.language} dir="auto">
            <p>{message.reply}</p>
            {Boolean(message.tools?.length) && (
              <div className="chat-tool-list">
                {message.tools?.map((tool) => {
                  const price = message.language === "ar" ? `${formatIls(tool.dailyPriceAgorot)} لليوم` : `₪${tool.dailyPriceAgorot / 100} / day`;
                  return (
                    <Link className="chat-tool" key={tool.id} href={`/tools/${tool.id}`} prefetch={false}>
                      <span aria-hidden="true">{tool.icon}</span>
                      <span><b dir="auto">{tool.name}</b><small>{price} · <bdi>{tool.city}</bdi></small></span>
                      <span aria-hidden="true">{message.language === "ar" ? "←" : "→"}</span>
                    </Link>
                  );
                })}
              </div>
            )}
            {message.catalog && (
              <Link className="market-button chat-catalog-link" href={catalogHref(message.catalog)} prefetch={false}>
                {message.tools?.length
                  ? (message.language === "ar" ? "شوف الأدوات المناسبة" : "Browse matching tools")
                  : (message.language === "ar" ? "افتح الكتالوج بنفس الفلاتر" : "Open the filtered catalog")}
              </Link>
            )}
          </div>
        ))}
        {pending && <p className="chat-pending" role="status">{language === "ar" ? "محزم بجهّز الرد…" : "Mahzam is preparing a reply…"}</p>}
      </div>
      <div className="prompt-chips">
        {prompts.map((question) => (
          <button key={question} type="button" disabled={pending} onClick={() => { void send(question); }}>{question}</button>
        ))}
      </div>
      <form className="chat-form" onSubmit={submit}>
        <label className="sr-only" htmlFor={inputId}>{language === "ar" ? "اكتب سؤالك لمحزم" : "Write your question for Mahzam"}</label>
        <input id={inputId} ref={inputRef} dir="auto" autoComplete="off" value={input} maxLength={MAHZAM_MAX_QUESTION_LENGTH} onChange={(event) => setInput(event.target.value)} placeholder={language === "ar" ? "مثال: بدي دريل في رام الله لحد ٥٠ شيكل" : "Example: I need a drill in Ramallah under 50 ILS"} />
        <button type="submit" disabled={pending || !input.trim()} aria-label={language === "ar" ? "إرسال" : "Send"}>↑</button>
      </form>
      <p className="chat-privacy">{language === "ar" ? "لا تكتب رقم هوية أو هاتف أو بيانات شخصية." : "Keep IDs, phone numbers, and other personal details out of the chat."}</p>
    </div>
  );

  if (onClose) return chat;

  return (
    <section className="section mahzam-page">
      <div className="container mahzam-layout">
        <div className="mahzam-intro" lang={language} dir={language === "ar" ? "rtl" : "ltr"}>
          <h1>{language === "ar" ? "احكي مع محزم" : "Chat with Mahzam"}</h1>
          <p>{language === "ar" ? "مساعدك لاختيار الأدوات حسب الشغلة والمدينة والميزانية. الأسعار والتوفّر من كتالوج العرض التجريبي." : "Find equipment for your job, city, and budget. Prices and availability come from the demo catalog."}</p>
        </div>
        {chat}
      </div>
    </section>
  );
}
