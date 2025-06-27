"use client";

import { useState, useEffect, useCallback } from 'react';

export const useWaitlistCount = () => {
    const [count, setCount] = useState<number>(0); // Start from 0 for animation
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchCount = useCallback(async () => {
        try {
            setError(null);
            const response = await fetch('/api/waitlist/count', {
                cache: 'no-store',
                headers: {
                    'Cache-Control': 'no-cache',
                },
            });

            if (response.ok) {
                const data = await response.json();
                setCount(data.count + 78); // Add 78 to actual count for marketing
            } else {
                throw new Error('Failed to fetch count');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error');
            setCount(78); // Fallback to 78 if fetch fails
            console.warn('Failed to fetch waitlist count, using fallback');
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Initial fetch with slight delay for natural feel
    useEffect(() => {
        const timer = setTimeout(() => {
            fetchCount();
        }, 100); // Small delay to make it feel more natural

        return () => clearTimeout(timer);
    }, [fetchCount]);

    // Increment count locally when someone signs up
    const incrementCount = useCallback(() => {
        setCount(prev => prev + 1);
    }, []);

    // Refresh count from server
    const refreshCount = useCallback(() => {
        setIsLoading(true);
        fetchCount();
    }, [fetchCount]);

    return {
        count,
        isLoading,
        error,
        incrementCount,
        refreshCount,
    };
}; 