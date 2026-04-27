import { NextRequest, NextResponse } from "next/server";
import { ConvexClient } from "convex/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../auth/[...nextauth]/route";

const convex = new ConvexClient(process.env.CONVEX_URL || "http://localhost:3000");

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { skillName, version } = await request.json();
  
  try {
    await convex mutation("installSkill", { skillName, version });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error installing skill:", error);
    return NextResponse.json({ error: "Failed to install" }, { status: 500 });
  }
}