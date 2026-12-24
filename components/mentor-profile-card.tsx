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

type MentorProfile = {
    name: string;
    email: string | null;
    jobTitle: string | null;
    organization: string | null;
    bio: string | null;
    interests: string[];
    graduationYear: number | null;
    linkedIn: string | null;
    expectations: string | null;
};

function toUrl(value: string) {
    return value.startsWith("http") ? value : `https://${value}`;
}

export function MentorProfileCard({ mentor }: { mentor: MentorProfile }) {
    const [open, setOpen] = useState(false);
    const subtitle = [mentor.jobTitle, mentor.organization].filter(Boolean).join(" · ");

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="w-full text-left bg-white p-6 rounded-xl shadow-sm border hover:shadow-md hover:border-primary/50 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
                <span className="flex items-center gap-3 mb-3">
                    <span className="h-10 w-10 shrink-0 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {mentor.name?.charAt(0)}
                    </span>
                    <span className="block">
                        <span className="block font-semibold">{mentor.name}</span>
                        <span className="block text-sm text-muted-foreground">{mentor.jobTitle}</span>
                        <span className="block text-xs text-muted-foreground opacity-80">{mentor.organization}</span>
                    </span>
                </span>

                {mentor.bio ? (
                    <span className="block text-sm text-gray-600 line-clamp-2 mt-2">{mentor.bio}</span>
                ) : null}

                {mentor.interests.length > 0 ? (
                    <span className="block mt-4">
                        <span className="block text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wide">
                            Fields of Expertise
                        </span>
                        <span className="flex flex-wrap gap-2">
                            {mentor.interests.map((exp) => (
                                <Badge key={exp} variant="secondary" className="text-xs">
                                    {exp}
                                </Badge>
                            ))}
                        </span>
                    </span>
                ) : null}

                <span className="mt-4 block text-xs font-medium text-primary">View profile</span>
            </button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{mentor.name}</DialogTitle>
                        <DialogDescription>{subtitle || "Mentor"}</DialogDescription>
                    </DialogHeader>

                    <div className="space-y-4 text-sm">
                        {mentor.email ? (
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Email</div>
                                <a
                                    href={`mailto:${mentor.email}`}
                                    className="mt-1 inline-block break-all text-primary hover:underline"
                                >
                                    {mentor.email}
                                </a>
                            </div>
                        ) : null}

                        {mentor.graduationYear ? (
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Graduation Year</div>
                                <div className="mt-1 text-gray-800">{mentor.graduationYear}</div>
                            </div>
                        ) : null}

                        {mentor.interests.length > 0 ? (
                            <div>
                                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500">Fields of Expertise</div>
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {mentor.interests.map((item) => (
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