import { useEffect, useRef } from "react";
import api from "@/lib/axios";
import { useAuthStore } from "@/store/auth.store";

const MERCURE_URL = import.meta.env.VITE_MERCURE_URL as string | undefined;

/**
 * Abonnement temps reel (Mercure) au topic prive de l'utilisateur : joue un
 * son des qu'une notification (push) est emise cote back, pendant que l'app
 * est ouverte — independant de la permission navigateur Web Push.
 */
export function useNotificationSound() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !MERCURE_URL) return;

    let eventSource: EventSource | null = null;
    let cancelled = false;

    audioRef.current ??= new Audio("/sounds/notification.wav");

    api
      .get<{ topic: string }>("/api/mercure/subscriber-jwt", { withCredentials: true })
      .then(({ data }) => {
        if (cancelled) return;
        const url = new URL(MERCURE_URL);
        url.searchParams.set("topic", data.topic);
        eventSource = new EventSource(url, { withCredentials: true });
        eventSource.onmessage = () => {
          audioRef.current?.play().catch(() => {
            // lecture bloquee par le navigateur (pas d'interaction utilisateur encore) : ignore
          });
        };
      })
      .catch(() => {
        // pas de son temps reel si l'abonnement echoue : best-effort, non bloquant
      });

    return () => {
      cancelled = true;
      eventSource?.close();
    };
  }, [isAuthenticated]);
}
