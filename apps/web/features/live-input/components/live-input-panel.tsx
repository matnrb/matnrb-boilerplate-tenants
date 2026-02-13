"use client";

import * as React from "react";

import { Button } from "@workspace/ui/components/button";
import { Textarea } from "@workspace/ui/components/textarea";
import { ClipboardPaste, Copy } from "lucide-react";

type LiveInputPanelProps = {
  content: string;
  onChange: (nextValue: string) => void;
  isLoading: boolean;
};

export function LiveInputPanel({
  content,
  onChange,
  isLoading,
}: LiveInputPanelProps) {
  const [copyFeedback, setCopyFeedback] = React.useState(false);
  const [pasteFeedback, setPasteFeedback] = React.useState(false);
  const copyTimeoutRef = React.useRef<number | null>(null);
  const pasteTimeoutRef = React.useRef<number | null>(null);

  const handleChange = React.useCallback(
    (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      onChange(event.target.value);
    },
    [onChange]
  );

  React.useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      if (pasteTimeoutRef.current) {
        window.clearTimeout(pasteTimeoutRef.current);
      }
    };
  }, []);

  const handleCopy = React.useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopyFeedback(true);
      if (copyTimeoutRef.current) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopyFeedback(false);
      }, 1200);
    } catch {
      // no-op; clipboard errors are surfaced by browser UI
    }
  }, [content]);

  const handlePaste = React.useCallback(async () => {
    try {
      const clipboardText = await navigator.clipboard.readText();
      onChange(clipboardText);
      setPasteFeedback(true);
      if (pasteTimeoutRef.current) {
        window.clearTimeout(pasteTimeoutRef.current);
      }
      pasteTimeoutRef.current = window.setTimeout(() => {
        setPasteFeedback(false);
      }, 1200);
    } catch {
      // no-op; clipboard errors are surfaced by browser UI
    }
  }, [onChange]);

  return (
    <div className="space-y-3">
      <Textarea
        value={content}
        onChange={handleChange}
        placeholder="Start typing. Every device signed in to this account will see the update instantly."
        className="min-h-[280px] resize-none"
        disabled={isLoading}
      />
      <div className="flex gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={handlePaste}
          disabled={isLoading || pasteFeedback}
        >
          <ClipboardPaste />
          {pasteFeedback ? "Pasted" : "Paste"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={handleCopy}
          disabled={isLoading || copyFeedback}
        >
          <Copy />
          {copyFeedback ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}
