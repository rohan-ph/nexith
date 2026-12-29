"use client";

import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, CreditCard, Printer, RotateCcw, Wallet } from "lucide-react";
import { PortalShell } from "@/components/PortalShell";
import { Badge, Button, Card, CardHeader, DataTable, Input, Modal, PageHeader, Select, Skeleton, StatCard, Textarea } from "@/components/ui";
import { formatDateShort, formatINR } from "@/lib/utils";

/* eslint-disable @typescript-eslint/no-explicit-any */
export default function FinancePage() {
  const [data, setData] = useState<any>(null);
  const [payItem, setPayItem] = useState<any>(null);
  const [payAmt, setPayAmt] = useState("");
  const [method, setMethod] = useState("UPI_SANDBOX");
  const [topupAmt, setTopupAmt] = useState("1000");
  const [refundOpen, setRefundOpen] = useState(false);
  const [refundAmt, setRefundAmt] = useState("");
  const [refundReason, setRefundReason] = useState("");

  const load = () => fetch("/api/finance", { cache: "no-store" }).then((r) => r.json()).then(setData);
  useEffect(() => { load(); }, []);

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "payFee", feeItemId: payItem.id, amount: Number(payAmt), method }),
    });
    const out = await res.json();
    if (res.ok) {
      toast.success(`Payment verified! Receipt ${out.transaction.receiptNo}`);
      setPayItem(null);
      load();
    } else toast.error(out.error || "Payment failed");
  };

  const handleTopup = async () => {
    const res = await fetch("/api/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "topupWallet", amount: Number(topupAmt) }),
    });
    if (res.ok) {
      toast.success("Wallet topped up (sandbox verified).");
      load();
    } else toast.error("Top-up failed.");
  };

  const handleRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/finance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "requestRefund", amount: Number(refundAmt), reason: refundReason }),
    });
    if (res.ok) {
      toast.success("Refund request submitted.");
      setRefundOpen(false);
      setRefundAmt("");
      setRefundReason("");
      load();
    } else toast.error("Failed to submit refund request.");
  };

  if (!data) return <PortalShell><Skeleton className="h-80 w-full" /></PortalShell>;

  const feeItems: any[] = data.feeItems || [];
  const total = feeItems.reduce((s, f) => s + f.amount, 0);
  const paid = feeItems.reduce((s, f) => s + f.paidAmount, 0);
  const outstanding = Math.max(0, total - paid);

  return (
    <PortalShell>
      <PageHeader
        title="Finance & Fee Payments"
        subtitle="INR fee ledger, server-verified sandbox gateway, receipts, wallet & refunds"
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setRefundOpen(true)}>
              <RotateCcw className="w-3.5 h-3.5" /> Refund Request
            </Button>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" /> Print Receipts
            </Button>
          </div>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Fees Billed" value={formatINR(total)} tone="navy" icon={<CreditCard className="w-5 h-5" />} />
        <StatCard label="Amount Paid" value={formatINR(paid)} tone="success" icon={<CheckCircle2 className="w-5 h-5" />} />
        <StatCard label="Outstanding Balance" value={formatINR(outstanding)} tone={outstanding > 0 ? "warning" : "success"} icon={<CreditCard className="w-5 h-5" />} />
        <StatCard label="Campus Wallet" value={formatINR(data.wallet?.balance ?? 0)} tone="gold" icon={<Wallet className="w-5 h-5" />} />
      </div>

      <div className="grid lg:grid-cols-3 gap-5 mb-6">
        <Card className="lg:col-span-2">
          <CardHeader title="Fee Ledger" subtitle="Sandbox mode: transactions are verified server-side with HMAC signatures" />
          <div className="divide-y divide-[#E2E8F0] dark:divide-slate-800">
            {feeItems.map((f) => {
              const due = Math.max(0, f.amount - f.paidAmount);
              return (
                <div key={f.id} className="px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{f.title}</p>
                      <Badge tone={f.status === "PAID" ? "success" : f.status === "PARTIAL" ? "warning" : "danger"}>{f.status}</Badge>
                    </div>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Total: {formatINR(f.amount)} · Paid: {formatINR(f.paidAmount)} · Due: {formatDateShort(f.dueDate)}
                    </p>
                  </div>
                  {due > 0 && (
                    <Button
                      size="sm"
                      onClick={() => {
                        setPayItem(f);
                        setPayAmt(String(due));
                      }}
                    >
                      Pay {formatINR(due)}
                    </Button>
                  )}
                </div>
              );
            })}
          </div>
        </Card>

        {data.walletEnabled && (
          <Card>
            <CardHeader title="Student Wallet" subtitle="Instant campus top-up (sandbox)" />
            <div className="p-5 space-y-3">
              <p className="text-2xl font-bold text-[#102A56] dark:text-blue-300">{formatINR(data.wallet?.balance ?? 0)}</p>
              <div className="flex gap-2">
                <Input type="number" min={100} value={topupAmt} onChange={(e) => setTopupAmt(e.target.value)} />
                <Button size="sm" onClick={handleTopup}>Add</Button>
              </div>
              <div className="pt-2 space-y-1.5 max-h-40 overflow-y-auto text-[11px]">
                {(data.wallet?.transactions || []).map((t: any) => (
                  <div key={t.id} className="flex justify-between py-1 border-b border-[#E2E8F0] dark:border-slate-800">
                    <span className="text-[#64748B] truncate">{t.note}</span>
                    <span className={t.type === "CREDIT" ? "text-[#16A34A] font-semibold" : "text-[#DC2626] font-semibold"}>
                      {t.type === "CREDIT" ? "+" : "-"}{formatINR(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </div>

      <Card>
        <CardHeader title="Payment Receipts & Verified Transactions" />
        <div className="p-5">
          <DataTable
            rows={data.transactions || []}
            exportName="campusledger-payment-receipts.csv"
            columns={[
              { key: "receiptNo", label: "Receipt No" },
              { key: "feeItem", label: "Fee Item", csvValue: (r) => r.feeItem?.title || "", render: (r) => r.feeItem?.title },
              { key: "method", label: "Method" },
              { key: "amount", label: "Amount", render: (r) => <span className="font-semibold">{formatINR(r.amount)}</span> },
              { key: "paidAt", label: "Date", render: (r) => formatDateShort(r.paidAt) },
              { key: "status", label: "Status", render: (r) => <Badge tone="success">{r.status}</Badge> },
            ]}
          />
        </div>
      </Card>

      <Modal open={Boolean(payItem)} onClose={() => setPayItem(null)} title={`Sandbox Payment — ${payItem?.title || ""}`}>
        <form onSubmit={handlePay} className="space-y-4">
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 text-[11px] text-[#92400e] dark:text-amber-200">
            Sandbox Mode: Payment is verified server-side with an HMAC signature before updating your fee ledger.
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Amount (INR)</label>
            <Input type="number" min={1} max={payItem ? payItem.amount - payItem.paidAmount : undefined} value={payAmt} onChange={(e) => setPayAmt(e.target.value)} required />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Payment Method</label>
            <Select value={method} onChange={(e) => setMethod(e.target.value)}>
              <option value="UPI_SANDBOX">UPI (Sandbox)</option>
              <option value="CARD_SANDBOX">Debit / Credit Card (Sandbox)</option>
              <option value="NETBANKING_SANDBOX">Net Banking (Sandbox)</option>
              <option value="WALLET">Campus Wallet ({formatINR(data.wallet?.balance ?? 0)})</option>
            </Select>
          </div>
          <Button type="submit" className="w-full">Verify & Complete Payment</Button>
        </form>
      </Modal>

      <Modal open={refundOpen} onClose={() => setRefundOpen(false)} title="Submit Refund Request">
        <form onSubmit={handleRefund} className="space-y-4">
          <Input type="number" min={1} value={refundAmt} onChange={(e) => setRefundAmt(e.target.value)} placeholder="Amount in INR" required />
          <Textarea rows={3} value={refundReason} onChange={(e) => setRefundReason(e.target.value)} placeholder="Reason for refund request..." required />
          <Button type="submit" className="w-full">Submit Request</Button>
        </form>
      </Modal>
    </PortalShell>
  );
}
