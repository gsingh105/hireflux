// src/app/api/interviews/initiate/route.ts
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import prisma from "@/lib/db";
import axios, { AxiosError } from "axios"; // Import AxiosError

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      console.error("Authentication Error: User session not found.");
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { candidateId } = await request.json();

    // 1. Fetch Candidate and Validation
    const candidate = await prisma.candidate.findFirst({
      where: {
        id: candidateId,
        job: {
          userId: session.user.id,
        },
      },
      include: {
        job: true,
      },
    });

    if (!candidate) {
      console.warn(`Candidate not found or unauthorized for ID: ${candidateId}`);
      return NextResponse.json(
        { error: "Candidate not found or unauthorized" },
        { status: 404 }
      );
    }
    
    // **CRITICAL CHECK: Phone Number Format**
    if (!candidate.phone || !candidate.phone.startsWith('+')) {
        console.error(`Validation Error: Candidate phone is invalid: ${candidate.phone}`);
        return NextResponse.json(
            { error: "Invalid candidate phone number format. Must be E.164 (e.g., +15551234567)." },
            { status: 400 } // Use 400 for client data validation error
        );
    }


    // 2. Check Environment Variables (Crucial for 400 errors)
    const VAPI_API_KEY = process.env.VAPI_API_KEY;
    const VAPI_PHONE_NUMBER_ID = process.env.VAPI_PHONE_NUMBER_ID;

    if (!VAPI_API_KEY) {
        console.error("Configuration Error: VAPI_API_KEY is not set.");
        return NextResponse.json(
            { error: "Server configuration error: VAPI_API_KEY missing." },
            { status: 500 }
        );
    }

    if (!VAPI_PHONE_NUMBER_ID) {
        console.error("Configuration Error: VAPI_PHONE_NUMBER_ID is not set.");
        return NextResponse.json(
            { error: "Server configuration error: VAPI_PHONE_NUMBER_ID missing." },
            { status: 500 }
        );
    }

    // 3. Create initial interview record
    const interview = await prisma.interview.create({
      data: {
        candidateId: candidate.id,
        vapiCallStatus: "initiated",
      },
    });

    // 4. Prepare Vapi call configuration
    const vapiConfig = {
      assistant: {
        name: "HR Interview Assistant",
        model: {
          provider: "google",
          model: "gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content: `You are an HR interviewer conducting a phone interview for the position of ${candidate.job.title}. 
Job Requirements:
${candidate.job.requirements}
Candidate Information:
- Name: ${candidate.name}
- Experience: ${candidate.experience || "Not provided"}
- Education: ${candidate.education || "Not provided"}
- Skills: ${candidate.skills || "Not provided"}

Conduct a professional interview covering: 1. Introduction and background, 2. Relevant experience for this role, 3. Technical skills assessment, 4. Cultural fit questions, 5. Candidate's questions. Be professional, friendly, and thorough. Take notes on their responses.`,
            },
          ],
        },
        voice: {
          provider: "11labs",
          voiceId: "21m00Tcm4TlvDq8ikWAM", // Default professional voice
        },
        recordingEnabled: true,
        endCallFunctionEnabled: true,
      },
      phoneNumberId: VAPI_PHONE_NUMBER_ID, // Use the checked variable
      customer: {
        number: candidate.phone,
        name: candidate.name,
      },
    };
    
    // **DEBUGGING LOGS**
    console.log("DEBUG: Sending Vapi Payload:", JSON.stringify(vapiConfig, null, 2));


    // 5. Initiate Vapi call
    const vapiResponse = await axios.post(
      "https://api.vapi.ai/call/phone",
      vapiConfig,
      {
        headers: {
          Authorization: `Bearer ${VAPI_API_KEY}`,
          "Content-Type": "application/json",
        },
      }
    );

    // 6. Update interview with Vapi call ID
    await prisma.interview.update({
      where: { id: interview.id },
      data: {
        vapiCallId: vapiResponse.data.id,
        vapiCallStatus: "in-progress",
      },
    });

    return NextResponse.json({
      interviewId: interview.id,
      callId: vapiResponse.data.id,
      status: "initiated",
    });

  } catch (error) {
    // --- Specific Axios Error Handling for Vapi API ---
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;
      
      const status = axiosError.response?.status || 500;
      const responseData = axiosError.response?.data;
      const errorMessage = responseData 
          ? `Vapi Error: Status ${status}. Details: ${JSON.stringify(responseData)}`
          : `Axios Error: Failed to connect or received status ${status}.`;

      console.error(`Vapi Call Failed: ${errorMessage}`, axiosError.message);

      // Return the specific Vapi status code and error details to the client
      return NextResponse.json(
        { 
          error: "Vapi API call failed.", 
          details: responseData || axiosError.message, 
          status
        },
        { status: status }
      );
    }
    
    // --- General/Unexpected Error Handling ---
    console.error("Unexpected Error initiating interview:", error);
    return NextResponse.json(
      { error: "Failed to initiate interview due to an unexpected server error." },
      { status: 500 }
    );
  }
}