"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, Input, Modal, PageHeader, Select, Skeleton } from "@/components/ui";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ProjectsPage() {
  const [data, setData] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("MINI_PROJECT");
  const [guideName, setGuideName] = useState("Dr. Lakshmi Narayana");
  const [org, setOrg] = useState("");

  const load = () => fetch("/api/academics", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/academics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "createProject", title, type, guideName, organization: org || undefined }),
    });
    if (res.ok) {
      toast.success("Project / Internship proposal submitted.");
      setOpen(false);
      setTitle("");
      setOrg("");
      load();
    } else {
      toast.error("Failed to submit proposal.");
    }
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  return (
    <PortalShell>
      <PageHeader
        title="Projects, Internships & MOOCs"
        subtitle="Manage mini-projects, capstone proposals, industrial internships, and NPTEL credits"
        action={<Button size="sm" onClick={() => setOpen(true)}><Plus className="w-4 h-4" /> New Proposal</Button>}
      />

      <div className="grid md:grid-cols-2 gap-4">
        {(data.projects || []).map((p: any) => (
          <Card key={p.id}>
            <CardHeader
              title={p.title}
              subtitle={`Guide: ${p.guideName}${p.organization ? ` · ${p.organization}` : ""}`}
              action={<Badge tone={p.status === "EVALUATED" ? "success" : "blue"}>{p.status}</Badge>}
            />
            <div className="px-5 py-3 flex items-center justify-between text-xs text-[#64748B]">
              <span>Type: <strong className="text-[#0F172A] dark:text-white">{p.type.replaceAll("_", " ")}</strong></span>
              <span>{p.marks != null ? `Marks: ${p.marks}/100` : p.semesterCode}</span>
            </div>
          </Card>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title="Submit Project / Internship / MOOC">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Title *</label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g., AI-Powered Traffic Optimization" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Type</label>
            <Select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="MINI_PROJECT">Mini Project</option>
              <option value="CAPSTONE">Capstone Project</option>
              <option value="INTERNSHIP">Industrial Internship</option>
              <option value="MOOC">MOOC / NPTEL</option>
              <option value="CONFERENCE">Research Conference</option>
            </Select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Faculty Guide *</label>
            <Input value={guideName} onChange={(e) => setGuideName(e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Organization / Platform (optional)</label>
            <Input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="e.g., NPTEL / Company Name" />
          </div>
          <Button type="submit" className="w-full">Submit Proposal</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
