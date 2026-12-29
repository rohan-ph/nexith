"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { BookOpen, Plus } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, DataTable, Input, Modal, PageHeader, Skeleton, Tabs } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function LibraryPage() {
  const [data, setData] = useState<any>(null);
  const [tab, setTab] = useState("catalog");
  const [recOpen, setRecOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [publisher, setPublisher] = useState("");

  const load = () => fetch("/api/library", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const reserve = async (bookId: string) => {
    const res = await fetch("/api/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reserve", bookId }),
    });
    if (res.ok) {
      toast.success("Book reserved! Collect from Central Library within 48 hrs.");
      load();
    } else toast.error("Unable to reserve.");
  };

  const renew = async (loanId: string) => {
    const res = await fetch("/api/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "renew", loanId }),
    });
    if (res.ok) {
      toast.success("Loan renewed by 14 days!");
      load();
    }
  };

  const recommend = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/library", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "recommend", title, author, isbn, publisher, copies: 1 }),
    });
    if (res.ok) {
      toast.success("Book recommendation submitted to Librarian.");
      setRecOpen(false);
      setTitle("");
      setAuthor("");
      setIsbn("");
      setPublisher("");
      load();
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  return (
    <PortalShell>
      <PageHeader
        title="Central Library"
        subtitle="Catalog search, reservations, issued books, renewals & online book recommendations"
        action={<Button size="sm" onClick={() => setRecOpen(true)}><Plus className="w-3.5 h-3.5" /> Recommend Book</Button>}
      />

      <div className="mb-5">
        <Tabs
          active={tab}
          onChange={setTab}
          tabs={[
            { id: "catalog", label: "Book Catalog", count: data.books?.length || 0 },
            { id: "loans", label: "Issued & History", count: data.loans?.length || 0 },
            { id: "recs", label: "Recommendations", count: data.recommendations?.length || 0 },
          ]}
        />
      </div>

      {tab === "catalog" && (
        <Card>
          <CardHeader title="OPAC Book Search" action={<BookOpen className="w-4 h-4 text-[#2563EB]" />} />
          <div className="p-5">
            <DataTable
              rows={data.books || []}
              exportName="campusledger-library-catalog.csv"
              columns={[
                { key: "title", label: "Title" },
                { key: "author", label: "Author" },
                { key: "category", label: "Category", render: (r) => <Badge>{r.category}</Badge> },
                { key: "shelf", label: "Shelf" },
                { key: "availableCopies", label: "Available", render: (r) => <Badge tone={r.availableCopies > 0 ? "success" : "danger"}>{r.availableCopies} / {r.totalCopies}</Badge> },
                {
                  key: "action",
                  label: "Action",
                  sortable: false,
                  render: (r) => (
                    <Button size="sm" variant="outline" disabled={r.availableCopies <= 0} onClick={() => reserve(r.id)}>
                      Reserve
                    </Button>
                  ),
                },
              ]}
            />
          </div>
        </Card>
      )}

      {tab === "loans" && (
        <Card>
          <CardHeader title="Issued Books, Due Dates & Borrowing History" />
          <div className="p-5 space-y-2.5">
            {(data.loans || []).map((l: any) => (
              <div key={l.id} className="p-3.5 rounded-xl border border-[#E2E8F0] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <p className="font-semibold text-sm">{l.book.title}</p>
                  <p className="text-[#64748B]">{l.book.author} · Issued {l.issuedAt} · Due {l.dueDate}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={l.status === "RETURNED" ? "neutral" : l.status === "RENEWED" ? "success" : "blue"}>{l.status}</Badge>
                  {(l.status === "ISSUED" || l.status === "RENEWED") && (
                    <Button size="sm" variant="outline" onClick={() => renew(l.id)}>Renew</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {tab === "recs" && (
        <Card className="p-5 space-y-2.5">
          {(data.recommendations || []).length === 0 ? (
            <p className="text-xs text-[#64748B] py-6 text-center">No book recommendations yet.</p>
          ) : (
            data.recommendations.map((r: any) => (
              <div key={r.id} className="p-3 rounded-xl border border-[#E2E8F0] dark:border-slate-800 flex justify-between text-xs">
                <span><strong>{r.title}</strong> by {r.author}</span>
                <Badge tone="warning">{r.status}</Badge>
              </div>
            ))
          )}
        </Card>
      )}

      <Modal open={recOpen} onClose={() => setRecOpen(false)} title="Recommend a Book to Library">
        <form onSubmit={recommend} className="space-y-3">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Book Title *" required />
          <Input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author(s) *" required />
          <Input value={isbn} onChange={(e) => setIsbn(e.target.value)} placeholder="ISBN (optional)" />
          <Input value={publisher} onChange={(e) => setPublisher(e.target.value)} placeholder="Publisher (optional)" />
          <Button type="submit" className="w-full">Submit Recommendation</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
