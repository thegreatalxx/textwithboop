import { NextRequest, NextResponse } from "next/server";
import { ConvexClient } from "convex/server";

const convex = new ConvexClient(process.env.CONVEX_URL || "http://localhost:3000");

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const limit = parseInt(searchParams.get("limit") || "20");
  
  try {
    const skills = await convex.query("listSkills", { category, limit });
    
    return NextResponse.json({ skills: skills || [] });
  } catch (error) {
    console.error("Error fetching skills:", error);
    return NextResponse.json({ skills: [] });
  }
}