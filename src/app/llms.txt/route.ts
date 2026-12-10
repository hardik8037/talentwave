import { buildLlmsTxtContent } from "@/lib/seo/llms";

export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const content = await buildLlmsTxtContent();
  return new Response(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
