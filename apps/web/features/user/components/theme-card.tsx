"use client";

import { useTheme } from "next-themes";
import { Laptop, Moon, Sun } from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Label } from "@workspace/ui/components/label";

export function ThemeCard() {
  const { theme, setTheme } = useTheme();
  const currentTheme = theme ?? "system";
  const themeOptions = {
    light: {
      label: "Light",
      icon: Sun,
    },
    dark: {
      label: "Dark",
      icon: Moon,
    },
    system: {
      label: "System",
      icon: Laptop,
    },
  } as const;
  const CurrentIcon = themeOptions[currentTheme as keyof typeof themeOptions]
    ?.icon;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>Theme</CardTitle>
        <CardDescription>Select the theme for your dashboard.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3 pt-2 pb-4">
        <Label htmlFor="theme-select">Theme</Label>
        <Select
          value={currentTheme}
          onValueChange={(value) => {
            if (value) {
              setTheme(value);
            }
          }}
        >
          <SelectTrigger id="theme-select" className="w-full sm:w-[220px]">
            <SelectValue asChild>
              <span className="flex items-center gap-2">
                {CurrentIcon ? (
                  <CurrentIcon className="text-muted-foreground" />
                ) : null}
                {themeOptions[currentTheme as keyof typeof themeOptions]?.label}
              </span>
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="light">
              <span className="flex items-center gap-2">
                <Sun className="text-muted-foreground" />
                Light
              </span>
            </SelectItem>
            <SelectItem value="dark">
              <span className="flex items-center gap-2">
                <Moon className="text-muted-foreground" />
                Dark
              </span>
            </SelectItem>
            <SelectItem value="system">
              <span className="flex items-center gap-2">
                <Laptop className="text-muted-foreground" />
                System
              </span>
            </SelectItem>
          </SelectContent>
        </Select>
      </CardContent>
    </Card>
  );
}
