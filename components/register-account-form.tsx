"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RegisterShell } from "@/components/register-shell";
import { TextField } from "@/components/register-fields";
import { loadRegisterDraft, saveRegisterDraft } from "@/lib/register-draft";

const AccountSchema = z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email(),
    password: z.string().min(6, "Password must be at least 6 characters"),
    contactNumber: z.string().min(7, "Contact number is required").max(20, "Contact number is too long"),
    role: z.enum(["MENTOR", "MENTEE"]),
});

export function RegisterAccountForm() {
    const router = useRouter();

    const form = useForm<z.infer<typeof AccountSchema>>({
        resolver: zodResolver(AccountSchema),
        defaultValues: { name: "", email: "", password: "", contactNumber: "", role: "MENTEE" },
    });

    // If the user comes back from step 2, restore what they typed
    useEffect(() => {
        const saved = loadRegisterDraft();
        if (saved) form.reset(saved);
    }, [form]);

    const onSubmit = (values: z.infer<typeof AccountSchema>) => {
        saveRegisterDraft(values);
        router.push(values.role === "MENTOR" ? "/register/mentor" : "/register/mentee");
    };

    return (
        <RegisterShell title="Create Account" subtitle="Join the ENTC Mentorship Community">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-4">
                        <TextField control={form.control} name="name" label="Full Name" placeholder="John Doe" />
                        <TextField control={form.control} name="email" label="Email Address" placeholder="john@example.com" type="email" />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <TextField control={form.control} name="password" label="Password" placeholder="******" type="password" />
                        <TextField control={form.control} name="contactNumber" label="Contact Number" placeholder="+94 77 123 4567" />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="role"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>I am a...</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a role" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            <SelectItem value="MENTEE">Mentee (Student)</SelectItem>
                                            <SelectItem value="MENTOR">Mentor (Alumni/Senior)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                    <Button type="submit" className="w-full h-11 text-base">Continue</Button>
                </form>
            </Form>
        </RegisterShell>
    );
}