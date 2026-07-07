import { callAgent } from "@/agent";
import { getMongoClient } from "@/lib/mongodb";

export const maxDuration = 60;

export async function POST(request: Request) {
  let body: { message?: string; threadId?: string };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { message, threadId } = body;

  if (!message || typeof message !== "string") {
    return Response.json({ error: "Message is required" }, { status: 400 });
  }

  const resolvedThreadId = threadId || Date.now().toString();

  try {
    const client = getMongoClient();
    const response = await callAgent(client, message, resolvedThreadId);
    return Response.json({ threadId: resolvedThreadId, response });
  } catch (error) {
    console.error("Error in chat:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
