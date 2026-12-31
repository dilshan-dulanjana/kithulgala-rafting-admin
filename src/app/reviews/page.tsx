"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { Editor } from "@/components/Editor";
import { Loaded, Sheet, Tag, Title, useConfirm } from "@/components/ui";
import { api, message, useLoad } from "@/lib/session";

interface Review {
  id: string;
  customer_name: string;
  country: string;
  rating: number;
  comment: string;
  is_featured: boolean;
  is_verified: boolean;
  source: string;
}

export default function ReviewsPage() {
  const list = useLoad<Review[]>("/admin/content/reviews");
  const confirm = useConfirm();
  const [adding, setAdding] = useState(false);
  async function run(work: Promise<unknown>, done: string) {
    try {
      await work;
      toast.success(done);
      list.reload();
    } catch (e) {
      toast.error(message(e));
    }
  }
  return (
    <>
      <Title
        action={
          <button type="button" className="btn btn-main" onClick={() => setAdding(true)}>
            Add review
          </button>
        }
      >
        Reviews
      </Title>
      <p className="mb-4 max-w-prose">New reviews stay hidden until you show them. What a customer wrote cannot be edited.</p>
      <Loaded {...list} />
      {list.data?.length === 0 && <p className="text-lg">No reviews yet. Customers can write one after a finished trip.</p>}
      <ul className="space-y-2">
        {list.data?.map((r) => (
          <li key={r.id} className="panel">
            <p className="font-bold">
              {r.customer_name}
              {r.country && `, ${r.country}`} <Tag>{r.rating} of 5</Tag>{" "}
              {r.is_verified && <Tag className="bg-river text-foam">Real booking</Tag>}
            </p>
            <p className="my-2">{r.comment}</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className={`btn ${r.is_featured ? "btn-line" : "btn-main"}`}
                onClick={() =>
                  run(
                    api(`/admin/content/reviews/${r.id}`, { method: "PATCH", body: { is_featured: !r.is_featured } }),
                    r.is_featured ? "Hidden" : "Now on the website",
                  )
                }
              >
                {r.is_featured ? "Hide from website" : "Show on website"}
              </button>
              <button
                type="button"
                className="btn text-vest hover:bg-reed"
                onClick={async () => {
                  const yes = await confirm({ title: "Delete this review?", text: "It will be removed for good.", action: "Delete", danger: true });
                  if (yes !== null) await run(api(`/admin/content/reviews/${r.id}`, { method: "DELETE" }), "Deleted");
                }}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>
      {adding && (
        <Sheet title="Add review" onClose={() => setAdding(false)}>
          <p className="mb-4">Copy a real review a guest left somewhere else.</p>
          <Editor
            initial={{ rating: 5, source: "google", is_featured: true }}
            fields={[
              { name: "customer_name", label: "Guest name", kind: "text", max: 120, required: true },
              { name: "country", label: "Country", kind: "text", max: 80 },
              { name: "rating", label: "Stars", kind: "number", min: 1, max: 5, required: true },
              { name: "comment", label: "What they wrote", kind: "textarea", max: 2000, required: true },
              { name: "source", label: "Where it was written", kind: "select", options: [["google", "Google"], ["tripadvisor", "Tripadvisor"], ["manual", "Guest book or message"]] },
              { name: "is_featured", label: "Show on the website", kind: "toggle" },
            ]}
            onSave={async (body) => {
              await api("/admin/content/reviews", { body });
              setAdding(false);
              toast.success("Added");
              list.reload();
            }}
          />
        </Sheet>
      )}
    </>
  );
}
