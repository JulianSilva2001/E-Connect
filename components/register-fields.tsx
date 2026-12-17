"use client";

import type { Control, FieldValues, Path } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Props<T extends FieldValues> = {
    control: Control<T>;
    name: Path<T>;
    label: string;
    placeholder?: string;
    type?: string;
    disabled?: boolean;
    min?: number;
    max?: number;
};

export function TextField<T extends FieldValues>({
    control, name, label, placeholder, type = "text", disabled, min, max,
}: Props<T>) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <Input
                            disabled={disabled}
                            placeholder={placeholder}
                            type={type}
                            min={min}
                            max={max}
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) =>
                                type === "number"
                                    ? field.onChange(e.target.value === "" ? undefined : Number(e.target.value))
                                    : field.onChange(e.target.value)
                            }
                        />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}

export function TextareaField<T extends FieldValues>({
    control, name, label, placeholder, disabled,
}: Omit<Props<T>, "type" | "min" | "max">) {
    return (
        <FormField
            control={control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <Textarea disabled={disabled} placeholder={placeholder} {...field} value={field.value ?? ""} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}