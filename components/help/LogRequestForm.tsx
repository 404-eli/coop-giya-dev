"use client";

// Client component: it holds what is typed. Staff use it to record a member who
// asked for help in person or by phone.

import { useState, type FormEvent } from "react";

import Button from "../ui/Button";

export type MemberChoice = { id: string; name: string; barangay: string };

export type LoggedRequest = { memberId: string; name: string; barangay: string; topic: string; message: string };

type LogRequestFormProps = {
  members: MemberChoice[];
  topics: string[];
  onSave: (request: LoggedRequest) => void;
  onCancel: () => void;
};

const FIELD = "mt-1 block min-h-11 w-full rounded-control border border-border bg-card px-3 py-2 text-[16px] text-ink";

export default function LogRequestForm({ members, topics, onSave, onCancel }: LogRequestFormProps) {
  const [memberId, setMemberId] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");

  function submit(event: FormEvent) {
    event.preventDefault();
    const member = members.find((m) => m.id === memberId);
    if (!member || topic === "") return;
    onSave({ memberId: member.id, name: member.name, barangay: member.barangay, topic, message: message.trim() });
  }

  return (
    <form aria-label="Log a help request" onSubmit={submit} className="rise-in border-b border-rule px-7 pt-5 pb-6">
      <div className="flex flex-wrap gap-4">
        <label className="min-w-[240px] flex-1 text-[14px] text-muted">
          Member
          <select required autoFocus value={memberId} onChange={(e) => setMemberId(e.target.value)} className={FIELD}>
            <option value="">Choose a member</option>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} · {m.barangay}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-[200px] flex-1 text-[14px] text-muted">
          Topic
          <select required value={topic} onChange={(e) => setTopic(e.target.value)} className={FIELD}>
            <option value="">Choose a topic</option>
            {topics.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="mt-4 block text-[14px] text-muted">
        What they said (optional)
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} maxLength={300} className={FIELD} />
      </label>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="soft" type="submit">
          Save request
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  );
}
