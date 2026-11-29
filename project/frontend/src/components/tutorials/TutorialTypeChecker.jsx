import * as React from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"

export function TutorialTypeChecker({ tutorialTypes, checkedTutorialTypes, setCheckedTutorialTypes }) {
  return (
    <FieldGroup className="flex flex-col gap-3">
      {tutorialTypes.map((tutorialType) => {
        const checkboxId = `tutorial-type-${tutorialType._id}`
        return (
          <Field key={tutorialType._id} orientation="horizontal">
            <Checkbox
              className="rounded-none"
              id={checkboxId}
              checked={checkedTutorialTypes.includes(tutorialType._id)}
              onCheckedChange={(checked) => {
                if (checked) {
                  setCheckedTutorialTypes([...checkedTutorialTypes, tutorialType._id])
                } else {
                  setCheckedTutorialTypes(checkedTutorialTypes.filter((id) => id !== tutorialType._id))
                }
              }}
            />
            <FieldLabel className="font-semibold" htmlFor={checkboxId}>{tutorialType.displayName}</FieldLabel>
          </Field>
        )
      })}
    </FieldGroup>
  )
}

export default TutorialTypeChecker
