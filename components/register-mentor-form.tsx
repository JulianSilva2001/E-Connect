"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { register } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { RegisterShell } from "@/components/register-shell";
import { TextField, TextareaField } from "@/components/register-fields";
import { clearRegisterDraft, loadRegisterDraft, type RegisterAccountDraft } from "@/lib/register-draft";

const MentorSchema = z.object({
    jobTitle: z.string().min(1, "Job title is required"),
    organization: z.string().min(1, "Organization is required"),
    graduationYear: z.coerce.number().optional(),
    linkedIn: z.string().min(1, "LinkedIn is required"),
    expertise: z.string().min(1, "Expertise is required"),
    expectations: z.string().optional(),
    preferredMentees: z.coerce.number().optional(),
});

export function MentorRegisterForm() {
    const router = useRouter();
    const [draft, setDraft] = useState<RegisterAccountDraft | null>(null);
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();

    const form = useForm<z.infer<typeof MentorSchema>>({
        resolver: zodResolver(MentorSchema),
        defaultValues: {
            jobTitle: "", organization: "", graduationYear: undefined,
            linkedIn: "", expertise: "", expectations: "", preferredMentees: 2,
        },
    });

    // Guard: step 1 must be completed first
    useEffect(() => {
        const saved = loadRegisterDraft();
        if (!saved) { router.replace("/register"); return; }
        if (saved.role !== "MENTOR") { router.replace("/register/mentee"); return; }
        setDraft(saved);
    }, [router]);

    if (!draft) return null;

    const onSubmit = (values: z.infer<typeof MentorSchema>) => {
        setError("");
        setSuccess("");

        startTransition(() => {
            register({ ...draft, ...values, role: "MENTOR" }).then((data) => {
                setError(data.error);
                setSuccess(data.success);
                if (data.success) {
                    clearRegisterDraft();
                    setTimeout(() => router.push("/login"), 2000);
                }
            });
        });
    };

    return (
        <RegisterShell title="Mentor Profile" subtitle="Tell us about your experience">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <TextField control={form.control} name="jobTitle" label="Job Title *" placeholder="Senior Software Engineer" disabled={isPending} />
                        <TextField control={form.control} name="organization" label="Organization *" placeholder="Google" disabled={isPending} />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <TextField control={form.control} name="graduationYear" label="Graduation Year (Batch)" placeholder="2015" type="number" disabled={isPending} />
                        <TextField control={form.control} name="linkedIn" label="LinkedIn Profile URL *" placeholder="https://linkedin.com/in/..." disabled={isPending} />
                    </div>
                    <TextField control={form.control} name="expertise" label="Primary Interests / Expertise *" placeholder="AI, Embedded Systems, Career Guidance" disabled={isPending} />
                    <TextareaField control={form.control} name="expectations" label="Expectations from Mentee" placeholder="What do you expect from your mentees?" disabled={isPending} />
                    <TextField control={form.control} name="preferredMentees" label="Preferred Mentee Capacity (Slots)" placeholder="2" type="number" min={1} max={10} disabled={isPending} />

                    {error && <div className="p-3 text-sm text-red-500 bg-red-100 rounded border border-red-200">{error}</div>}
                    {success && <div className="p-3 text-sm text-green-500 bg-green-100 rounded border border-green-200">{success}</div>}

                    <div className="flex gap-3 pt-2">
                        <Button type="button" variant="outline" className="h-11" disabled={isPending} onClick={() => router.push("/register")}>
                            Back
                        </Button>
                        <Button type="submit" className="flex-1 h-11 text-base" disabled={isPending}>
                            {isPending ? "Creating Account..." : "Create Account"}
                        </Button>
                    </div>
                </form>
            </Form>
        </RegisterShell>
    );
}