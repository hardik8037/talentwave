#!/usr/bin/env python3
import json

services = [
  {
    "slug": "performance-marketing",
    "category": "Growth & Performance",
    "categoryNumber": "01",
    "serviceNumber": "01",
    "title": "Performance Marketing",
    "shortTitle": "Performance",
    "positioningStatement": "Data-driven multi-channel customer acquisition engineered for predictable ROI and scalable revenue growth.",
    "heroSupportingCopy": "We orchestrate paid search, paid social, precision retargeting and conversion landing environments into one unified acquisition system. No vanity impressions, no fragmented reporting—just measurable business outcomes.",
    "heroCapabilities": [
      "Cross-Channel Attribution",
      "Full-Funnel Media Buying",
      "Audience Segmentation",
      "Landing Page Optimization",
      "Predictable Customer Acquisition"
    ],
    "visualIdentity": {
      "accentColor": "#0CC0FD",
      "ambientGlow": "rgba(12, 192, 253, 0.15)",
      "iconType": "BarChart3",
      "diagramType": "funnel"
    },
    "businessChallenges": {
      "eyebrow": "THE BUSINESS CHALLENGE",
      "heading": "Why most multi-channel marketing campaigns underperform and burn capital.",
      "description": "Ambitious businesses face rising acquisition costs, walled-garden reporting that claims credit for the same conversion twice, and disconnected creative that fails to convert high-intent traffic.",
      "challenges": [
        {
          "title": "Rising Cost Per Acquisition (CAC)",
          "description": "Platform ad auctions grow more expensive every quarter. Operating without granular audience exclusion and algorithmic bidding discipline leads directly to diminishing margins.",
          "symptom": "Increasing ad spend with flatlining or declining new customer volume."
        },
        {
          "title": "Fragmented & Overlapping Attribution",
          "description": "Google, Meta and your CRM each report conflicting conversion figures. Without server-side tracking and unified data modeling, marketing decisions rely on flawed assumptions.",
          "symptom": "Inability to confidently allocate budget to the highest-performing channel."
        },
        {
          "title": "Creative Fatigue & Funnel Disconnect",
          "description": "High-intent ad clicks land on generic homepages or sluggish web pages that fail to fulfill the specific ad hook, creating high bounce rates and wasted spend.",
          "symptom": "Strong click-through rates that drop off entirely at the checkout or lead form."
        },
        {
          "title": "Channel Silos Without Synergy",
          "description": "Paid search, social ads, and email nurture operate independently instead of passing audience signals to warm up prospects sequentially throughout the decision cycle.",
          "symptom": "Prospects seeing disjointed messaging across touchpoints without clear progression."
        }
      ]
    },
    "solution": {
      "eyebrow": "OUR SOLUTION",
      "heading": "A unified performance architecture that connects media buying, creative, and data.",
      "description": "Talentwave treats performance marketing as an integrated engineering discipline. We build full-funnel systems that capture active demand on search, generate passive demand on social, and close intent with dedicated conversion experiences.",
      "capabilities": [
        {
          "title": "Full-Funnel Media Orchestration",
          "description": "Strategic budget deployment across Google Search, Meta Ads, and YouTube. We calibrate spend dynamically based on blended CAC and real revenue return, not platform-reported ROAS.",
          "tags": ["Google Ads", "Meta Ads", "Audience Modeling", "Budget Allocation"]
        },
        {
          "title": "Server-Side Tracking & Unified Attribution",
          "description": "Implementation of Meta Conversions API (CAPI), Google Enhanced Conversions, and first-party event tracking to bypass browser ad-blocking and maintain clean data integrity.",
          "tags": ["Server-Side CAPI", "Enhanced Conversions", "GA4 Measurement", "UTM Architecture"]
        },
        {
          "title": "Conversion Experience Engineering",
          "description": "Dedicated high-speed Next.js landing pages matched specifically to ad copy and audience intent, engineered with rapid load times and frictionless enquiry flows.",
          "tags": ["Landing Page CRO", "A/B Testing", "Speed Optimization", "Frictionless Forms"]
        },
        {
          "title": "Iterative Creative Testing Matrix",
          "description": "Structured creative testing sprints evaluating hooks, visual formats, value propositions, and calls-to-action to identify scalable creative winners each week.",
          "tags": ["Hook Variation", "Direct Response Copy", "Creative Analytics", "Motion Assets"]
        }
      ]
    },
    "deliverables": {
      "eyebrow": "WHAT WE DELIVER",
      "heading": "Concrete, verifiable assets delivered throughout your campaign lifecycle.",
      "description": "Every client engagement produces tangible assets, transparent documentation, and clean attribution infrastructure owned 100% by your business.",
      "items": [
        {
          "title": "Multi-Channel Acquisition Strategy",
          "category": "Strategic Architecture",
          "description": "Comprehensive growth blueprint defining target audience cohorts, channel mix, budget pacing models, and baseline unit economics.",
          "format": "Interactive Strategy Deck & Financial Model",
          "items": [
            "Audience ICP Persona Breakdown",
            "Competitive Media Benchmarking",
            "Channel Pacing & Margin Targets",
            "Bidding & Keyword Architecture"
          ]
        },
        {
          "title": "Attribution & Analytics Infrastructure",
          "category": "Technical Setup",
          "description": "Full server-side tracking setup configured in Google Tag Manager and connected directly to your CRM and marketing platforms.",
          "format": "Production Tracking Stack & Verification Log",
          "items": [
            "Server-Side CAPI & Enhanced Conversions",
            "Unified GA4 Event Tagging Matrix",
            "CRM Offline Conversion Pipeline",
            "Live Attribution Audit Report"
          ]
        },
        {
          "title": "Conversion Landing Page Assets",
          "category": "Creative & Engineering",
          "description": "Bespoke, lightning-fast landing environments built specifically to match campaign messaging with optimized mobile layouts.",
          "format": "Live Deployed Web Environments",
          "items": [
            "Responsive Next.js Landing Pages",
            "Dynamic Message Matching",
            "Form & Checkout Friction Audit",
            "Heatmap & Session Recording Setup"
          ]
        },
        {
          "title": "Weekly Optimization & Real-Time Dashboard",
          "category": "Management & Growth",
          "description": "Transparent 24/7 business dashboard reporting real customer acquisitions, blended CAC, and channel-by-channel efficiency.",
          "format": "Live Cloud Dashboard & Weekly Sprint Review",
          "items": [
            "Blended CAC & LTV Tracking",
            "Weekly Creative Performance Digest",
            "Pacing & Channel Rebalancing",
            "Quarterly Scaling Roadmap"
          ]
        }
      ]
    },
    "approach": {
      "eyebrow": "OUR APPROACH",
      "heading": "The 4-stage connected performance methodology.",
      "description": "A disciplined, iterative progression that moves from rigorous foundational diagnostics to aggressive, profitable scaling.",
      "steps": [
        {
          "step": "01",
          "title": "Audit & Instrumentation",
          "tagline": "Diagnostic Foundation",
          "description": "We inspect past campaign history, tracking health, audience overlaps, and conversion drop-offs to establish your true baseline unit economics.",
          "outcome": "Comprehensive tracking audit and baseline profitability model."
        },
        {
          "step": "02",
          "title": "Architecture & Testing Sprint",
          "tagline": "System Setup",
          "description": "We build server-side tracking, configure campaign account structures, launch bespoke landing pages, and seed initial creative variations.",
          "outcome": "Live acquisition campaigns and high-converting landing environments."
        },
        {
          "step": "03",
          "title": "Optimization & Validation",
          "tagline": "Signal Consolidation",
          "description": "We prune underperforming ad sets, reallocate spend to winning creative hooks, and test landing page variants to drive down cost per conversion.",
          "outcome": "Stabilized customer acquisition cost with verified attribution."
        },
        {
          "step": "04",
          "title": "Expansion & Scaling",
          "tagline": "Profitable Compounding",
          "description": "With unit economics verified, we scale budget prudently, introduce lookalike modeling, and expand into complementary capture channels.",
          "outcome": "Predictable revenue growth backed by transparent attribution."
        }
      ]
    },
    "whyTalentwave": {
      "eyebrow": "WHY TALENTWAVE",
      "heading": "Practical reasons ambitious businesses partner with us for performance.",
      "description": "We are not an agency that hides behind vanity impressions or confusing jargon. We operate as your dedicated growth partner with complete transparency.",
      "reasons": [
        {
          "title": "Direct Access to Senior Media Buyers",
          "description": "You work directly with experienced growth engineers who manage your campaigns daily—never passed off to junior account coordinators or interns.",
          "practicalValue": "Clear communication, faster execution, and zero translation loss."
        },
        {
          "title": "You Own 100% of Accounts & Data",
          "description": "All ad accounts, pixels, server containers, and tracking data remain in your company's ownership. If you ever leave, everything we built remains yours.",
          "practicalValue": "No captive agency contracts; complete institutional asset ownership."
        },
        {
          "title": "Engineering + Creative Under One Roof",
          "description": "Unlike traditional media agencies that require external developers to build landing pages or fix tracking, our in-house engineering team handles it immediately.",
          "practicalValue": "Landing pages and tracking fixes ship in hours, not weeks."
        },
        {
          "title": "Revenue & Margin Focus, Not Vanity Metrics",
          "description": "We calibrate bidding strategies against your business margin, gross profit, and actual customer lifetime value rather than platform-reported impressions.",
          "practicalValue": "Decisions made around bank balance reality, not ad platform vanity."
        }
      ]
    },
    "faqs": {
      "eyebrow": "FREQUENTLY ASKED QUESTIONS",
      "heading": "Clear answers to common questions about performance marketing.",
      "items": [
        {
          "question": "How is performance marketing different from standalone Google or Meta Ads?",
          "answer": "Performance marketing looks at the entire customer journey across all touchpoints rather than treating channels as isolated silos. Google Ads captures active search intent, Meta Ads creates demand and builds audience interest, and retargeting nurtures warm prospects. By connecting these channels with server-side tracking and dedicated landing environments, performance marketing ensures your budget is allocated dynamically to whichever platform delivers the most profitable customer acquisition at any given moment."
        },
        {
          "question": "What minimum ad budget is recommended to see meaningful results?",
          "answer": "While we adapt campaign architecture to your business stage, we generally recommend a minimum monthly media spend of $3,000 to $5,000 across channels. This volume provides the ad platform machine learning algorithms with sufficient conversion data points to exit the learning phase quickly and optimize bidding effectively. Our management fee is separate from media spend paid directly to the platforms."
        },
        {
          "question": "How do you handle iOS privacy updates and browser ad-blockers?",
          "answer": "We implement robust server-side tracking using Meta Conversions API (CAPI), Google Enhanced Conversions, and first-party event instrumentation deployed via Google Tag Manager Server Container. By routing event data through your own custom domain subdomain (e.g., data.yourbrand.com), tracking signals bypass client-side browser restrictions and Safari ITP limitations with full user consent compliance."
        },
        {
          "question": "Do you create the ad creative and landing pages, or do we supply them?",
          "answer": "We handle both. Our integrated team writes conversion-focused ad copy, designs static and animated motion assets, and builds custom Next.js landing pages designed specifically for your ad campaigns. If you have an internal brand team or preferred assets, we seamlessly integrate and iterate on your existing brand material."
        },
        {
          "question": "How quickly can we expect to see initial campaign results?",
          "answer": "Initial setup, tracking instrumentation, and landing page deployment typically take 7 to 14 business days. Once campaigns are live, initial traffic and engagement data are visible within 24 to 48 hours. Most campaigns stabilize and reach consistent unit economics within 30 to 45 days as audience signal learning completes and creative A/B testing identifies winning variations."
        }
      ]
    },
    "seo": {
      "title": "Performance Marketing Services — Talentwave Digital",
      "description": "Data-driven multi-channel customer acquisition engineered for predictable ROI and scalable revenue growth. Server-side tracking, creative testing, and conversion CRO.",
      "keywords": [
        "performance marketing agency",
        "customer acquisition",
        "multi-channel marketing",
        "conversion rate optimization",
        "ROAS optimization",
        "paid media strategy"
      ]
    },
    "relatedServices": [
      {
        "slug": "google-ads",
        "title": "Google Ads",
        "category": "Growth & Performance",
        "description": "High-intent search, shopping, and performance max campaigns."
      },
      {
        "slug": "meta-ads",
        "title": "Meta Ads",
        "category": "Growth & Performance",
        "description": "Creative-led conversion campaigns across Instagram and Facebook."
      },
      {
        "slug": "web-development",
        "title": "Web Development",
        "category": "Creative & Engineering",
        "description": "Next.js web applications, creative technology, and interactive 3D."
      }
    ]
  }
]
print("Done header and performance-marketing")

