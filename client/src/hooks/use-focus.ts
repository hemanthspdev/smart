import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertFocusSession as InsertSession } from "@shared/routes"; // Renamed import to avoid collision
import { useToast } from "@/hooks/use-toast";

// Re-export type if needed elsewhere
export type InsertFocusSession = InsertSession;

export function useFocus() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: sessions, isLoading } = useQuery({
    queryKey: [api.focus.list.path],
    queryFn: async () => {
      const res = await fetch(api.focus.list.path);
      if (!res.ok) throw new Error("Failed to fetch focus sessions");
      return api.focus.list.responses[200].parse(await res.json());
    },
  });

  const createSession = useMutation({
    mutationFn: async (data: InsertSession) => {
      const res = await fetch(api.focus.create.path, {
        method: api.focus.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to save focus session");
      return api.focus.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.focus.list.path] });
      toast({ title: "Focus session saved", description: "Great job staying focused!" });
    },
  });

  return { sessions, isLoading, createSession };
}
