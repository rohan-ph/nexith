import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, logAudit, requireApiAuth } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireApiAuth(["STUDENT", "PARENT", "ACCOUNTS", "ADMIN", "PRINCIPAL"]);
  if (error || !session) return error;

  let studentId = await getAuthorizedStudentProfileId(session);
  if (!studentId && ["ACCOUNTS", "ADMIN", "PRINCIPAL"].includes(session.role)) {
    const first = await prisma.studentProfile.findFirst({ select: { id: true } });
    studentId = first?.id ?? null;
  }
  if (!studentId) return NextResponse.json({ feeItems: [], transactions: [], wallet: null, refunds: [] });

  const feeItems = await prisma.feeItem.findMany({ where: { studentId }, orderBy: { dueDate: "asc" } });
  const transactions = await prisma.paymentTransaction.findMany({
    where: { studentId },
    include: { feeItem: { select: { title: true, category: true } } },
    orderBy: { paidAt: "desc" },
  });
  const wallet = await prisma.walletAccount.findUnique({
    where: { studentId },
    include: { transactions: { orderBy: { createdAt: "desc" }, take: 15 } },
  });
  const refunds = await prisma.refundRequest.findMany({ where: { studentId }, orderBy: { createdAt: "desc" } });
  const settings = await prisma.systemSetting.findUnique({ where: { id: "default" } });

  return NextResponse.json({ feeItems, transactions, wallet, refunds, walletEnabled: settings?.walletEnabled ?? true });
}

const schema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("payFee"),
    feeItemId: z.string(),
    amount: z.number().positive(),
    method: z.enum(["UPI_SANDBOX", "CARD_SANDBOX", "NETBANKING_SANDBOX", "WALLET"]),
  }),
  z.object({
    action: z.literal("topupWallet"),
    amount: z.number().positive().max(100000),
  }),
  z.object({
    action: z.literal("requestRefund"),
    amount: z.number().positive(),
    reason: z.string().min(5),
  }),
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "ACCOUNTS", "ADMIN"]);
  if (error || !session) return error;

  const studentId = session.studentProfileId || (await prisma.studentProfile.findFirst({ select: { id: true } }))?.id;
  if (!studentId) return NextResponse.json({ error: "Student profile missing." }, { status: 400 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  if (parsed.data.action === "payFee") {
    const fee = await prisma.feeItem.findFirst({ where: { id: parsed.data.feeItemId, studentId } });
    if (!fee) return NextResponse.json({ error: "Fee item not found." }, { status: 404 });

    const remaining = Math.max(0, fee.amount - fee.paidAmount);
    const payAmt = Math.min(parsed.data.amount, remaining);
    if (payAmt <= 0) return NextResponse.json({ error: "Fee is already fully paid." }, { status: 400 });

    if (parsed.data.method === "WALLET") {
      const wallet = await prisma.walletAccount.findUnique({ where: { studentId } });
      if (!wallet || wallet.balance < payAmt) {
        return NextResponse.json({ error: "Insufficient wallet balance." }, { status: 400 });
      }
      await prisma.walletAccount.update({ where: { id: wallet.id }, data: { balance: { decrement: payAmt } } });
      await prisma.walletTransaction.create({
        data: { walletId: wallet.id, amount: payAmt, type: "DEBIT", note: `Paid towards ${fee.title}` },
      });
    }

    // Server-side HMAC verification token (sandbox gateway simulation)
    const gatewayRef = `SBX-TXN-${Date.now().toString().slice(-6)}`;
    const receiptNo = `KEC-RCP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const secret = process.env.PAYMENT_SANDBOX_SECRET || "mykec-sandbox-secret";
    const signature = crypto
      .createHmac("sha256", secret)
      .update(`${gatewayRef}|${fee.id}|${payAmt}|${studentId}`)
      .digest("hex");

    const txn = await prisma.paymentTransaction.create({
      data: {
        feeItemId: fee.id,
        studentId,
        amount: payAmt,
        method: parsed.data.method,
        receiptNo,
        gatewayRef,
        signature,
        status: "VERIFIED",
      },
    });

    const newPaid = fee.paidAmount + payAmt;
    await prisma.feeItem.update({
      where: { id: fee.id },
      data: { paidAmount: newPaid, status: newPaid >= fee.amount ? "PAID" : "PARTIAL" },
    });

    await logAudit(session.userId, "FEE_PAYMENT_VERIFIED", "PaymentTransaction", txn.id, `${receiptNo} INR ${payAmt}`);
    return NextResponse.json({ transaction: txn });
  }

  if (parsed.data.action === "topupWallet") {
    const wallet = await prisma.walletAccount.upsert({
      where: { studentId },
      create: { studentId, balance: parsed.data.amount },
      update: { balance: { increment: parsed.data.amount } },
    });
    await prisma.walletTransaction.create({
      data: { walletId: wallet.id, amount: parsed.data.amount, type: "CREDIT", note: "Sandbox wallet top-up" },
    });
    await logAudit(session.userId, "WALLET_TOPUP", "WalletAccount", wallet.id, `INR ${parsed.data.amount}`);
    return NextResponse.json({ wallet });
  }

  const refund = await prisma.refundRequest.create({
    data: { studentId, amount: parsed.data.amount, reason: parsed.data.reason },
  });
  await logAudit(session.userId, "REFUND_REQUEST", "RefundRequest", refund.id, `INR ${parsed.data.amount}`);
  return NextResponse.json({ refund });
}
