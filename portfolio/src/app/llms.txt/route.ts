import { buildPortfolioLlmsTxtContent } from "@/lib/seo/llms";

export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const body = await buildPortfolioLlmsTxtContent();
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
