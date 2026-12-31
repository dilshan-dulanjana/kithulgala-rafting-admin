"use client";
import { Crud } from "@/components/Crud";
import type { FieldSpec } from "@/lib/fields";

const FIELDS: FieldSpec[] = [
  { name: "question", label: "Question", kind: "text", max: 300, required: true },
  { name: "answer", label: "Answer", kind: "textarea", max: 3000, required: true },
  { name: "is_active", label: "Show on the website", kind: "toggle" },
  { name: "order", label: "Position", kind: "number", hint: "Lower numbers come first." },
];

export default function QuestionsPage() {
  return (
    <Crud<{ id: string; question: string; answer: string; is_active: boolean }>
      title="Questions"
      noun="question"
      path="/admin/content/faqs"
      fields={FIELDS}
      blank={{ is_active: true, order: 0 }}
      empty="No questions yet. Add the ones customers ask most."
      row={(f) => ({ title: f.question, detail: f.answer, hidden: f.is_active ? undefined : "Hidden" })}
    />
  );
}
