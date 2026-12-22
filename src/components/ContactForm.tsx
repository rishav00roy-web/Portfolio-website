"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Send, CheckCircle2, AlertTriangle, Clock, ArrowRight } from "lucide-react";

/*
 * The contact form as a short conversation: one question per step, answers
 * as chips where they can be, then the details. The finished message opens
 * in WhatsApp, pre-filled, for the visitor to send.
 */

type Option = { value: string; label: string };

const TOPICS: Option[] = [
  { value: "project", label: "A project to build" },
  { value: "role", label: "A job opening" },
  { value: "consulting", label: "Technical advice" },
  { value: "question", label: "Just a question" },
];

const NEEDS: Option[] = [
  { value: "Website", label: "Website" },
  { value: "Web app", label: "Web app" },
  { value: "AI or automation", label: "AI or automation" },
  { value: "Not sure yet", label: "Not sure yet" },
];

const ROLES: Option[] = [
  { value: "Full-time", label: "Full-time" },
  { value: "Contract", label: "Contract" },
  { value: "Part-time", label: "Part-time" },
  { value: "Not decided", label: "Not decided" },
];

const TIMING: Option[] = [
  { value: "As soon as possible", label: "As soon as possible" },
  { value: "In the next month or two", label: "In a month or two" },
  { value: "Just exploring", label: "Just exploring" },
];

const TOPIC_LABEL: Record<string, string> = Object.fromEntries(TOPICS.map((t) => [t.value, t.label]));

const MESSAGE_PROMPT: Record<string, { title: string; placeholder: string }> = {
  project: { title: "Tell me about the project.", placeholder: "What it is, who it's for, and anything you already have in place…" },
  role: { title: "Tell me about the role.", placeholder: "The company, the team and a link to the job description…" },
  consulting: { title: "What do you need advice on?", placeholder: "The problem, your current setup, and what you've tried…" },
  question: { title: "What's your question?", placeholder: "Ask away…" },
};

type Data = { topic: string; needs: string[]; timing: string; message: string; name: string; email: string };
type Errors = Partial<Record<keyof Data, string>>;

const EMPTY: Data = { topic: "", needs: [], timing: "", message: "", name: "", email: "" };

type StepId = "topic" | "needs" | "timing" | "message" | "details";

