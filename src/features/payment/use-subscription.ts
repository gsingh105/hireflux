"use-client"

import { useQuery } from "@tanstack/react-query";
import { authClient } from "@/lib/auth-client";

export const useSubscription = () => {
    return useQuery({
        queryKey: ["subscription"],
        queryFn: async () => {
            const { data } = await authClient.customer.state();
            console.log('Raw API response:', data); // See what you're getting
            return data;
        },
    });
}; 

export const useHasActiveSubscription = () => {
    const { data: customerState, isLoading, ...rest } = useSubscription();

    // Don't calculate hasActiveSubscription while loading
    const hasActiveSubscription = !isLoading && customerState?.activeSubscriptions && customerState.activeSubscriptions.length > 0;
    
    return {
        hasActiveSubscription,
        subscription: customerState?.activeSubscriptions?.[0],
        isLoading,
        ...rest,
    };
};