import { Children, cloneElement } from "react";
import { Field, FieldDescription } from "@/components/ui/field";
import { cn } from "@/lib/utils";

const ERROR_CLASS = "border-[--input-border-error] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-[--ring-error]/50";

export default function FieldWithError({ fieldName, errorsObject, children, ...fieldProps }) {
  const error = errorsObject?.[fieldName];
  const childArray = Children.toArray(children);

  const mainChild = childArray[0];
  const restChildren = childArray.slice(1);

  const injectedMain = mainChild
    ? cloneElement(mainChild, {
        className: cn(mainChild.props.className, error && ERROR_CLASS),
      })
    : null;

  return (
    <Field {...fieldProps}>
      {injectedMain}
      {restChildren}
      {error && <FieldDescription>{error}</FieldDescription>}
    </Field>
  );
}