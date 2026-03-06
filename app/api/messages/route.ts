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

export async function GET(request: NextRequest) {
  const db = getDB();
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const conversationWith = searchParams.get("conversationWith");

    if (!userId) {
      return NextResponse.json(
        { error: "userId is required" },
        { status: 400 }
      );
    }

    if (!isValidUUID(userId)) {
      return NextResponse.json({ messages: [] });
    }

    let messages;
    if (conversationWith) {
      if (!isValidUUID(conversationWith)) {
        return NextResponse.json({ messages: [] });
      }
      messages = await db`
        SELECT m.*, 
               s.first_name as sender_first_name, 
               s.last_name as sender_last_name,
               s.photo_file as sender_avatar,
               r.first_name as receiver_first_name,
               r.last_name as receiver_last_name
        FROM messages m
        LEFT JOIN users s ON m.sender_id = s.id
        LEFT JOIN users r ON m.receiver_id = r.id
        WHERE (m.sender_id = ${userId} AND m.receiver_id = ${conversationWith})
           OR (m.sender_id = ${conversationWith} AND m.receiver_id = ${userId})
        ORDER BY m.created_at ASC
      `;
    } else {
      messages = await db`
        SELECT m.*, 
               s.first_name as sender_first_name, 
               s.last_name as sender_last_name,
               s.photo_file as sender_avatar,
               r.first_name as receiver_first_name,
               r.last_name as receiver_last_name
        FROM messages m
        LEFT JOIN users s ON m.sender_id = s.id
        LEFT JOIN users r ON m.receiver_id = r.id
        WHERE m.sender_id = ${userId} OR m.receiver_id = ${userId}
        ORDER BY m.created_at DESC
      `;
    }

    return NextResponse.json({ messages });
  } catch (error) {
    console.error("Error fetching messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const db = getDB();
  try {
    const body = await request.json();
    const { senderId, receiverId, content, attachments } = body;

    if (!senderId || !receiverId) {
      return NextResponse.json(
        { error: "senderId and receiverId are required" },
        { status: 400 }
      );
    }

    if (!isValidUUID(senderId) || !isValidUUID(receiverId)) {
      return NextResponse.json(
        { error: "Invalid user IDs" },
        { status: 400 }
      );
    }

    if (!content && (!attachments || attachments.length === 0)) {
      return NextResponse.json(
        { error: "Message content or attachments required" },
        { status: 400 }
      );
    }

    const result = await db`
      INSERT INTO messages (sender_id, receiver_id, content, attachments)
      VALUES (${senderId}, ${receiverId}, ${content || ""}, ${JSON.stringify(attachments || [])})
      RETURNING *
    `;

    await db`
      INSERT INTO user_status (user_id, last_seen, is_online)
      VALUES (${senderId}, NOW(), true)
      ON CONFLICT (user_id) 
      DO UPDATE SET last_seen = NOW(), is_online = true
    `;

    return NextResponse.json({ message: result[0] });
  } catch (error) {
    console.error("Error sending message:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const db = getDB();
  try {
    const body = await request.json();
    const { messageIds, readBy } = body;

    if (!messageIds || !Array.isArray(messageIds) || messageIds.length === 0) {
      return NextResponse.json(
        { error: "messageIds array is required" },
        { status: 400 }
      );
    }

    await db`
      UPDATE messages 
      SET is_read = true, read_at = NOW()
      WHERE id = ANY(${messageIds}::uuid[])
      AND receiver_id = ${readBy}
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error marking messages as read:", error);
    return NextResponse.json(
      { error: "Failed to mark messages as read" },
      { status: 500 }
    );
  }
}
