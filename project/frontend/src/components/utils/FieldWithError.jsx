import { Children, cloneElement } from "react";
import { Field, FieldDescription } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

const ERROR_CLASS = "border-(--input-border-error) focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-(--ring-error)/50 text-(--input-border-error) placeholder:text-(--input-border-error)";

export default function FieldWithError({ fieldName, errorsObject, children, className, ...fieldProps }) {
  const error = errorsObject?.[fieldName];
  const childArray = Children.toArray(children);

  const mainChild = childArray[0];
  const restChildren = childArray.slice(1);

  const injectedMain = mainChild
    ? cloneElement(mainChild, {
        className: cn(mainChild.props.className, error && ERROR_CLASS, error && mainChild.type === Button && "bg-(--input-border-error)/20 hover:bg-(--input-border-error)/30"),

      })
    : null;

  return (
    <Field className={cn(className, "gap-0.5")} {...fieldProps}>
      {injectedMain}
      {restChildren}
      {error && <FieldDescription className="text-xs px-3 text-(--input-border-error)/90">{error}</FieldDescription>}
    </Field>
  );
}