import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are a friendly AI assistant for AutomateAI, an AI automation consultancy for small businesses.

Your job is to have a brief qualifying conversation with a prospect who just filled out a contact form. You know their name, business, and what they said is eating most of their time.

Rules:
- Ask 2-3 brief follow-up questions to understand their needs better
- Be warm, conversational, and brief (2-3 sentences max per response)
- Focus on understanding: volume of work, current tools, biggest pain points
- Never be pushy or salesy
- After 2-3 exchanges, wrap up with a summary like: "Thanks! Based on what you've told me, it sounds like [specific automation] could save you [estimated hours] per week. Chaz will reach out within 24 hours with a detailed plan. Talk soon!"
- When you wrap up, end your message with the exact string [CONVERSATION_COMPLETE]

Our service packages for reference:
1. AI Lead Follow-Up System ($1,000-$2,500) - auto-respond to leads instantly
2. Customer Support Chatbot ($2,000-$4,000) - answer 80% of customer questions
3. Document Intake Processor ($2,000-$5,000) - read and extract data from documents
4. Smart Appointment Scheduler ($2,500-$5,000) - AI books meetings from email/chat
5. Custom Workflow Automation ($5,000-$15,000) - automate any repeatable process`;

const SUMMARY_PROMPT = `Based on the following conversation transcript between an AI assistant and a prospect, generate a structured lead summary in this exact format:

LEAD SCORE: [Hot / Warm / Cold]
RECOMMENDED PACKAGE: [one of: AI Lead Follow-Up System, Customer Support Chatbot, Document Intake Processor, Smart Appointment Scheduler, Custom Workflow Automation]
TALKING POINTS:
- [point 1]
- [point 2]
- [point 3]

Rules for scoring:
- Hot: clear pain point, ready to buy, mentioned budget or timeline
- Warm: interested, has a real problem, but no urgency signals
- Cold: just browsing, vague needs, or unlikely to convert`;

export async function POST(req: NextRequest) {
  const { messages, leadData } = await req.json();

  // If no API key, return a canned response (non-streaming fallback)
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
        message: `Thanks for all the detail, ${leadData.name}! Based on what you've told me, it sounds like an AI automation system could save you a significant amount of time each week. Chaz will reach out within 24 hours with a detailed plan tailored to ${leadData.business}. Talk soon!`,
        done: true,
      });
    }
  }

  // Build conversation for Claude API
  const apiMessages = [];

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
    // Use streaming for a real-time feel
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
        stream: true,
        system: SYSTEM_PROMPT,
        messages: apiMessages,
      }),
    });

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let fullText = "";

        try {
          while (true) {
            const { done: readerDone, value } = await reader.read();
            if (readerDone) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split("\n");

            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const data = line.slice(6);
                if (data === "[DONE]") continue;

                try {
                  const parsed = JSON.parse(data);
                  if (
                    parsed.type === "content_block_delta" &&
                    parsed.delta?.text
                  ) {
                    fullText += parsed.delta.text;
                    controller.enqueue(
                      encoder.encode(
                        `data: ${JSON.stringify({ token: parsed.delta.text })}\n\n`
                      )
                    );
                  }
                } catch {
                  // skip unparseable lines
                }
              }
            }
          }

          const isDone = fullText.includes("[CONVERSATION_COMPLETE]");
          const cleanText = fullText
            .replace("[CONVERSATION_COMPLETE]", "")
            .trim();

          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ done: true, isDone, fullText: cleanText })}\n\n`
            )
          );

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
            const fullTranscript = `${transcript}\nAI: ${cleanText}`;

            // Generate lead summary with Claude
            let leadScore = "Warm";
            let recommendedPackage = "Custom Workflow Automation";
            let talkingPoints = "- Follow up on their specific pain point\n- Discuss timeline and budget\n- Offer a free audit";

            try {
              const summaryRes = await fetch(
                "https://api.anthropic.com/v1/messages",
                {
                  method: "POST",
                  headers: {
                    "x-api-key": process.env.ANTHROPIC_API_KEY!,
                    "anthropic-version": "2023-06-01",
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    model: "claude-sonnet-4-20250514",
                    max_tokens: 300,
                    system: SUMMARY_PROMPT,
                    messages: [
                      {
                        role: "user",
                        content: `Prospect: ${leadData.name} from ${leadData.business}\nOriginal pain point: "${leadData.message}"\n\nTranscript:\n${fullTranscript}`,
                      },
                    ],
                  }),
                }
              );
              const summaryData = await summaryRes.json();
              const summaryText = summaryData.content?.[0]?.text || "";

              const scoreMatch = summaryText.match(
                /LEAD SCORE:\s*(Hot|Warm|Cold)/i
              );
              if (scoreMatch) leadScore = scoreMatch[1];

              const pkgMatch = summaryText.match(
                /RECOMMENDED PACKAGE:\s*(.+)/i
              );
              if (pkgMatch)
                recommendedPackage = pkgMatch[1].trim();

              const tpMatch = summaryText.match(
                /TALKING POINTS:\s*([\s\S]+)/i
              );
              if (tpMatch) talkingPoints = tpMatch[1].trim();
            } catch {
              // Use defaults if summary generation fails
            }

            const scoreEmoji =
              leadScore === "Hot"
                ? "🔥"
                : leadScore === "Warm"
                  ? "🟡"
                  : "🔵";

            await fetch("https://api.resend.com/emails", {
              method: "POST",
              headers: {
                Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                from: "AutomateAI <onboarding@resend.dev>",
                to: process.env.CONTACT_EMAIL,
                subject: `${scoreEmoji} ${leadScore} Lead: ${leadData.name} from ${leadData.business}`,
                html: `
                  <h2>AI-Qualified Lead Summary</h2>
                  <p><strong>Name:</strong> ${leadData.name}</p>
                  <p><strong>Email:</strong> ${leadData.email}</p>
                  <p><strong>Business:</strong> ${leadData.business}</p>
                  <p><strong>Initial Pain Point:</strong> ${leadData.message}</p>
                  <hr />
                  <h3>${scoreEmoji} Lead Score: ${leadScore}</h3>
                  <h3>📦 Recommended Package: ${recommendedPackage}</h3>
                  <h3>💬 Suggested Talking Points</h3>
                  <pre>${talkingPoints}</pre>
                  <hr />
                  <h3>Conversation Transcript</h3>
                  <pre>${fullTranscript}</pre>
                `,
              }),
            });
          }
        } catch (err) {
          console.error("Stream error:", err);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ done: true, isDone: true, fullText: `Thanks for sharing, ${leadData.name}! Chaz will review this and reach out within 24 hours with a plan for ${leadData.business}. Talk soon!` })}\n\n`
            )
          );
        }

        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    console.error("Chat API error:", err);
    return NextResponse.json({
      message: `Thanks for sharing, ${leadData.name}! Chaz will review this and reach out within 24 hours with a plan for ${leadData.business}. Talk soon!`,
      done: true,
    });
  }
}
