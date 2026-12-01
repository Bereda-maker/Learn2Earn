"use client";
import { useState } from "react";
import { Mail, Phone, MapPin } from "lucide-react";
import { PageHero, Section } from "../../../components/Sections";
import { Button, Field, inputCls, useToast } from "../../../components/ui";
import { useStore } from "../../../lib/store";
import { uid } from "../../../lib/state";

export default function Contact() {
  const { update } = useStore();
  const toast = useToast();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !/^\S+@\S+\.\S+$/.test(form.email) || form.message.trim().length < 10) { toast("Please enter your name, a valid email and a message of at least 10 characters.", "error"); return; }
    update((s) => ({ ...s, support: [{ id: uid("sp"), at: new Date().toISOString(), name: form.name.trim(), email: form.email.trim(), message: form.message.trim(), resolved: false }, ...s.support] }));
    setSent(true); setForm({ name: "", email: "", message: "" });
  };
  return (
    <>
      <PageHero eyebrow="Contact" title="Let's talk." body="Schools, teachers, parents, partners and mentors — we would love to hear from you." />
      <Section>
        <div className="grid gap-8 lg:grid-cols-[1.2fr_.8fr]">
          <form onSubmit={submit} className="space-y-4 rounded-3xl border border-border bg-surface p-6 shadow-sm" noValidate>
            {sent && <p role="status" className="rounded-xl bg-success/15 p-3 text-sm font-medium text-success">Thank you — your message was saved to the demo support inbox (visible to the admin account).</p>}
            <Field label="Your name">{(id) => <input id={id} className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />}</Field>
            <Field label="Email">{(id) => <input id={id} type="email" className={inputCls} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" />}</Field>
            <Field label="Message">{(id) => <textarea id={id} rows={5} className={inputCls} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />}</Field>
            <Button type="submit">Send message</Button>
          </form>
          <div className="space-y-4 rounded-3xl border border-border bg-surface p-6 text-sm">
            <h2 className="text-lg font-bold">Founder</h2>
            <p className="font-semibold">Agwena Samwel</p>
            <p className="flex items-center gap-2 text-muted"><Phone className="h-4 w-4 text-primary" aria-hidden /><a href="tel:+254742598577" className="hover:text-primary">0742 598 577</a></p>
            <p className="flex items-center gap-2 text-muted"><MapPin className="h-4 w-4 text-primary" aria-hidden /> Kenya (initial market)</p>
            <p className="flex items-center gap-2 text-muted"><Mail className="h-4 w-4 text-primary" aria-hidden /> Use the form to reach us by email.</p>
          </div>
        </div>
      </Section>
    </>
  );
}
