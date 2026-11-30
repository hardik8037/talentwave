import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

interface ContactRequestBody {
  name: string;
  phone: string;
  email?: string;
  company?: string;
  service: string;
  budget?: string;
  message: string;
  honeypot?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ContactRequestBody;
    const { name, phone, email, company, service, budget, message, honeypot } = body;

    // Spam Bot Protection: Silently drop if honeypot field is populated
    if (honeypot && honeypot.trim().length > 0) {
      return NextResponse.json(
        { success: true, message: "Inquiry processed successfully." },
        { status: 200 }
      );
    }

    // Server-Side Input Validation
    const errors: Record<string, string> = {};

    // 1. Name: Required (min 2 characters)
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      errors.name = "Full name is required (minimum 2 characters).";
    }

    // 2. Phone: MANDATORY (valid international/domestic format, 7 to 16 digits)
    const rawPhone = typeof phone === "string" ? phone.trim() : "";
    const cleanedPhone = rawPhone.replace(/[\s\-().]/g, "");
    if (!rawPhone) {
      errors.phone = "Phone number is required.";
    } else if (
      cleanedPhone.length < 7 ||
      cleanedPhone.length > 16 ||
      !/^\+?[0-9]+$/.test(cleanedPhone)
    ) {
      errors.phone = "Please provide a valid phone number (minimum 7 digits).";
    }

    // 3. Email: OPTIONAL. Only validate syntax if non-empty
    const rawEmail = typeof email === "string" ? email.trim() : "";
    if (rawEmail.length > 0) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(rawEmail)) {
        errors.email = "Please provide a valid work email address format.";
      }
    }

    // 4. Message: Required (min 10 characters)
    if (!message || typeof message !== "string" || message.trim().length < 10) {
      errors.message = "Please share details about your project (minimum 10 characters).";
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        {
          success: false,
          errors,
          message: "Please fill out all required fields marked with an asterisk (*).",
        },
        { status: 400 }
      );
    }

    // Sanitize values
    const sanitizedData = {
      name: name.trim().slice(0, 150),
      phone: rawPhone.slice(0, 50),
      email: rawEmail ? rawEmail.toLowerCase().slice(0, 200) : "Not provided",
      company: company?.trim().slice(0, 150) || "Not provided",
      service: service?.trim() || "Not Sure Yet",
      budget: budget?.trim() || "Prefer to discuss",
      message: message.trim().slice(0, 3000),
      timestamp: new Date().toISOString(),
    };

    // 1. Optional External Email Dispatch (e.g. Resend)
    const resendApiKey = process.env.RESEND_API_KEY;
    const recipientEmail =
      process.env.CONTACT_RECEIVER_EMAIL || "talentwaveagencyltd@gmail.com";

    if (resendApiKey) {
      try {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendApiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: process.env.RESEND_FROM_EMAIL || "Talentwave Inquiries <onboarding@resend.dev>",
            to: [recipientEmail],
            reply_to: sanitizedData.email !== "Not provided" ? sanitizedData.email : undefined,
            subject: `New Client Inquiry: ${sanitizedData.name} — ${sanitizedData.service}`,
            html: `
              <h2>New Client Inquiry Received</h2>
              <p><strong>Full Name:</strong> ${sanitizedData.name}</p>
              <p><strong>Phone Number:</strong> ${sanitizedData.phone}</p>
              <p><strong>Work Email:</strong> ${sanitizedData.email}</p>
              <p><strong>Company / Brand:</strong> ${sanitizedData.company}</p>
              <p><strong>Service Requested:</strong> ${sanitizedData.service}</p>
              <p><strong>Approximate Budget:</strong> ${sanitizedData.budget}</p>
              <p><strong>Project Details:</strong></p>
              <blockquote style="background:#f4f4f5;padding:12px;border-left:4px solid #0CC0FD;">
                ${sanitizedData.message.replace(/\n/g, "<br>")}
              </blockquote>
              <p><small>Timestamp: ${sanitizedData.timestamp}</small></p>
            `,
          }),
        });
      } catch (mailError) {
        console.error("[MAIL DELIVERY EXCEPTION]:", mailError);
        // Continue to return success so client experience is uninterrupted
      }
    }

    // 2. Optional Webhook Dispatch (e.g. Slack, Discord, Zapier, CRM)
    const webhookUrl = process.env.CONTACT_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(sanitizedData),
        });
      } catch (webhookError) {
        console.error("[WEBHOOK DISPATCH EXCEPTION]:", webhookError);
      }
    }

    // 3. Server Logging for Operations
    console.info("[CLIENT INQUIRY LOGGED]:", {
      name: sanitizedData.name,
      phone: sanitizedData.phone,
      email: sanitizedData.email,
      company: sanitizedData.company,
      service: sanitizedData.service,
      budget: sanitizedData.budget,
      timestamp: sanitizedData.timestamp,
    });

    return NextResponse.json({
      success: true,
      message:
        "Thank you! Your project inquiry has been received. Our team will review your objectives and connect with you shortly.",
      data: {
        name: sanitizedData.name,
        phone: sanitizedData.phone,
        email: sanitizedData.email,
        service: sanitizedData.service,
      },
    });
  } catch (error) {
    console.error("[CONTACT API ERROR]:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          "An unexpected error occurred while processing your inquiry. Please try again or email us directly.",
      },
      { status: 500 }
    );
  }
}
