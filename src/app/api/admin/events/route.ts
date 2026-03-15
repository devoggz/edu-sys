import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session || (session.user.role !== "SUPER_ADMIN" && session.user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const { title, description, startDate, endDate, type, classId, location, color, allDay } = body;

  if (!title || !startDate || !endDate) {
    return NextResponse.json({ error: "Title, start date and end date are required" }, { status: 400 });
  }

  const event = await prisma.calendarEvent.create({
    data: {
      title,
      description: description || null,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      type: type || "EVENT",
      classId: classId || null,
      location: location || null,
      color: color || "#3b82f6",
      allDay: allDay === true || allDay === "true",
    },
  });

  return NextResponse.json(event, { status: 201 });
}

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const events = await prisma.calendarEvent.findMany({
    orderBy: { startDate: "asc" },
    include: { class: true },
  });

  return NextResponse.json(events);
}
