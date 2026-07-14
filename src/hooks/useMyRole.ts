import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getMyRole } from "@/lib/roles.functions";

export function useMyRole() {
  const fn = useServerFn(getMyRole);
  return useQuery({
    queryKey: ["myRole"],
    queryFn: () => fn(),
    staleTime: 60_000,
  });
}