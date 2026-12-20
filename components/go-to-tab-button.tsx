"use client";

import { Button } from "@/components/ui/button";

export function GoToTabButton({ tab, label }: { tab: string; label: string }) {
    const goToTab = () => {
        const trigger = document.querySelector<HTMLButtonElement>(`[role="tab"][id$="-trigger-${tab}"]`);
        trigger?.focus();
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <Button type="button" size="sm" className="shrink-0" onClick={goToTab}>
            {label}
        </Button>
    );
}