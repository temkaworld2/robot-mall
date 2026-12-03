"use client";

import NextImage, { ImageProps as NextImageProps } from "next/image";
import { useState } from "react";

const PLACEHOLDER = "/images/placeholder.png";

function asciiSafeUrl(url: string): string {
  return url.replace(/[^\x00-\x7F]/gu, (character) => encodeURIComponent(character));
}

function getFileUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http") || url.startsWith("/")) return asciiSafeUrl(url);
  const endpoint = process.env.NEXT_PUBLIC_ERXES_ENDPOINT || "";
  const apiDomain = endpoint.replace(/\/gateway\/graphql$/, "");
  return asciiSafeUrl(apiDomain ? `${apiDomain}/read-file?key=${url}` : url);
}

type ImageProps = Omit<NextImageProps, "src"> & {
  src?: string | null;
  fallback?: string;
};

export default function Image({
  src,
  fallback = PLACEHOLDER,
  alt = "",
  ...props
}: ImageProps) {
  const resolved = getFileUrl(src || "") || fallback;
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgSrc = failedSrc === resolved ? fallback : resolved;

  return (
    <NextImage
      {...props}
      src={imgSrc}
      alt={alt}
      onError={() => setFailedSrc(resolved)}
    />
  );
}
