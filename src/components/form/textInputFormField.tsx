import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import RequiredAsterisk from "./requiredAsterisk";
import { cn } from "@/lib/utils";
import { Input } from "../ui/input";
import { Control, FieldPath, FieldValues } from "react-hook-form";

interface TextInputFormFieldProps<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
> {
  name: TName;
  control: Control<TFieldValues>;
  required?: boolean;
  label?: string;
  type?: "text" | "email" | "password" | "number";
  descriptionClassName?: string;
  inputClassName?: string;
  description?: string;
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
}

export default function TextInputFormField<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>
>({
  name,
  control,
  required = false,
  label,
  type = "text",
  descriptionClassName = "max-w-[500px]",
  inputClassName = "max-w-[500px]",
  description,
  placeholder,
  disabled,
  maxLength,
}: TextInputFormFieldProps<TFieldValues, TName>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && (
            <FormLabel
              className={`text-md ${
                disabled ? "text-muted-foreground/50" : ""
              }`}
            >
              {label}
              {required && <RequiredAsterisk />}
            </FormLabel>
          )}
          {description && (
            <FormDescription className={cn("!mt-0", descriptionClassName)}>
              {description}
            </FormDescription>
          )}
          <FormControl>
            <Input
              {...field}
              type={type}
              placeholder={placeholder}
              className={inputClassName}
              disabled={disabled}
              maxLength={maxLength}
            />
          </FormControl>
          <FormMessage className="!mt-2" />
        </FormItem>
      )}
    />
  );
}
