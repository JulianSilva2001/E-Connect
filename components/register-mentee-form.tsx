"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { register } from "@/actions/auth";
import { getMenteeWordCountMessage, hasMinimumMenteeWordCount } from "@/lib/mentee-text-validation";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RegisterShell } from "@/components/register-shell";
import { TextField, TextareaField } from "@/components/register-fields";
import { clearRegisterDraft, loadRegisterDraft, type RegisterAccountDraft } from "@/lib/register-draft";

const MenteeSchema = z.object({
    batch: z.string().min(1, "Batch is required"),
    indexNumber: z.string().min(1, "Index number is required"),
    interests: z.string().optional(),
    bio: z.string().min(1, "About yourself is required"),
    motivation: z.string().min(1, "Motivation is required"),
    goal: z.string().min(1, "Goal is required"),
    menteeLinkedin: z.string().optional(),
    github: z.string().optional(),
    portfolio: z.string().optional(),
    cvLink: z.string().optional(),
}).superRefine((data, ctx) => {
    if (data.bio && !hasMinimumMenteeWordCount(data.bio)) {
        ctx.addIssue({ code: "custom", path: ["bio"], message: getMenteeWordCountMessage("About yourself") });
    }
    if (data.motivation && !hasMinimumMenteeWordCount(data.motivation)) {
        ctx.addIssue({ code: "custom", path: ["motivation"], message: getMenteeWordCountMessage("Why do you need a mentor?") });
    }
    if (data.goal && !hasMinimumMenteeWordCount(data.goal)) {
        ctx.addIssue({ code: "custom", path: ["goal"], message: getMenteeWordCountMessage("What is your goal?") });
    }
});

export function MenteeRegisterForm({ availableBatches }: { availableBatches: string[] }) {
    const router = useRouter();
    const [draft, setDraft] = useState<RegisterAccountDraft | null>(null);
    const [error, setError] = useState<string | undefined>("");
    const [success, setSuccess] = useState<string | undefined>("");
    const [isPending, startTransition] = useTransition();

    const form = useForm<z.infer<typeof MenteeSchema>>({
        resolver: zodResolver(MenteeSchema),
        defaultValues: {
            batch: "", indexNumber: "", interests: "", bio: "", motivation: "", goal: "",
            menteeLinkedin: "", github: "", portfolio: "", cvLink: "",
        },
    });

    // Guard: step 1 must be completed first
    useEffect(() => {
        const saved = loadRegisterDraft();
        if (!saved) { router.replace("/register"); return; }
        if (saved.role !== "MENTEE") { router.replace("/register/mentor"); return; }
        setDraft(saved);
    }, [router]);

    if (!draft) return null;

    const onSubmit = (values: z.infer<typeof MenteeSchema>) => {
        setError("");
        setSuccess("");

        startTransition(() => {
            register({ ...draft, ...values, role: "MENTEE" }).then((data) => {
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
        <RegisterShell title="Student Details" subtitle="Tell us about yourself">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="batch"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Batch *</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select your batch" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {availableBatches.map((batch) => (
                                                <SelectItem key={batch} value={batch}>{batch}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <TextField control={form.control} name="indexNumber" label="Index Number *" placeholder="210678E" disabled={isPending} />
                    </div>

                    <TextField control={form.control} name="interests" label="Areas of Interest" placeholder="Robotics, AI, etc." disabled={isPending} />
                    <TextareaField control={form.control} name="bio" label="About Yourself *" placeholder="Brief introduction... (more than 60 words)" disabled={isPending} />

                    <div className="grid md:grid-cols-2 gap-4">
                        <TextareaField control={form.control} name="motivation" label="Why do you need a mentor? *" placeholder="Explain your motivation... (more than 60 words)" disabled={isPending} />
                        <TextareaField control={form.control} name="goal" label="What is your goal? *" placeholder="Career or academic goals... (more than 60 words)" disabled={isPending} />
                    </div>

                    <h4 className="font-medium text-sm text-muted-foreground pt-2">Links & Portfolio</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                        <TextField control={form.control} name="menteeLinkedin" label="LinkedIn URL" placeholder="https://linkedin.com/in/..." disabled={isPending} />
                        <TextField control={form.control} name="github" label="GitHub URL" placeholder="https://github.com/..." disabled={isPending} />
                        <TextField control={form.control} name="portfolio" label="Portfolio URL (Optional)" placeholder="https://..." disabled={isPending} />
                        <TextField control={form.control} name="cvLink" label="CV Link (Google Drive)" placeholder="https://drive.google.com/..." disabled={isPending} />
                    </div>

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