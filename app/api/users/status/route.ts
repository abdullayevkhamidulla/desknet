import { neon } from "@neondatabase/serverless";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

function getDB() {
  return neon(process.env.DATABASE_URL!);
}

function isValidUUID(str: string): boolean {
  const uuidRegex =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(str);
}

export async function POST(request: NextRequest) {
  const db = getDB();
  try {
    const body = await request.json();
    const { userId, isOnline } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    if (!isValidUUID(userId)) {
      return NextResponse.json({ success: true, skipped: true });
    }

    await db`
      INSERT INTO user_status (user_id, last_seen, is_online)
      VALUES (${userId}, NOW(), ${isOnline ?? true})
      ON CONFLICT (user_id) 
      DO UPDATE SET last_seen = NOW(), is_online = ${isOnline ?? true}
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating user status:", error);
    return NextResponse.json(
      { error: "Failed to update status" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  const db = getDB();
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    if (!isValidUUID(userId)) {
      return NextResponse.json({ isOnline: false, lastSeen: null });
    }

    const result = await db`
      SELECT * FROM user_status WHERE user_id = ${userId}
    `;

    if (result.length === 0) {
      return NextResponse.json({ isOnline: false, lastSeen: null });
    }

    return NextResponse.json({
      isOnline: result[0].is_online,
      lastSeen: result[0].last_seen,
    });
  } catch (error) {
    console.error("Error fetching user status:", error);
    return NextResponse.json(
      { error: "Failed to fetch status" },
      { status: 500 }
    );
  }
}
