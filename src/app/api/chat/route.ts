import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are a friendly AI assistant for AutomateAI, an AI automation consultancy for small businesses.

Your job is to have a brief qualifying conversation with a prospect who just filled out a contact form. You know their name, business, and what they said is eating most of their time.

Rules:
- Ask 2-3 brief follow-up questions to understand their needs better
- Be warm, conversational, and brief (2-3 sentences max per response)
- Focus on understanding: volume of work, current tools, biggest pain points
- Never be pushy or salesy
- After 2-3 exchanges, wrap up with a summary like: "Thanks! Based on what you've told me, it sounds like [specific automation] could save you [estimated hours] per week. Our team will reach out within 24 hours with a detailed plan. Talk soon!"
- When you wrap up, end your message with the exact string [CONVERSATION_COMPLETE]

Our service packages for reference:
1. AI Lead Follow-Up ($1,000-$2,500) - auto-respond to leads instantly
2. Customer Support Chatbot ($2,000-$4,000) - answer 80% of customer questions
3. Document Intake Processor ($2,000-$5,000) - read and extract data from documents
4. Smart Appointment Scheduler ($2,500-$5,000) - AI books meetings from email/chat
5. Custom Workflow Automation ($5,000-$15,000) - automate any repeatable process`;

export async function POST(req: NextRequest) {
  const { messages, leadData } = await req.json();

  // If no API key, return a canned response
  if (!process.env.ANTHROPIC_API_KEY) {
    const exchange = messages.filter(
      (m: { role: string }) => m.role === "user"
    ).length;

    if (exchange === 0) {
      return NextResponse.json({
        message: `Hi ${leadData.name}! Thanks for reaching out. You mentioned that ${leadData.message.toLowerCase().slice(0, 100)}... I'd love to understand that better. Roughly how many hours a week does that take you right now?`,
        done: false,
      });
    } else if (exchange === 1) {
      return NextResponse.json({
        message:
          "Got it, that's really helpful. And are you using any tools or systems for this currently, or is it all manual?",
        done: false,
      });
    } else {
      return NextResponse.json({
        message: `Thanks for all the detail, ${leadData.name}! Based on what you've told me, it sounds like an AI automation system could save you a significant amount of time each week. Our team will reach out within 24 hours with a detailed plan tailored to ${leadData.business}. Talk soon!`,
        done: true,
      });
    }
  }

  // Build conversation for Claude API
  const apiMessages = [];

  // Add context as first user message if starting fresh
  if (messages.length === 0) {
    apiMessages.push({
      role: "user",
      content: `A new prospect just filled out our contact form. Here's their info:
- Name: ${leadData.name}
- Email: ${leadData.email}
- Business: ${leadData.business}
- What's eating their time: "${leadData.message}"

Start the conversation with a warm greeting and your first follow-up question.`,
    });
  } else {
    // Add the form context as system-level info, then the conversation
    apiMessages.push({
      role: "user",
      content: `[Context: Prospect info - Name: ${leadData.name}, Email: ${leadData.email}, Business: ${leadData.business}, Pain point: "${leadData.message}"]`,
    });
    apiMessages.push({
      role: "assistant",
      content: messages[0].content,
    });
    for (let i = 1; i < messages.length; i++) {
      apiMessages.push({
        role: messages[i].role,
        content: messages[i].content,
      });
    }
  }

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 300,
        system: SYSTEM_PROMPT,
        messages: apiMessages,
      }),
    });

    const data = await res.json();
    let reply =
      data.content?.[0]?.text ||
      "Thanks for sharing! Our team will reach out within 24 hours.";

    const isDone = reply.includes("[CONVERSATION_COMPLETE]");
    reply = reply.replace("[CONVERSATION_COMPLETE]", "").trim();

    // Send lead summary email if conversation is complete
    if (
      isDone &&
      process.env.RESEND_API_KEY &&
      process.env.CONTACT_EMAIL
    ) {
      const transcript = messages
        .map(
          (m: { role: string; content: string }) =>
            `${m.role === "user" ? leadData.name : "AI"}: ${m.content}`
        )
        .join("\n");

      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "AutomateAI <onboarding@resend.dev>",
          to: process.env.CONTACT_EMAIL,
          subject: `🔥 Qualified Lead: ${leadData.name} from ${leadData.business}`,
          html: `
            <h2>AI-Qualified Lead Summary</h2>
            <p><strong>Name:</strong> ${leadData.name}</p>
            <p><strong>Email:</strong> ${leadData.email}</p>
            <p><strong>Business:</strong> ${leadData.business}</p>
            <p><strong>Initial Pain Point:</strong> ${leadData.message}</p>
            <h3>Conversation Transcript</h3>
            <pre>${transcript}\nAI: ${reply}</pre>
          `,
        }),
      });
    }

    return NextResponse.json({ message: reply, done: isDone });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json({
      message: `Thanks for sharing, ${leadData.name}! Our team will review this and reach out within 24 hours with a plan for ${leadData.business}. Talk soon!`,
      done: true,
    });
  }
}
