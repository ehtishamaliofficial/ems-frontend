import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, location } = body; // action: 'punch-in' | 'punch-out'

    const now = new Date();
    const timeStr = now.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    if (action === "punch-in") {
      return NextResponse.json({
        success: true,
        data: {
          isPunchedIn: true,
          checkInTime: timeStr,
          checkOutTime: null,
          hoursLoggedToday: 0.1,
          location: location || "Head Office - Main Gate",
        },
        message: `Successfully punched in at ${timeStr}`,
      });
    } else {
      return NextResponse.json({
        success: true,
        data: {
          isPunchedIn: false,
          checkInTime: "08:52 AM",
          checkOutTime: timeStr,
          hoursLoggedToday: 8.6,
          location: location || "Head Office - Main Gate",
        },
        message: `Successfully punched out at ${timeStr}`,
      });
    }
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid payload or clock error" },
      { status: 400 }
    );
  }
}
