import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMySettings, updateMySettings, type UserSettings } from "@/lib/settings.functions";

const defaultSettings: UserSettings = {
  notif_10min: true,
  notif_5min: true,
  fullscreen_alarm: true,
  email_digest: false,
  dark_mode: false,
  language: "en",
  timezone: "UTC",
};

type Ctx = {
  settings: UserSettings;
  update: (patch: Partial<UserSettings>) => Promise<void>;
  isLoading: boolean;
};

const SettingsContext = createContext<Ctx>({ settings: defaultSettings, update: async () => {}, isLoading: false });

export function useSettings() { return useContext(SettingsContext); }

export function SettingsProvider({ children }: { children: ReactNode }) {
  const fetchSettings = useServerFn(getMySettings);
  const updateFn = useServerFn(updateMySettings);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["mySettings"],
    queryFn: () => fetchSettings(),
    staleTime: 60_000,
  });

  const settings = (data ?? defaultSettings) as UserSettings;

  const mutation = useMutation({
    mutationFn: (patch: Partial<UserSettings>) => updateFn({ data: patch }),
    onSuccess: (updated) => {
      qc.setQueryData(["mySettings"], updated);
    },
  });

  // Apply dark mode + language to <html>
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", !!settings.dark_mode);
    document.documentElement.lang = settings.language || "en";
  }, [settings.dark_mode, settings.language]);

  const value = useMemo<Ctx>(() => ({
    settings,
    update: async (patch) => { await mutation.mutateAsync(patch); },
    isLoading,
  }), [settings, isLoading, mutation]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}