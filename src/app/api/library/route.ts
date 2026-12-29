import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getAuthorizedStudentProfileId, logAudit, requireApiAuth } from "@/lib/auth";

export async function GET() {
  const { session, error } = await requireApiAuth();
  if (error || !session) return error;

  const isLibrarian = ["LIBRARIAN", "ADMIN", "PRINCIPAL"].includes(session.role);
  const studentId = await getAuthorizedStudentProfileId(session);

  const books = await prisma.book.findMany({ orderBy: { title: "asc" } });
  const loans = await prisma.bookLoan.findMany({
    where: isLibrarian ? {} : studentId ? { studentId } : { id: "__none__" },
    include: {
      book: { select: { title: true, author: true, isbn: true, shelf: true } },
      student: { select: { regNo: true, user: { select: { name: true } } } },
    },
    orderBy: { issuedAt: "desc" },
  });
  const recommendations = await prisma.bookRecommendation.findMany({
    where: isLibrarian ? {} : studentId ? { studentId } : { id: "__none__" },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ books, loans, recommendations });
}

const schema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("reserve"), bookId: z.string() }),
  z.object({ action: z.literal("renew"), loanId: z.string() }),
  z.object({
    action: z.literal("recommend"),
    title: z.string().min(2),
    author: z.string().min(2),
    isbn: z.string().optional(),
    publisher: z.string().optional(),
    copies: z.number().int().min(1).max(20).optional(),
    remarks: z.string().optional(),
  }),
]);

export async function POST(req: NextRequest) {
  const { session, error } = await requireApiAuth(["STUDENT", "FACULTY", "LIBRARIAN", "ADMIN"]);
  if (error || !session) return error;

  const studentId = session.studentProfileId || (await prisma.studentProfile.findFirst({ select: { id: true } }))?.id;
  if (!studentId) return NextResponse.json({ error: "Profile required." }, { status: 400 });

  const body = await req.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });

  if (parsed.data.action === "reserve") {
    const book = await prisma.book.findUnique({ where: { id: parsed.data.bookId } });
    if (!book || book.availableCopies <= 0) {
      return NextResponse.json({ error: "No copies available." }, { status: 400 });
    }
    const due = new Date();
    due.setDate(due.getDate() + 14);
    const loan = await prisma.bookLoan.create({
      data: {
        bookId: book.id,
        studentId,
        issuedAt: new Date().toISOString().slice(0, 10),
        dueDate: due.toISOString().slice(0, 10),
        status: "RESERVED",
      },
    });
    await prisma.book.update({ where: { id: book.id }, data: { availableCopies: { decrement: 1 } } });
    await logAudit(session.userId, "BOOK_RESERVED", "Book", book.id, book.title);
    return NextResponse.json({ loan });
  }

  if (parsed.data.action === "renew") {
    const due = new Date();
    due.setDate(due.getDate() + 14);
    const loan = await prisma.bookLoan.update({
      where: { id: parsed.data.loanId },
      data: { dueDate: due.toISOString().slice(0, 10), status: "RENEWED" },
    });
    return NextResponse.json({ loan });
  }

  const rec = await prisma.bookRecommendation.create({
    data: {
      studentId,
      title: parsed.data.title,
      author: parsed.data.author,
      isbn: parsed.data.isbn,
      publisher: parsed.data.publisher,
      copies: parsed.data.copies ?? 1,
      remarks: parsed.data.remarks,
    },
  });
  return NextResponse.json({ recommendation: rec });
}
