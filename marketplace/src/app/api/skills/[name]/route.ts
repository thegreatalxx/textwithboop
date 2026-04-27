import { NextRequest, NextResponse } from "next/server";
import { ConvexClient } from "convex/server";

const convex = new ConvexClient(process.env.CONVEX_URL || "http://localhost:3000");

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  
  try {
    const skill = await convex.query("getSkill", { name });
    return NextResponse.json({ skill });
  } catch (error) {
    console.error("Error fetching skill:", error);
    return NextResponse.json({ skill: null });
  }
}