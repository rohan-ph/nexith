"use client";

import React from "react";
import Link from "next/link";
import { HeartPulse, HelpCircle, Mail, Phone } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Button, Card, CardHeader, PageHeader } from "@/components/ui";

const FAQS = [
  { q: "How is my minimum attendance threshold calculated?", a: "The threshold is configured by the CampusLedger Administration (currently 75% in demo). Use the Smart Attendance Calculator under Academics → Attendance." },
  { q: "How do I get an approved QR hostel leave pass?", a: "Submit a request under Hostel & Mess → Apply Leave. Once Mentor and Warden approve it, a verifiable QR gate pass appears automatically." },
  { q: "Is my feedback truly anonymous?", a: "Yes. When 'Submit anonymously' is checked, your student ID is not stored on the feedback record — only a one-way hash is kept." },
  { q: "How are online sandbox payments verified?", a: "All payments are verified server-side with HMAC signatures before updating your fee ledger and generating a receipt number." },
];

export default function SupportPage() {
  return (
    <PortalShell>
      <PageHeader title="Help, Support & Health Centre" subtitle="Frequently asked questions, IT helpdesk contacts & campus health clinic info" />

      <div className="grid lg:grid-cols-12 gap-5">
        <Card className="lg:col-span-7">
          <CardHeader title="Frequently Asked Questions" action={<HelpCircle className="w-4 h-4 text-[#2563EB]" />} />
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
            {FAQS.map((f) => (
              <div key={f.q} className="py-4">
                <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{f.q}</p>
                <p className="text-xs text-[#64748B] mt-1">{f.a}</p>
              </div>
            ))}
          </div>
        </Card>

        <div className="lg:col-span-5 space-y-5">
          <Card className="p-5 space-y-2 text-xs">
            <h3 className="text-sm font-bold text-[#102A56] dark:text-blue-300">ERP & IT Helpdesk</h3>
            <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-[#64748B]" /> erp-support@campusledger.edu.in (Demo)</p>
            <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-[#64748B]" /> +91 8570 256966 (Ext. 104)</p>
            <p className="text-[#64748B]">Hours: Mon–Sat, 9:00 AM – 5:00 PM</p>
            <Link href="/services" className="inline-block pt-2"><Button size="sm">Raise Helpdesk Ticket</Button></Link>
          </Card>

          <Card className="p-5 space-y-2 text-xs">
            <h3 className="text-sm font-bold text-[#102A56] dark:text-blue-300 flex items-center gap-2">
              <HeartPulse className="w-4 h-4 text-[#DC2626]" /> Campus Health Centre
            </h3>
            <p className="text-[#64748B]">First-aid, basic consultation & emergency ambulance support located near Academic Block A.</p>
            <p className="font-semibold">Emergency Desk: 24×7 On-Campus Support</p>
          </Card>
        </div>
      </div>
    </PortalShell>
  );
}
