import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Arrow, Button, ButtonLink } from '../components/ui';
import { BUDGETS, LINKS, SERVICES } from '../data/site';
import { copyText } from '../lib/copy';
import { CopyEmail } from '../sections/Footer';
import { cn } from '../utils/cn';

interface Fields {
  name: string;
  email: string;
  service: string;
  budget: string;
  message: string;
}

const OPTIONS = [...SERVICES.map((s) => s.short), 'something else'];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Inline field that is always exactly as wide as its text. */
function Fit({ value, placeholder, wrong, chevron, children }: { value: string; placeholder: string; wrong?: boolean; chevron?: boolean; children: ReactNode }) {
  return (
    <span className={cn('fit', !value && 'is-empty', wrong && 'is-wrong')}>
      <span className="ghost" aria-hidden="true">
        {value || placeholder}
        {chevron && <span className="inline-block w-[0.72em]" />}
      </span>
      {children}
      {chevron && (
        <svg viewBox="0 0 12 8" className="pointer-events-none h-[0.24em] w-[0.36em] self-center justify-self-end opacity-60" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <path d="m1 1 5 5 5-5" />
        </svg>
      )}
    </span>
  );
}

function describe(errors: (keyof Fields)[]) {
  const words: Record<keyof Fields, string> = { name: 'your name', email: 'a valid email', service: 'what you need', budget: 'a rough budget', message: 'a few words about the project' };
  const list = errors.map((e) => words[e]);
  const last = list.pop();
  return `Please add ${list.length ? `${list.join(', ')} and ` : ''}${last}.`;
}

export function ContactPage({ service }: { service?: string }) {
  const [fields, setFields] = useState<Fields>({ name: '', email: '', service: SERVICES.find((s) => s.id === service)?.short ?? '', budget: '', message: '' });
  const [errors, setErrors] = useState<(keyof Fields)[]>([]);
  const [ready, setReady] = useState(false);
  const [copied, setCopied] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const result = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const fit = () => {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [fields.message, ready]);

  useEffect(() => {
    if (ready) result.current?.focus({ preventScroll: true });
  }, [ready]);

  const set = (key: keyof Fields) => (e: { target: { value: string } }) => {
    const { value } = e.target;
    setFields((f) => ({ ...f, [key]: value }));
    setErrors((list) => list.filter((k) => k !== key));
  };
  const wrong = (key: keyof Fields) => errors.includes(key);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const missing: (keyof Fields)[] = [];
    if (!fields.name.trim()) missing.push('name');
    if (!EMAIL.test(fields.email.trim())) missing.push('email');
    if (!fields.service) missing.push('service');
    if (!fields.budget) missing.push('budget');
    if (fields.message.trim().length < 10) missing.push('message');
    setErrors(missing);
    if (missing.length) {
      form.current?.querySelector<HTMLElement>(`[name="${missing[0]}"]`)?.focus();
      return;
    }
    setReady(true);
  };

  const subject = `Project enquiry from ${fields.name.trim()}`;
  const body = `Hey Usama,\n\nI'm ${fields.name.trim()} (${fields.email.trim()}).\nI need help with: ${fields.service}\nBudget: ${fields.budget}\n\n${fields.message.trim()}`;
  const mailto = `mailto:${LINKS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${LINKS.email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <div className="page-top flex min-h-full flex-col justify-between gap-16 px-[var(--edge)] pb-[clamp(96px,1.6vw,140px)] min-[810px]:pb-[var(--edge)]">
      {ready ? (
        <div className="animate-[rise_.6s_var(--ease-out)]">
          <h1 ref={result} tabIndex={-1} className="h-chapter !text-left !outline-none">
            Written and ready, <br />
            {fields.name.trim().split(/\s+/)[0]}.
          </h1>
          <p className="mb-8 mt-5 max-w-[30em] text-[clamp(17px,1.5vw,36px)] leading-[1.36] opacity-70">One last step: send this brief from your own inbox. I usually reply within one business day.</p>
          <pre className="m-0 max-w-[62em] whitespace-pre-wrap break-words rounded-[8px] bg-ink/8 p-[clamp(18px,1.8vw,40px)] font-mono text-[clamp(13px,0.98vw,22px)] leading-[1.6]">{body}</pre>
          <div className="mt-6 flex flex-wrap gap-2">
            <ButtonLink href={gmail} size="lg" accent="#ff00ff">
              Send with Gmail <Arrow />
            </ButtonLink>
            <ButtonLink href={mailto} size="lg" accent="#fff000">
              Open mail app <Arrow />
            </ButtonLink>
            <Button
              size="lg"
              accent="#0fe646"
              onClick={async () => setCopied(await copyText(`To: ${LINKS.email}\n${subject}\n\n${body}`))}
            >
              {copied ? 'Copied' : 'Copy brief'}
            </Button>
            <Button size="lg" accent="#1878ff" onClick={() => setReady(false)}>
              Edit
            </Button>
          </div>
        </div>
      ) : (
        <form ref={form} onSubmit={submit} noValidate className="flex flex-1 flex-col justify-between gap-12">
          <div>
            <h1 className="sr-only">Start a project</h1>
            <div className="brief">
              Hey Usama, I’m{' '}
              <Fit value={fields.name} placeholder="Name" wrong={wrong('name')}>
                <input name="name" size={1} autoComplete="name" placeholder="Name" aria-label="Your name" aria-invalid={wrong('name')} value={fields.name} onChange={set('name')} />
              </Fit>
              . You can reach me at{' '}
              <Fit value={fields.email} placeholder="Email" wrong={wrong('email')}>
                <input name="email" type="email" size={1} autoComplete="email" placeholder="Email" aria-label="Your email" aria-invalid={wrong('email')} value={fields.email} onChange={set('email')} />
              </Fit>
              . I need help with{' '}
              <Fit value={fields.service} placeholder="Service" wrong={wrong('service')} chevron>
                <select name="service" aria-label="What you need" aria-invalid={wrong('service')} value={fields.service} onChange={set('service')}>
                  <option value="" disabled>
                    Service
                  </option>
                  {OPTIONS.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </Fit>{' '}
              and my budget is{' '}
              <Fit value={fields.budget} placeholder="Budget" wrong={wrong('budget')} chevron>
                <select name="budget" aria-label="Your budget" aria-invalid={wrong('budget')} value={fields.budget} onChange={set('budget')}>
                  <option value="" disabled>
                    Budget
                  </option>
                  {BUDGETS.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </Fit>
              . Here’s the rough version:
              <textarea ref={area} name="message" rows={1} placeholder="Tell me about it" aria-label="Project details" aria-invalid={wrong('message')} value={fields.message} onChange={set('message')} />
            </div>
            <p role="alert" className="mono m-0 mt-6 min-h-[1.3em] text-flame">
              {errors.length > 0 && describe([...errors])}
            </p>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="text-[clamp(14px,1.05vw,24px)] leading-[1.5]">
              <p className="mono m-0 mb-1 opacity-50">Prefer email instead?</p>
              <CopyEmail className="font-medium" />
            </div>
            <button type="submit" className="group flex items-center gap-[0.18em] text-[clamp(32px,3.75vw,90px)] font-extrabold uppercase leading-none tracking-[-0.047em]">
              Send it
              <Arrow turn={45} className="!h-[0.66em] !w-[0.66em] transition-transform duration-300 group-hover:translate-x-[0.14em]" />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
