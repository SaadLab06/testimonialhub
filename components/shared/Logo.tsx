"use client";

import Link from "next/link";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  linkTo?: string;
}

export function Logo({ size = "md", linkTo = "/" }: LogoProps) {
  const sizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  const content = (
    <span className={`${sizeClasses[size]} font-bold tracking-tight`}>
      <span className="text-foreground">Testimonial</span>
      <span className="font-serif italic text-primary">Hub</span>
    </span>
  );

  if (linkTo) {
    return <Link href={linkTo}>{content}</Link>;
  }

  return content;
}
