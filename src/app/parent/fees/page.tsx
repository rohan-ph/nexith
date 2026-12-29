"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, Printer, Wallet } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, DataTable, PageHeader, Skeleton, StatCard } from "@/components/ui";
import { formatDateShort, formatINR } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function ParentFeesPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetch("/api/parent", { cache: "no-store" }).then((r) => r.json()).then(setData);
  }, []);

  if (!data?.ward) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const { ward, kpis, feeItems, payments } = data;

  return (
    <PortalShell>
      <PageHeader
        title="Fees & Payments"
        subtitle={`${ward.name} (${ward.regNo}) · Fee ledger, due dates & verified receipts`}
        action={<Button variant="outline" size="sm" onClick={() => window.print()} className="no-print"><Printer className="w-3.5 h-3.5" /> Print Receipts</Button>}
      />

      <div className="grid sm:grid-cols-3 gap-5 mb-6">
        <StatCard label="Total Fees Billed" value={formatINR(kpis.totalFees)} tone="navy" icon={<CreditCard className="w-5 h-5" />} />
        <StatCard label="Amount Paid" value={formatINR(kpis.paidFees)} tone="success" icon={<CheckCircle2 className="w-5 h-5" />} />
        <StatCard label="Outstanding Balance" value={formatINR(kpis.outstandingFees)} tone={kpis.outstandingFees > 0 ? "warning" : "success"} icon={<Wallet className="w-5 h-5" />} />
      </div>

      <Card className="mb-6">
        <CardHeader title="Fee Ledger" />
        <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800 px-5">
          {feeItems.map((f: any) => (
            <div key={f.id} className="py-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <p className="text-sm font-semibold">{f.title}</p>
                <p className="text-[#64748B] mt-0.5">Category: {f.category} · Due {formatDateShort(f.dueDate)} · Paid {formatINR(f.paidAmount)} / {formatINR(f.amount)}</p>
              </div>
              <Badge tone={f.status === "PAID" ? "success" : f.status === "PARTIAL" ? "warning" : "danger"}>{f.status}</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <CardHeader title="Verified Payment Receipts" />
        <div className="p-5">
          <DataTable
            rows={payments}
            exportName={`ward-receipts-${ward.regNo}.csv`}
            columns={[
              { key: "receiptNo", label: "Receipt No" },
              { key: "feeItem", label: "Fee Item", csvValue: (r) => r.feeItem?.title || "", render: (r) => r.feeItem?.title },
              { key: "method", label: "Method" },
              { key: "paidAt", label: "Paid On", render: (r) => formatDateShort(r.paidAt) },
              { key: "amount", label: "Amount", render: (r) => <span className="font-semibold text-[#16A34A]">{formatINR(r.amount)}</span> },
              { key: "status", label: "Status", render: (r) => <Badge tone="success">{r.status}</Badge> },
            ]}
          />
        </div>
      </Card>
    </PortalShell>
  );
}
