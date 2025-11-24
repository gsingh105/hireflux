// src/app/api/webhooks/vapi/route.ts
import { NextRequest, NextResponse } from "next/server";

import { generateInterviewReport } from "@/lib/gemini";
import prisma from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    
    // Vapi webhook events
    const { type, call } = payload;

    if (!call?.id) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const interview = await prisma.interview.findFirst({
      where: { vapiCallId: call.id },
      include: {
        candidate: {
          include: {
            job: true,
          },
        },
      },
    });

    if (!interview) {
      return NextResponse.json({ error: "Interview not found" }, { status: 404 });
    }

    // Handle different event types
    switch (type) {
      case "call.started":
        await prisma.interview.update({
          where: { id: interview.id },
          data: { vapiCallStatus: "in-progress" },
        });
        break;

      case "call.ended":
        // Extract transcript and metadata
        const transcript = call.transcript || "";
        const duration = call.duration || 0;

        await prisma.interview.update({
          where: { id: interview.id },
          data: {
            vapiCallStatus: "completed",
            transcript,
            duration,
          },
        });

        // Generate AI analysis using Gemini
        try {
          const analysis = await generateInterviewReport({
            transcript,
            candidate: interview.candidate,
            job: interview.candidate.job,
          });

          await prisma.interview.update({
            where: { id: interview.id },
            data: {
              summary: analysis.summary,
              aiAnalysis: analysis.analysis,
              score: analysis.score,
              recommendation: analysis.recommendation,
            },
          });
        } catch (error) {
          console.error("Error generating AI analysis:", error);
        }
        break;

      case "call.failed":
        await prisma.interview.update({
          where: { id: interview.id },
          data: { vapiCallStatus: "failed" },
        });
        break;
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Vapi webhook error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}