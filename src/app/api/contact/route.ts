import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, email, business, message } = body;

  if (!name || !email || !business || !message) {
    return NextResponse.json({ error: "All fields required" }, { status: 400 });
  }

  // If Resend API key is configured, send email
  if (process.env.RESEND_API_KEY && process.env.CONTACT_EMAIL) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "AutomateAI <onboarding@resend.dev>",
          to: process.env.CONTACT_EMAIL,
          subject: `New Lead: ${name} from ${business}`,
          html: `
            <h2>New Lead from Website</h2>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Business:</strong> ${business}</p>
            <p><strong>Pain Point:</strong> ${message}</p>
          `,
        }),
      });
    } catch (err) {
      console.error("Email send failed:", err);
    }
  } else {
    // Log to console in dev
    console.log("📬 New lead:", { name, email, business, message });
  }

  return NextResponse.json({ success: true });
}
