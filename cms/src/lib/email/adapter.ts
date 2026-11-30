import type { PayloadEmailAdapter, SendEmailOptions } from "payload";

export interface RecordedTestEmail {
  to: SendEmailOptions["to"];
  subject: string;
  html?: string;
  text?: string;
  sentAt: string;
}

declare global {
  var __talentwaveTestEmailOutbox: RecordedTestEmail[] | undefined;
}

/**
 * Safe foundation email adapter for password reset and invitation workflows.
 * Captures emails cleanly during automated tests and logs non-sensitive dispatch metadata in dev
 * without exposing plaintext reset tokens in production logs.
 */
export const foundationEmailAdapter: PayloadEmailAdapter = ({ payload }) => ({
  name: "talentwave-foundation-email",
  defaultFromAddress: "no-reply@talentwavedigital.com",
  defaultFromName: "Talentwave Digital CMS",
  sendEmail: async (message: SendEmailOptions) => {
    if (Array.isArray(globalThis.__talentwaveTestEmailOutbox)) {
      globalThis.__talentwaveTestEmailOutbox.push({
        to: message.to,
        subject: message.subject || "",
        html: typeof message.html === "string" ? message.html : undefined,
        text: typeof message.text === "string" ? message.text : undefined,
        sentAt: new Date().toISOString(),
      });
    }

    payload.logger.info({
      msg: "Email dispatch queued via foundation email adapter",
      to: message.to,
      subject: message.subject,
    });

    return { accepted: true };
  },
});
