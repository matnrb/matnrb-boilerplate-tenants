"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  getLiveNoteAction,
  saveLiveNoteAction,
} from "../actions/live-notes.actions";
import { createClient } from "@workspace/db";

const BROADCAST_THROTTLE_MS = 500;

export function useLiveNotes({
  userId,
  enabled = true,
}: {
  userId: string;
  enabled?: boolean;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [content, setContent] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isConnected, setIsConnected] = useState(false);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const throttleTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const lastSavedContentRef = useRef<string>("");
  const isUserTypingRef = useRef(false);
  const contentRef = useRef<string>("");

  // Load initial content from database
  useEffect(() => {
    if (!enabled) {
      return;
    }
    let mounted = true;

    const loadInitialContent = async () => {
      try {
        const result = await getLiveNoteAction({ userId });
        if (result.status === "error") {
          console.error("Error loading live note:", result.message);
          return;
        }

        if (mounted && result.content) {
          setContent(result.content);
          contentRef.current = result.content;
          lastSavedContentRef.current = result.content;
        }
      } catch (error) {
        console.error("Error loading live note:", error);
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void loadInitialContent();

    return () => {
      mounted = false;
    };
  }, [enabled, userId]);

  // Set up realtime subscription for postgres_changes
  useEffect(() => {
    if (!enabled) {
      setIsConnected(false);
      return;
    }
    const newChannel = supabase.channel(`live_notes:${userId}`);

    newChannel
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "live_notes",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const newRow = payload.new as {
            content: string;
            updated_at: string;
          } | null;
          const newContent = newRow?.content ?? "";

          // Check if this is our own update by comparing content
          const isOurUpdate = newContent === lastSavedContentRef.current;

          // Only update if:
          // 1. This is not our own update (different content)
          // 2. User is not actively typing
          // 3. Content is actually different from current
          if (
            !isOurUpdate &&
            !isUserTypingRef.current &&
            newContent !== contentRef.current
          ) {
            setContent(newContent);
            contentRef.current = newContent;
            // Don't update lastSavedContentRef here - that's only for our own saves
          }
        }
      )
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          setIsConnected(true);
        } else {
          setIsConnected(false);
        }
      });

    channelRef.current = newChannel;

    return () => {
      if (throttleTimeoutRef.current) {
        clearTimeout(throttleTimeoutRef.current);
      }
      supabase.removeChannel(newChannel);
    };
  }, [enabled, userId, supabase]);

  const saveContent = useCallback(
    async (newContent: string) => {
      if (!isConnected) return;

      // Update lastSavedContentRef before saving so we can identify our own updates
      lastSavedContentRef.current = newContent;

      const result = await saveLiveNoteAction({
        userId,
        content: newContent,
      });

      if (result.status === "error") {
        console.error("Error saving live note:", result.message);
      }
    },
    [isConnected, userId]
  );

  const updateContent = useCallback(
    (newContent: string) => {
      // Update local state immediately
      setContent(newContent);
      contentRef.current = newContent;
      isUserTypingRef.current = true;

      // Clear existing throttle timeout
      if (throttleTimeoutRef.current) {
        clearTimeout(throttleTimeoutRef.current);
      }

      // Set new throttle timeout
      throttleTimeoutRef.current = setTimeout(() => {
        isUserTypingRef.current = false;
        // Only save if content has changed
        if (newContent !== lastSavedContentRef.current) {
          void saveContent(newContent);
        }
      }, BROADCAST_THROTTLE_MS);
    },
    [saveContent]
  );

  return { content, updateContent, isConnected, isLoading };
}
