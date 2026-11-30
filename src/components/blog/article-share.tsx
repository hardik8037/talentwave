"use client";

import * as React from "react";
import { Copy, Check, Share2 } from "lucide-react";

interface ArticleShareProps {
  title: string;
  slug: string;
}

export const ArticleShare: React.FC<ArticleShareProps> = ({ title, slug }) => {
  const [copied, setCopied] = React.useState(false);

  const getArticleUrl = () => {
    if (typeof window !== "undefined") {
      return window.location.href;
    }
    return `https://talentwavedigital.com/blog/${slug}`;
  };

  const handleCopy = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(getArticleUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareOnTwitter = () => {
    const url = encodeURIComponent(getArticleUrl());
    const text = encodeURIComponent(`${title} — via @TalentwaveDig`);
    window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, "_blank", "noopener,noreferrer");
  };

  const shareOnLinkedIn = () => {
    const url = encodeURIComponent(getArticleUrl());
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="flex items-center gap-2 pt-2">
      <span className="font-mono text-xs text-tertiary-text flex items-center gap-1.5 mr-2">
        <Share2 className="w-3.5 h-3.5" />
        <span>Share:</span>
      </span>

      {/* Copy Link Button */}
      <button
        type="button"
        onClick={handleCopy}
        className="px-3 py-1.5 rounded-lg bg-surface/70 border border-white/[0.08] hover:border-cyan/40 text-xs font-mono text-secondary-text hover:text-cyan transition-colors flex items-center gap-1.5 cursor-pointer"
        title="Copy article link"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-400" />
            <span className="text-emerald-400">Copied</span>
          </>
        ) : (
          <>
            <Copy className="w-3.5 h-3.5" />
            <span>Copy Link</span>
          </>
        )}
      </button>

      {/* X / Twitter */}
      <button
        type="button"
        onClick={shareOnTwitter}
        className="px-3 py-1.5 rounded-lg bg-surface/70 border border-white/[0.08] hover:border-cyan/40 text-xs font-mono text-secondary-text hover:text-cyan transition-colors cursor-pointer"
        title="Share on X"
      >
        X / Twitter
      </button>

      {/* LinkedIn */}
      <button
        type="button"
        onClick={shareOnLinkedIn}
        className="px-3 py-1.5 rounded-lg bg-surface/70 border border-white/[0.08] hover:border-cyan/40 text-xs font-mono text-secondary-text hover:text-cyan transition-colors cursor-pointer"
        title="Share on LinkedIn"
      >
        LinkedIn
      </button>
    </div>
  );
};

