"use client";

import { useEffect, useState, type SubmitEvent } from "react";
import {
    Building2,
    FileCheck2,
    Phone,
    Mail,
    MapPin,
    Pencil,
    X,
    Check,
    AlertCircle,
    Clock,
    ShieldCheck,
    Package,
    Pause,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/shadcn.card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "../ui/badge";
import { Separator } from "../ui/separator";
import { Textarea } from "../ui/textarea";
import { useGetMyProfile, useUpdateMyProfile } from "@/hooks/sellers.hook";
import { VendorProfileCardSkeleton } from "./profile.card.skeleton";
import type { UpdateVendorProfilePayload, VendorStatus } from "@/types";

const STATUS_CONFIG: Record<
    VendorStatus,
    {
        label: string;
        variant: "secondary" | "default" | "destructive" | "outline";
        badgeClass: string;
        Icon: typeof ShieldCheck;
    }
> = {
    PENDING: {
        label: "PENDING",
        variant: "outline",
        badgeClass:
            "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        Icon: Clock,
    },
    APPROVED: {
        label: "APPROVED",
        variant: "outline",
        badgeClass:
            "border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        Icon: ShieldCheck,
    },
    REJECTED: {
        label: "REJECTED",
        variant: "destructive",
        badgeClass:
            "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300",
        Icon: AlertCircle,
    },
    SUSPENDED: {
        label: "SUSPENDED",
        variant: "destructive",
        badgeClass:
            "border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300",
        Icon: Pause,
    },
};

/** Form to show and edit business name, trade license, phone, email, address etc */
export function VendorProfileCard({ className }: { className?: string }) {
    const { data: profile, isPending, isError, error } = useGetMyProfile();
    const updateMutation = useUpdateMyProfile();

    const [isEditing, setIsEditing] = useState(false);
    const [validationError, setValidationError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const [formState, setFormState] = useState({
        businessName: "",
        tradeLicenseNo: "",
        phone: "",
        email: "",
        address: "",
    });

    useEffect(() => {
        if (profile && !isEditing) {
            setFormState({
                businessName: profile.businessName ?? "",
                tradeLicenseNo: profile.tradeLicenseNo ?? "",
                phone: profile.phone ?? "",
                email: profile.email ?? "",
                address: profile.address ?? "",
            });
        }
    }, [profile, isEditing]);

    if (isPending) {
        return <VendorProfileCardSkeleton />;
    }

    if (isError || !profile) {
        return (
            <p className="text-sm font-medium text-muted-foreground">
                {error instanceof Error
                    ? error.message
                    : "Error loading vendor profile."}
            </p>
        );
    }

    const statusInfo = STATUS_CONFIG[profile.status] ?? STATUS_CONFIG.PENDING;
    const StatusIcon = statusInfo.Icon;
    const productCount = profile.products?.length ?? 0;

    const handleOpenEdit = () => {
        setValidationError(null);
        setSuccessMessage(null);
        updateMutation.reset();
        setFormState({
            businessName: profile.businessName ?? "",
            tradeLicenseNo: profile.tradeLicenseNo ?? "",
            phone: profile.phone ?? "",
            email: profile.email ?? "",
            address: profile.address ?? "",
        });
        setIsEditing(true);
    };

    const handleCancel = () => {
        setValidationError(null);
        updateMutation.reset();
        setFormState({
            businessName: profile.businessName ?? "",
            tradeLicenseNo: profile.tradeLicenseNo ?? "",
            phone: profile.phone ?? "",
            email: profile.email ?? "",
            address: profile.address ?? "",
        });
        setIsEditing(false);
    };

    const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
        e.preventDefault();
        setValidationError(null);
        setSuccessMessage(null);

        const trimmedBusinessName = formState.businessName.trim();
        const trimmedEmail = formState.email.trim();

        if (!trimmedBusinessName) {
            setValidationError("Business name is required.");
            return;
        }

        if (!trimmedEmail) {
            setValidationError("Email is required.");
            return;
        }

        const payload: UpdateVendorProfilePayload = {
            businessName: trimmedBusinessName,
            tradeLicenseNo: formState.tradeLicenseNo.trim() || null,
            phone: formState.phone.trim() || null,
            email: trimmedEmail,
            address: formState.address.trim() || null,
        };

        // await updateMutation.mutateAsync(payload).catch(() => {});
        updateMutation.mutate(payload, {
            onSuccess: () => {
                setIsEditing(false);
                setSuccessMessage("Vendor profile updated.");
            },
        });
    };

    const errorMessage =
        validationError ??
        (updateMutation.isError
            ? updateMutation.error instanceof Error
                ? updateMutation.error.message
                : "Failed to update vendor profile."
            : null);

    return (
        <Card
            className={[
                "overflow-hidden border-2 border-border pt-0 shadow-sm",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        >
            <div className="h-1.5 w-full bg-primary/20" />

            <CardHeader className="gap-4 pt-6 sm:flex-row sm:items-start">
                <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                        <Building2 className="h-6 w-6" aria-hidden="true" />
                    </div>

                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <CardTitle className="text-xl font-extrabold tracking-tight sm:text-2xl">
                                {profile.businessName}
                            </CardTitle>
                            <Badge
                                // variant={statusInfo.variant}
                                className={[
                                    "gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-[0.12em]",
                                    statusInfo.badgeClass,
                                ].join(" ")}
                            >
                                <StatusIcon
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                {statusInfo.label}
                            </Badge>
                        </div>

                        <CardDescription className="text-sm">
                            {profile.user?.fullName
                                ? `${profile.user.fullName} · `
                                : ""}
                            ID:{" "}
                            <span className="font-mono text-xs">
                                {profile.id}
                            </span>
                        </CardDescription>
                    </div>
                </div>

                {!isEditing && (
                    <CardAction>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleOpenEdit}
                            className="rounded-xl border-2 font-bold hover:border-primary hover:bg-primary hover:text-primary-foreground"
                        >
                            <Pencil className="h-4 w-4" aria-hidden="true" />
                            Edit Profile
                        </Button>
                    </CardAction>
                )}
            </CardHeader>

            <Separator />

            <CardContent className="space-y-6 pt-6">
                {profile.status === "REJECTED" && profile.rejectionReason && (
                    <div className="flex items-start gap-3 rounded-xl border-2 border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300">
                        <AlertCircle
                            className="mt-0.5 h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <div>
                            <p className="font-bold">Rejection Reason</p>
                            <p className="mt-0.5">{profile.rejectionReason}</p>
                        </div>
                    </div>
                )}

                {errorMessage && (
                    <div className="flex items-center gap-2.5 rounded-xl border-2 border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300">
                        <AlertCircle
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span>{errorMessage}</span>
                    </div>
                )}

                {successMessage && !isEditing && (
                    <div className="flex items-center gap-2.5 rounded-xl border-2 border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                        <Check
                            className="h-4 w-4 shrink-0"
                            aria-hidden="true"
                        />
                        <span>{successMessage}</span>
                    </div>
                )}

                {!isEditing ? (
                    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <InfoTile
                            icon={Building2}
                            label="Business Name"
                            value={profile.businessName}
                        />
                        <InfoTile
                            icon={FileCheck2}
                            label="Trade License No."
                            value={profile.tradeLicenseNo || "Not provided"}
                            muted={!profile.tradeLicenseNo}
                        />
                        <InfoTile
                            icon={Phone}
                            label="Phone"
                            value={profile.phone || "Not provided"}
                            muted={!profile.phone}
                            href={
                                profile.phone
                                    ? `tel:${profile.phone}`
                                    : undefined
                            }
                        />
                        <InfoTile
                            icon={Mail}
                            label="Email"
                            value={profile.email}
                            href={`mailto:${profile.email}`}
                        />
                        <InfoTile
                            icon={MapPin}
                            label="Address"
                            value={profile.address || "Not provided"}
                            muted={!profile.address}
                            className="sm:col-span-2"
                        />
                    </dl>
                ) : (
                    <form
                        id="vendor-profile-form"
                        onSubmit={handleSubmit}
                        className="space-y-5"
                    >
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label
                                    htmlFor="businessName"
                                    className="text-xs font-extrabold uppercase tracking-[0.12em]"
                                >
                                    Business Name *
                                </Label>
                                <Input
                                    id="businessName"
                                    name="businessName"
                                    type="text"
                                    required
                                    value={formState.businessName}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            businessName: e.target.value,
                                        }))
                                    }
                                    placeholder="e.g. Dhaka Tech Hub"
                                    className="h-10 rounded-xl border-2"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="tradeLicenseNo"
                                    className="text-xs font-extrabold uppercase tracking-[0.12em]"
                                >
                                    Trade License No.
                                </Label>
                                <Input
                                    id="tradeLicenseNo"
                                    name="tradeLicenseNo"
                                    type="text"
                                    value={formState.tradeLicenseNo}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            tradeLicenseNo: e.target.value,
                                        }))
                                    }
                                    placeholder="Trade license number"
                                    className="h-10 rounded-xl border-2"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label
                                    htmlFor="phone"
                                    className="text-xs font-extrabold uppercase tracking-[0.12em]"
                                >
                                    Phone
                                </Label>
                                <Input
                                    id="phone"
                                    name="phone"
                                    type="tel"
                                    value={formState.phone}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            phone: e.target.value,
                                        }))
                                    }
                                    placeholder="+8801700000010"
                                    className="h-10 rounded-xl border-2"
                                />
                            </div>

                            <div className="space-y-1.5 sm:col-span-2">
                                <Label
                                    htmlFor="email"
                                    className="text-xs font-extrabold uppercase tracking-[0.12em]"
                                >
                                    Email *
                                </Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    value={formState.email}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            email: e.target.value,
                                        }))
                                    }
                                    placeholder="vendor@example.com"
                                    className="h-10 rounded-xl border-2"
                                />
                            </div>

                            <div className="space-y-1.5 sm:col-span-2">
                                <Label
                                    htmlFor="address"
                                    className="text-xs font-extrabold uppercase tracking-[0.12em]"
                                >
                                    Address
                                </Label>
                                <Textarea
                                    id="address"
                                    name="address"
                                    rows={3}
                                    value={formState.address}
                                    onChange={(e) =>
                                        setFormState((prev) => ({
                                            ...prev,
                                            address: e.target.value,
                                        }))
                                    }
                                    placeholder="Enter full address"
                                    className="rounded-xl border-2"
                                />
                            </div>
                        </div>
                    </form>
                )}
            </CardContent>

            <Separator />

            <CardFooter className="flex flex-wrap items-center justify-between gap-4 pt-5 text-xs text-muted-foreground">
                {!isEditing ? (
                    <>
                        <div className="flex items-center gap-2 font-bold uppercase tracking-[0.12em]">
                            <Package
                                className="h-4 w-4 text-primary"
                                aria-hidden="true"
                            />
                            <span>Total Products: {productCount}</span>
                        </div>
                        {profile.reviewedAt && (
                            <span>
                                Reviewed:{" "}
                                {new Date(
                                    profile.reviewedAt,
                                ).toLocaleDateString("en-US")}
                            </span>
                        )}
                    </>
                ) : (
                    <div className="ml-auto flex flex-wrap items-center gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                            disabled={updateMutation.isPending}
                            className="rounded-xl border-2 font-bold"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            form="vendor-profile-form"
                            disabled={updateMutation.isPending}
                            className="rounded-xl font-bold shadow-sm"
                        >
                            <Check className="h-4 w-4" aria-hidden="true" />
                            {updateMutation.isPending ? "Saving..." : "Save"}
                        </Button>
                    </div>
                )}
            </CardFooter>
        </Card>
    );
}

interface InfoTileProps {
    icon: typeof Building2;
    label: string;
    value: string;
    muted?: boolean;
    href?: string;
    className?: string;
}

function InfoTile({
    icon: Icon,
    label,
    value,
    muted,
    href,
    className,
}: InfoTileProps) {
    return (
        <Card
            className={[
                "gap-2 rounded-xl border-2 border-border bg-background py-4 shadow-none",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        >
            <CardHeader className="px-4 py-0">
                <CardDescription className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.12em]">
                    <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                    <span>{label}</span>
                </CardDescription>
            </CardHeader>
            <CardContent className="px-4 py-0">
                {href ? (
                    <a
                        href={href}
                        className="block text-sm font-semibold text-foreground transition-colors hover:text-primary"
                    >
                        {value}
                    </a>
                ) : (
                    <p
                        className={[
                            "text-sm font-semibold",
                            muted
                                ? "italic text-muted-foreground"
                                : "text-foreground",
                        ].join(" ")}
                    >
                        {value}
                    </p>
                )}
            </CardContent>
        </Card>
    );
}
