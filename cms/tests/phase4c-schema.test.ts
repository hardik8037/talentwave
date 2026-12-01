import "dotenv/config";
import assert from "node:assert/strict";
import { after, before, describe, test } from "node:test";
import { getPayload, type Payload } from "payload";
import sharp from "sharp";
import configPromise from "../src/payload.config";

const RUN_ID = Date.now().toString(36);
const TEST_DOMAIN = `test-p4c-${RUN_ID}.talentwavedigital.invalid`;

function minimalLexicalDoc(text: string) {
  return {
    root: {
      type: "root",
      children: [
        {
          type: "paragraph",
          children: [
            {
              type: "text",
              detail: 0,
              format: 0,
              mode: "normal",
              style: "",
              text,
              version: 1,
            },
          ],
          direction: "ltr" as const,
          format: "" as const,
          indent: 0,
          textFormat: 0,
          version: 1,
        },
      ],
      direction: "ltr" as const,
      format: "" as const,
      indent: 0,
      version: 1,
    },
  };
}

describe("Phase 4C CMS Schema Enhancements — Author Profile, FAQs & Media Alt Text", () => {
  let payload: Payload;
  const createdIds = {
    media: [] as string[],
    blogPosts: [] as string[],
    categories: [] as string[],
  };
  let catId = "";

  before(async () => {
    const resolved = await configPromise;
    payload = await getPayload({ config: resolved });

    const cat = await payload.create({
      collection: "blog-categories",
      data: {
        name: `P4C Test Category ${RUN_ID}`,
        slug: `p4c-cat-${RUN_ID}`,
      },
      overrideAccess: true,
      context: { skipAudit: true },
    });
    catId = String(cat.id);
    createdIds.categories.push(catId);
  });

  after(async () => {
    for (const id of createdIds.blogPosts) {
      try {
        await payload.delete({
          collection: "blog-posts",
          id,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore cleanup miss
      }
    }
    for (const id of createdIds.media) {
      try {
        await payload.delete({
          collection: "media",
          id,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore cleanup miss
      }
    }
    for (const id of createdIds.categories) {
      try {
        await payload.delete({
          collection: "blog-categories",
          id,
          overrideAccess: true,
          context: { skipAudit: true },
        });
      } catch {
        // Ignore cleanup miss
      }
    }
    await payload.destroy();
  });

  test("1. All 9 migrated media assets possess meaningful descriptive altText", async () => {
    const media = await payload.find({
      collection: "media",
      limit: 50,
      overrideAccess: true,
    });
    assert.ok(media.totalDocs >= 9);
    for (const doc of media.docs) {
      if (doc.isDecorative !== true) {
        assert.ok(
          typeof doc.altText === "string" && doc.altText.trim().length >= 3,
          `Media ${doc.filename} missing meaningful altText`
        );
      }
    }
  });

  test("2. Media rejects empty altText for content images and allows empty altText only when isDecorative=true", async () => {
    const pngBytes = await sharp({
      create: {
        width: 24,
        height: 24,
        channels: 4,
        background: { r: 12, g: 192, b: 253, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    await assert.rejects(() =>
      payload.create({
        collection: "media",
        data: {
          altText: "  ",
          isDecorative: false,
        },
        file: {
          data: pngBytes,
          mimetype: "image/png",
          name: `invalid-alt-${RUN_ID}.png`,
          size: pngBytes.length,
        },
        overrideAccess: true,
        context: { skipAudit: true },
      })
    );

    const decorativeMedia = await payload.create({
      collection: "media",
      data: {
        altText: "",
        isDecorative: true,
      },
      file: {
        data: pngBytes,
        mimetype: "image/png",
        name: `decorative-${RUN_ID}.png`,
        size: pngBytes.length,
      },
      overrideAccess: true,
      context: { skipAudit: true },
    });
    createdIds.media.push(String(decorativeMedia.id));
    assert.equal(decorativeMedia.isDecorative, true);
    assert.equal(decorativeMedia.altText, "");
  });

  test("3. BlogPosts supports author profile fields, FAQ repeater validation, and blocks whitespace FAQs", async () => {
    await assert.rejects(() =>
      payload.create({
        collection: "blog-posts",
        data: {
          title: `Bad FAQ Post ${RUN_ID}`,
          slug: `bad-faq-${RUN_ID}`,
          excerpt: "Testing whitespace FAQ rejection.",
          category: catId,
          editorialStatus: "draft",
          content: minimalLexicalDoc("Body copy."),
          faqs: [{ question: "   ", answer: "Valid answer" }],
        },
        overrideAccess: true,
        context: { skipAudit: true },
      })
    );

    await assert.rejects(() =>
      payload.create({
        collection: "blog-posts",
        data: {
          title: `Bad Profile Url Post ${RUN_ID}`,
          slug: `bad-url-${RUN_ID}`,
          excerpt: "Testing unsafe author profile URL rejection.",
          category: catId,
          editorialStatus: "draft",
          content: minimalLexicalDoc("Body copy."),
          authorProfileUrl: `javascript:alert('${TEST_DOMAIN}')`,
        },
        overrideAccess: true,
        context: { skipAudit: true },
      })
    );

    const validPost = await payload.create({
      collection: "blog-posts",
      data: {
        title: `Valid Author & FAQ Post ${RUN_ID}`,
        slug: `valid-author-faq-${RUN_ID}`,
        excerpt: "Summary text for social and fallback descriptions.",
        category: catId,
        editorialStatus: "draft",
        content: minimalLexicalDoc("Body copy."),
        authorDisplayName: "Talentwave Systems Team",
        authorRole: "Engineering",
        authorBio: "Building resilient growth architectures.",
        authorProfileUrl: "https://talentwavedigital.com/about",
        faqs: [
          {
            question: "Does structured data require matching visible FAQs?",
            answer: "Yes, every JSON-LD FAQPage entry must appear visibly on the article page.",
          },
        ],
      },
      overrideAccess: true,
      context: { skipAudit: true },
    });
    createdIds.blogPosts.push(String(validPost.id));
    assert.equal(validPost.authorBio, "Building resilient growth architectures.");
    assert.equal(validPost.faqs?.length, 1);
  });
});
