"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { ShieldCheck, Star } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, PageHeader, Select, Skeleton, Textarea } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FeedbackPage() {
  const [data, setData] = useState<any>(null);
  const [category, setCategory] = useState("COURSE");
  const [targetName, setTargetName] = useState("");
  const [rating, setRating] = useState(5);
  const [comments, setComments] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);

  const load = () => fetch("/api/feedback", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, targetName, rating, comments, isAnonymous }),
    });
    if (res.ok) {
      toast.success("Feedback submitted securely!");
      setTargetName("");
      setComments("");
      load();
    } else toast.error("Submission failed.");
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  return (
    <PortalShell>
      <PageHeader
        title="Feedback Centre"
        subtitle={`Average Campus Rating: ${data.avgRating}/5 · Anonymous responses never store your student identity`}
      />

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-5 h-fit">
          <CardHeader title="Submit Feedback" subtitle="Protected anonymous mode available" />
          <form onSubmit={submit} className="p-5 space-y-4">
            <Select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="COURSE">Course Feedback</option>
              <option value="FACULTY">Faculty Feedback</option>
              <option value="INFRASTRUCTURE">Infrastructure</option>
              <option value="HOSTEL">Hostel</option>
              <option value="MESS">Mess</option>
              <option value="HEALTH_CENTRE">Health Centre</option>
              <option value="GENERAL">General Feedback</option>
            </Select>
            <Input value={targetName} onChange={(e) => setTargetName(e.target.value)} placeholder="Target (e.g., CS301 or Central Library)" required />
            <div>
              <label className="block text-xs font-medium mb-1.5">Rating ({rating}/5)</label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setRating(n)}
                    className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Star className={`w-6 h-6 ${n <= rating ? "fill-[#D4A843] text-[#D4A843]" : "text-slate-300"}`} />
                  </button>
                ))}
              </div>
            </div>
            <Textarea rows={4} value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Share constructive, specific feedback..." required />
            <label className="flex items-center gap-2 text-xs text-[#475569] dark:text-slate-300 cursor-pointer">
              <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
              <ShieldCheck className="w-4 h-4 text-[#16A34A]" /> Submit anonymously (identity stripped on server)
            </label>
            <Button type="submit" className="w-full">Submit Feedback</Button>
          </form>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader title="Recent Feedback History" subtitle={`${data.total} total submissions`} />
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {(data.items || []).map((f: any) => (
              <div key={f.id} className="p-4 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="blue">{f.category}</Badge>
                    <span className="text-sm font-semibold">{f.targetName}</span>
                  </div>
                  <Badge tone="gold">{f.rating} / 5</Badge>
                </div>
                <p className="text-xs text-[#475569] dark:text-slate-300">{f.comments}</p>
                <p className="text-[11px] text-[#94A3B8]">{f.isAnonymous ? "Anonymous submission" : "Identified submission"}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PortalShell>
  );
}
