"use client";

import { useState, useEffect } from "react";
import { Application } from "@/components/dashboard/ApplicationCard";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export function useApplicationStream(userId: string = "default_user", initialApps: Application[] = []) {
  const [applications, setApplications] = useState<Application[]>(initialApps);
  const [isLiveConnected, setIsLiveConnected] = useState(false);

  useEffect(() => {
    let eventSource: EventSource | null = null;

    try {
      eventSource = new EventSource(`${API_BASE_URL}/api/applications/stream/${userId}`);

      eventSource.onopen = () => setIsLiveConnected(true);

      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.applications) {
            setApplications(data.applications);
          }
        } catch (err) {
          console.warn("SSE parse error:", err);
        }
      };

      eventSource.onerror = () => {
        setIsLiveConnected(false);
        eventSource?.close();
      };
    } catch (err) {
      console.warn("SSE connection error:", err);
      setIsLiveConnected(false);
    }

    return () => {
      eventSource?.close();
    };
  }, [userId]);

  return { applications, isLiveConnected };
}
