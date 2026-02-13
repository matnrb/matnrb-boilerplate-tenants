"use client";

import * as React from "react";

import { LiveInputPanel, useLiveNotes } from "@/features/live-input";
import { Button } from "@workspace/ui/components/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@workspace/ui/components/drawer";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@workspace/ui/components/sidebar";

type NavToolsProps = {
  userId: string;
};

export function NavTools({ userId }: NavToolsProps) {
  const [isLiveInputOpen, setIsLiveInputOpen] = React.useState(false);
  const { content, updateContent, isConnected, isLoading } = useLiveNotes({
    userId,
    enabled: isLiveInputOpen,
  });

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Tools</SidebarGroupLabel>
      <SidebarMenu>
        <SidebarMenuItem>
          <Drawer
            direction="left"
            open={isLiveInputOpen}
            onOpenChange={setIsLiveInputOpen}
          >
            <DrawerTrigger asChild>
              <SidebarMenuButton>
                <span>Live Input</span>
              </SidebarMenuButton>
            </DrawerTrigger>
            <DrawerContent className="flex h-full max-h-full flex-col">
              <DrawerHeader className="border-b">
                <DrawerTitle>Live Input</DrawerTitle>
                <DrawerDescription>
                  Realtime note synced across your devices.
                </DrawerDescription>
              </DrawerHeader>
              <div className="flex-1 overflow-auto p-4">
                {isLiveInputOpen ? (
                  <LiveInputPanel
                    content={content}
                    onChange={updateContent}
                    isLoading={isLoading}
                  />
                ) : null}
              </div>
              <div className="mt-auto border-t p-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {isLoading
                      ? "Loading..."
                      : isConnected
                        ? "Synced"
                        : "Connecting..."}
                  </span>
                  {isConnected ? (
                    <span className="text-green-600">●</span>
                  ) : (
                    <span className="text-muted-foreground">○</span>
                  )}
                </div>
                <DrawerClose asChild>
                  <Button variant="secondary" className="w-full">
                    Close
                  </Button>
                </DrawerClose>
              </div>
            </DrawerContent>
          </Drawer>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
