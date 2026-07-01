"use client";

import { useState } from "react";

import { Check, ClipboardList } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

export function CopyUnpaidButton({ names }: { names: string[] }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (names.length === 0) {
      toast.info("미납자가 없습니다.");
      return;
    }
    const text = `미납자: ${names.join(", ")}`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("미납자 목록이 복사되었습니다.");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <Button
      variant="outline"
      onClick={handleCopy}
      disabled={names.length === 0}
    >
      {copied ? (
        <>
          <Check className="mr-2 h-4 w-4" />
          복사됨
        </>
      ) : (
        <>
          <ClipboardList className="mr-2 h-4 w-4" />
          미납자 목록 복사 ({names.length}명)
        </>
      )}
    </Button>
  );
}
