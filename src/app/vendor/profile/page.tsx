"use client";

import { VendorProfileCard } from "@/components/vendor/profile.card";

// export const metadata: Metadata = {
//     title: "Profile & Settings",
//     description: "View your account and profile details.",
// };

export default function Page() {
    return (
        <div className="space-y-6">
            <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                    Vendor
                </p>
                <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    Profile
                </h1>
                <p className="mt-1 text-sm font-medium text-muted-foreground">
                    Manage your vendor profile.
                </p>
            </div>
            <div className="rounded-2xl border-2 border-border bg-card p-6 shadow-sm">
                <VendorProfileCard />
            </div>
        </div>
    );
}