/** The questions asked for a topic: a plain question skips the planning ones. */
function stepsFor(topic: string): StepId[] {
  if (topic === "question") return ["topic", "message", "details"];
  if (topic === "consulting") return ["topic", "timing", "message", "details"];
  return ["topic", "needs", "timing", "message", "details"];
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FIELD =
  "w-full rounded-xl border bg-surface-2 px-4 py-3 font-sans text-base text-white outline-none transition-colors";
const fieldBorder = (bad?: string) => (bad ? "border-rose-500/50 focus:border-rose-500" : "border-white/45 focus:border-accent");
const TEXT_LINK =
  "font-sans text-sm text-white/70 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white/60";
const PRIMARY =
  "inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 font-semibold text-background transition-[opacity,transform] hover:opacity-90 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface";

function Chip({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`rounded-full border px-5 py-3 font-sans text-base transition-[color,background-color,border-color,transform] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
        selected ? "border-accent bg-accent text-background" : "border-white/25 text-white/85 hover:border-white/60 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <span id={id} role="alert" className="mt-1.5 flex items-center gap-1.5 text-sm text-rose-400">
      <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
}

export default function ContactForm() {
  const [data, setData] = useState<Data>(EMPTY);
  const [index, setIndex] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const reduce = useReducedMotion();
  const moved = useRef(false);
  // Each question's heading takes focus as it mounts (after the old one has animated out),
  // so keyboard and screen-reader users land on the new question.
  const focusOnMount = (el: HTMLHeadingElement | null) => {
    if (el && moved.current) el.focus({ preventScroll: true });
  };

  const steps = stepsFor(data.topic);
  const at = Math.min(index, steps.length - 1);
  const step = steps[at];
  const total = steps.length;

  const go = (to: number) => {
    moved.current = true;
    setErrors({});
    setIndex(to);
  };
  const next = () => go(at + 1);
  const back = () => go(Math.max(0, at - 1));

  const pickTopic = (topic: string) => {
    setData((d) => ({ ...d, topic, needs: topic === d.topic ? d.needs : [] }));
    go(1);
  };

  const toggleNeed = (value: string) =>
    setData((d) => ({ ...d, needs: d.needs.includes(value) ? d.needs.filter((n) => n !== value) : [...d.needs, value] }));

  const pickTiming = (timing: string) => {
    setData((d) => ({ ...d, timing }));
    next();
  };

  const submitMessage = () => {
    if (!data.message.trim()) {
      setErrors({ message: "Write a line or two so I know where to start." });
      return;
    }
    next();
  };

  const send = () => {
    const errs: Errors = {};
    if (!data.name.trim()) errs.name = "Your name, please.";
    if (!data.email.trim()) errs.email = "Your email, please.";
    else if (!EMAIL_RE.test(data.email.trim())) errs.email = "That email doesn't look right.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    const lines = [
      `📩 *New Portfolio Inquiry*`,
      ``,
      `*Name:* ${data.name.trim()}`,
      `*Email:* ${data.email.trim()}`,
      `*About:* ${TOPIC_LABEL[data.topic] ?? data.topic}`,
    ];
    if (steps.includes("needs") && data.needs.length) lines.push(`*${data.topic === "role" ? "Role" : "Needs"}:* ${data.needs.join(", ")}`);
    if (steps.includes("timing") && data.timing) lines.push(`*Timing:* ${data.timing}`);
    lines.push(``, `*Message:*`, data.message.trim());

    window.open(`https://wa.me/916001914771?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener,noreferrer");
    moved.current = true;
    setSent(true);
  };

  const restart = () => {
    setData(EMPTY);
    setSent(false);
    go(0);
  };

  const titles: Record<StepId, string> = {
    topic: "What brings you here?",
    needs: data.topic === "role" ? "What kind of role is it?" : "What do you need?",
    timing: "When would you like to start?",
    message: MESSAGE_PROMPT[data.topic]?.title ?? "Tell me more.",
    details: "Where should I reply?",
  };
  const title = titles[step];

  const motionProps = reduce
    ? {}
    : {
        initial: { opacity: 0, y: 12 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <div className="relative w-full max-w-xl rounded-3xl border border-white/10 bg-surface p-6 shadow-2xl sm:p-10">
      <h3 className="mb-2 font-display text-3xl tracking-[-0.01em] text-white sm:text-4xl">Send a message</h3>
      <p className="mb-8 font-sans text-sm text-white/60 sm:text-base">
        A few quick questions, then it comes straight to my WhatsApp.
      </p>

      {sent ? (
        <div className="flex flex-col items-center justify-center space-y-4 py-10 text-center">
          <CheckCircle2 className="size-16 text-emerald-400" aria-hidden="true" />
          <h4 ref={focusOnMount} tabIndex={-1} className="font-display text-2xl text-white outline-none">
            WhatsApp opened
          </h4>
          <p className="max-w-sm font-sans text-sm leading-relaxed text-white/60">
            Your message is filled in. Tap <strong>Send</strong> in WhatsApp to deliver it.
          </p>
          <button
            type="button"
            onClick={restart}
            className="mt-4 rounded-full border border-white/15 px-5 py-2.5 text-sm text-white/80 transition-colors hover:border-white/35 hover:text-white"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (step === "details") send();
          }}
        >
          {/* Where you are: the count, and a line that fills as you go */}
          <p className="font-sans text-sm text-white/55" aria-live="polite">
            Question {at + 1} of {total}
          </p>
          <div className="mt-3 h-px w-full bg-white/10" aria-hidden="true">
            <div className="h-px bg-accent transition-[width] duration-500 ease-out" style={{ width: `${((at + 1) / total) * 100}%` }} />
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} {...motionProps} className="mt-7">
              <h4 ref={focusOnMount} tabIndex={-1} className="font-display text-2xl leading-tight tracking-[-0.01em] text-white outline-none sm:text-3xl">
                {title}
              </h4>

              {step === "topic" && (
                <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label={title}>
                  {TOPICS.map((o) => (
                    <Chip key={o.value} selected={data.topic === o.value} onClick={() => pickTopic(o.value)}>
                      {o.label}
                    </Chip>
                  ))}
                </div>
              )}

              {step === "needs" && (
                <>
                  <p className="mt-2 font-sans text-sm text-white/55">Pick any that apply.</p>
                  <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label={title}>
                    {(data.topic === "role" ? ROLES : NEEDS).map((o) => (
                      <Chip key={o.value} selected={data.needs.includes(o.value)} onClick={() => toggleNeed(o.value)}>
                        {o.label}
                      </Chip>
                    ))}
                  </div>
                </>
              )}

              {step === "timing" && (
                <div className="mt-6 flex flex-wrap gap-3" role="group" aria-label={title}>
                  {TIMING.map((o) => (
                    <Chip key={o.value} selected={data.timing === o.value} onClick={() => pickTiming(o.value)}>
                      {o.label}
                    </Chip>
                  ))}
                </div>
              )}

              {step === "message" && (
                <div className="mt-6">
                  <label htmlFor="form-message" className="sr-only">
                    {title}
                  </label>
                  <textarea
                    id="form-message"
                    name="message"
                    rows={5}
                    maxLength={1500}
                    aria-required="true"
                    aria-invalid={errors.message ? true : undefined}
                    aria-describedby={errors.message ? "form-message-error" : undefined}
                    value={data.message}
                    onChange={(e) => {
                      setData({ ...data, message: e.target.value });
                      if (errors.message) setErrors({});
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submitMessage();
                    }}
                    placeholder={MESSAGE_PROMPT[data.topic]?.placeholder}
                    className={`${FIELD} resize-none ${fieldBorder(errors.message)}`}
                  />
                  {errors.message && <FieldError id="form-message-error">{errors.message}</FieldError>}
                </div>
              )}

              {step === "details" && (
                <div className="mt-6 space-y-5">
                  <div>
                    <label htmlFor="form-name" className="mb-2 block text-sm text-white/70">
                      Name
                    </label>
                    <input
                      id="form-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      aria-required="true"
                      aria-invalid={errors.name ? true : undefined}
                      aria-describedby={errors.name ? "form-name-error" : undefined}
                      value={data.name}
                      onChange={(e) => {
                        setData({ ...data, name: e.target.value });
                        if (errors.name) setErrors({ ...errors, name: undefined });
                      }}
                      placeholder="e.g. Jane Doe"
                      className={`${FIELD} ${fieldBorder(errors.name)}`}
                    />
                    {errors.name && <FieldError id="form-name-error">{errors.name}</FieldError>}
                  </div>
                  <div>
                    <label htmlFor="form-email" className="mb-2 block text-sm text-white/70">
                      Email
                    </label>
                    <input
                      id="form-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      spellCheck={false}
                      aria-required="true"
                      aria-invalid={errors.email ? true : undefined}
                      aria-describedby={errors.email ? "form-email-error" : undefined}
                      value={data.email}
                      onChange={(e) => {
                        setData({ ...data, email: e.target.value });
                        if (errors.email) setErrors({ ...errors, email: undefined });
                      }}
                      placeholder="jane@company.com"
                      className={`${FIELD} ${fieldBorder(errors.email)}`}
                    />
                    {errors.email && <FieldError id="form-email-error">{errors.email}</FieldError>}
                  </div>
                  <p className="flex items-center gap-2 text-sm text-white/55">
                    <Clock className="size-3.5" aria-hidden="true" />
                    <span>I usually reply within a day.</span>
                  </p>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Back on the left, the way forward on the right */}
          {step !== "topic" && (
            <div className="mt-8 flex items-center justify-between gap-4">
              <button type="button" onClick={back} className={TEXT_LINK}>
                Back
              </button>
              {step === "needs" && (
                <button type="button" onClick={next} className={PRIMARY}>
                  {data.needs.length ? "Next" : "Skip"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              )}
              {step === "timing" && (
                <button type="button" onClick={next} className={PRIMARY}>
                  {data.timing ? "Next" : "Skip"}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              )}
              {step === "message" && (
                <button type="button" onClick={submitMessage} className={PRIMARY}>
                  Next
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              )}
              {step === "details" && (
                <button type="submit" className={PRIMARY}>
                  <Send className="size-4" aria-hidden="true" />
                  Send via WhatsApp
                </button>
              )}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
