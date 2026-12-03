"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function BlogShareActions({ title, locale }: { title: string; locale: string }) {
  const [copied, setCopied] = useState(false);
  const isMn = locale === "mn";

  function shareUrl(network: "facebook" | "x") {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(title);
    window.open(network === "facebook" ? `https://www.facebook.com/sharer/sharer.php?u=${url}` : `https://twitter.com/intent/tweet?url=${url}&text=${text}`, "_blank", "noopener,noreferrer,width=720,height=520");
  }

  async function copyLink() {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="blog-share" aria-label={isMn ? "Нийтлэл хуваалцах" : "Share article"}>
      <span><Share2 size={17} aria-hidden="true" />{isMn ? "Хуваалцах" : "Share"}</span>
      <button type="button" onClick={() => shareUrl("facebook")}><Share2 size={16} aria-hidden="true" />Facebook</button>
      <button type="button" onClick={() => shareUrl("x")}>X</button>
      <button type="button" onClick={copyLink}>{copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{copied ? (isMn ? "Хууллаа" : "Copied") : (isMn ? "Линк хуулах" : "Copy link")}</button>
    </div>
  );
}
