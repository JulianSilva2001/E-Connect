"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

type MentorSummary = {
    name: string;
    email: string | null;
    contactNumber: string | null;
    jobTitle: string | null;
    organization: string | null;
    graduationYear: number | null;
    linkedIn: string | null;
    bio: string | null;
    expectations: string | null;
    expertise: string[];
};

type Props = {
    rank: number;
    status: string;
    rejectionNote: string | null;
    mentor: MentorSummary;
};

function toUrl(value: string) {
    return value.startsWith("http") ? value : `https://${value}`;
}

export function TopChoiceCard({ rank, status, rejectionNote, mentor }: Props) {
    const [open, setOpen] = useState(false);
    const subtitle = [mentor.jobTitle, mentor.organization].filter(Boolean).join(" · ");

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="group w-full text-left bg-white p-4 rounded-xl border hover:border-primary/50 hover:shadow-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
                <span className="flex justify-between items-start mb-2">
                    <Badge variant="secondary" className="font-bold">Rank {rank}</Badge>
                    {rank === 1 && (
                        <span className="text-xs font-medium text-yellow-600 flex items-center gap-1">⭐ Top Pick</span>
                    )}
                </span>
                <span className="block font-semibold text-gray-900 text-lg group-hover:text-primary transition-colors">
                    {mentor.name}
                </span>
                <span className="block text-sm text-gray-500 mt-1 line-clamp-2">{mentor.bio}</span>
                {status === "REJECTED" && rejectionNote ? (
                    <span className="mt-3 block rounded-lg border border-red-200 bg-red-50 p-3">
                        <span className="block text-xs font-semibold uppercase tracking-wide text-red-700">
                            Rejection Note
                        </span>
                        <span className="mt-1 block text-sm text-red-700">{rejectionNote}</span>
                    </span>
                ) : null}
                <span className="mt-3 block text-xs font-medium text-primary">View profile</span>
            </button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{mentor.name}</DialogTitle>
                        <DialogDescription>{subtitle || "Mentor"}</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 text-sm">
                        {(mentor.email || mentor.contactNumber) ? (
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Contact</div>
                                <div className="mt-1 space-y-1">
                                    {mentor.email ? (
                                        <div>
                                            <a href={`mailto:${mentor.email}`} className="text-primary hover:underline break-all">
                                                {mentor.email}
                                            </a>
                                        </div>
                                    ) : null}
                                    {mentor.contactNumber ? (
                                        <div>
                                            <a href={`tel:${mentor.contactNumber.replace(/\s+/g, "")}`} className="text-primary hover:underline">
                                                {mentor.contactNumber}
                                            </a>
                                        </div>
                                    ) : null}
                                </div>
                            </div>
                        ) : null}

                        {mentor.graduationYear ? (
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Graduation Year</div>
                                <div className="mt-1 text-gray-800">{mentor.graduationYear}</div>
                            </div>
                        ) : null}

                        {mentor.expertise.length > 0 ? (
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Fields of Expertise</div>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {mentor.expertise.map((item) => (
                                        <Badge key={item} variant="secondary" className="text-xs">{item}</Badge>
                                    ))}
                                </div>
                            </div>
                        ) : null}

                        {mentor.bio ? (
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">About</div>
                                <p className="mt-1 whitespace-pre-line text-gray-700">{mentor.bio}</p>
                            </div>
                        ) : null}

                        {mentor.expectations ? (
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Expectations from Mentees</div>
                                <p className="mt-1 whitespace-pre-line text-gray-700">{mentor.expectations}</p>
                            </div>
                        ) : null}

                        {mentor.linkedIn ? (
                            <a
                                href={toUrl(mentor.linkedIn)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-block font-medium text-primary hover:underline"
                            >
                                View LinkedIn profile
                            </a>
                        ) : null}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}