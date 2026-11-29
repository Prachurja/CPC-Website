"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "../ui/input";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { FaRegSquarePlus } from "react-icons/fa6";

import { DEFAULT_COLORS } from "../../config/defaults.js"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

import { ChevronDownIcon } from "lucide-react";
import { FaPen } from "react-icons/fa";
import SubmitButton from "./SubmitButton";
import { FieldGroup, FieldLegend, FieldSet, FieldLabel } from "../ui/field";
import FieldWithError from "./FieldWithError";
import { ScrollArea } from "../ui/scroll-area";


export function TagSelect({ value, onChange, placeholder, extraFields, tags, onTagUpdate, onTagDelete, onTagCreate, multi = false, creatable = false }) {
  const [editingTags, setEditingTags] = useState([...tags])
  const [errorsObject, setErrorsObject] = useState({
    create: {},
    ...Object.fromEntries(tags.map((tag) => [tag._id, {}]))
  })

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [openPopoverId, setOpenPopoverId] = useState(null);
  const originalNewTag = {
    displayName: "",
    color: DEFAULT_COLORS.length > 0 ? DEFAULT_COLORS[0] : undefined,
    ...Object.fromEntries((extraFields ?? []).map(({name, startingValue}) => [name, startingValue]))
  }
  const [newTag, setNewTag] = useState(originalNewTag)

  // selection is derived entirely from `value` — no internal state
  const selectedIds = multi ? (value ?? []) : (value ? [value] : []);

  const selectedTags = tags.filter((tag) => selectedIds.includes(tag._id));

  const toggleSelected = (id) => {
    if (!multi) {
      onChange(value === id ? undefined : id);
    } else {
      const list = value ?? [];
      onChange(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
    }
  };

  return (
    <DropdownMenu
      open={isDropdownOpen}
      onOpenChange={setIsDropdownOpen}
    >
      <DropdownMenuTrigger asChild>
        <Button
          className="focus:border-ring focus:ring-[3px] focus:ring-ring/50 text-(--selected-color) font-normal flex justify-between bg-background hover:bg-background border-(--selected-color) px-3 py-2"
          style={{
            "--selected-color":
              selectedTags.length > 0
                ? "var(--input-foreground)"
                : "var(--muted-foreground)",
          }}
        >
          {selectedTags.length > 0 ? (
            <div className="flex flex-row gap-3 items-center">
              <div className="flex flex-row gap-1 items-center">
                {selectedTags.map((tag) => (
                  <div
                    key={tag._id}
                    className="rounded-full h-4 w-4 bg-(--circle-background)"
                    style={{ "--circle-background": tag.color }}
                  ></div>
                ))}
              </div>
              <span className="max-w-60 overflow-clip">{selectedTags.map((tag) => tag.displayName).join(", ")}</span>
            </div>
          ) : (
            placeholder
          )}
          <ChevronDownIcon />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        onInteractOutside={(e) => {
          if(openPopoverId !== null) {
            setOpenPopoverId(null)
            e.preventDefault()
          }
        }}
      >
        <ScrollArea className="max-h-50">
        <DropdownMenuGroup className="flex flex-col gap-0.5 items-end">
          {creatable && (
            <Popover
              key={"create"}
              open={openPopoverId === "create"}
              onOpenChange={(val) => {
                setOpenPopoverId(val ? "create" : null)
              }}
            >
              <PopoverTrigger asChild>
                <Button disabled={isDropdownOpen && openPopoverId !== null && openPopoverId !== "create"}>
                  <FaRegSquarePlus />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                side="right"
                align="start"
                sideOffset={10}
                className="w-48 flex flex-col justify-start p-1"
                onFocusOutside={e => e.preventDefault()}
              >
                <FieldSet>
                  <FieldLegend>Customisation</FieldLegend>
                  <FieldGroup>
                    <FieldWithError fieldName="name" errorsObject={errorsObject["create"]}>
                      <FieldLabel>Name</FieldLabel>
                      <Input
                        placeholder="Name"
                        value={newTag.displayName}
                        onChange={(e) =>
                          setNewTag({ ...newTag, displayName: e.target.value })
                        }
                      />
                    </FieldWithError>
                    <FieldWithError fieldName="color" errorsObject={errorsObject["create"]}>
                      <FieldLabel>Color</FieldLabel>
                      <RadioGroup
                        value={newTag.color}
                        onValueChange={(value) =>
                          setNewTag({ ...newTag, color: value })
                        }
                        className="flex flex-row gap-3"
                      >
                        {DEFAULT_COLORS.map((color) => (
                          <RadioGroupItem
                            key={color}
                            id={color}
                            value={color}
                            className="bg-(--circle-color) data-checked:bg-(--circle-color) border-none size-4"
                            indicatorClassName="size-4 bg-(--circle-color) outline outline-offset-1 outline-(--circle-color)"
                            style={{
                              "--circle-color": color,
                            }}
                          />
                        ))}
                      </RadioGroup>
                    </FieldWithError>
                    {extraFields && extraFields.map(({label, name, component}) => (
                      <FieldWithError key={name} fieldName={name} errorsObject={errorsObject["create"]}>
                        <FieldLabel>{label}</FieldLabel>
                        {component(newTag[name], (val) => setNewTag({...newTag, [name]: val}))}
                      </FieldWithError>
                    ))}
                  </FieldGroup>
                </FieldSet>
                <div className="flex gap-3">
                  <SubmitButton onClick={() => onTagCreate(newTag, () => {
                    setEditingTags([...editingTags, newTag])
                    setErrorsObject({...errorsObject, [openPopoverId]: {}})
                  })}>Create</SubmitButton>
                  <Button onClick={() => setNewTag(originalNewTag)} variant="destructive">Clear</Button>
                </div>
              </PopoverContent>
            </Popover>
          )}
          <>
          {tags.map((tag) => {
            const editingTag = editingTags.find((t) => t._id === tag._id) ?? tag;
            return (
              <Popover
                key={tag._id}
                open={openPopoverId === tag._id}
                onOpenChange={(val) => {
                  setOpenPopoverId(val ? tag._id : null)
                }}
              >
                <PopoverTrigger asChild>
                  <DropdownMenuItem
                    data-selected={openPopoverId === tag._id}
                    className="w-full flex justify-between"
                    onClick={(e) => {
                      toggleSelected(tag._id)
                      if (!multi) setIsDropdownOpen(false)
                      e.preventDefault()
                    }}
                    disabled={isDropdownOpen && openPopoverId !== null && openPopoverId !== tag._id}
                  >
                    <div className="flex gap-3 items-center">
                      <div
                        data-selected={openPopoverId === tag._id}
                        className="rounded-full w-4 h-4 bg-(--circle-background) border-2 border-(--circle-border)"
                        style={{
                          "--circle-background": selectedIds.includes(tag._id) ? tag.color : "var(--popover)",
                          "--circle-border": tag.color
                        }}
                      ></div>
                      {tag.displayName}
                    </div>
                    {creatable && (
                      <Button variant="outline" onClick={(e) => {
                        e.stopPropagation()
                        setOpenPopoverId(tag._id)
                      }}><FaPen className="size-3" /></Button>
                    )}
                  </DropdownMenuItem>
                </PopoverTrigger>
                {creatable && (
                  <PopoverContent
                    side="right"
                    align="start"
                    sideOffset={10}
                    className="w-48 flex flex-col justify-start p-1"
                    onFocusOutside={e => e.preventDefault()}
                  >
                    <FieldSet>
                      <FieldLegend>Customisation</FieldLegend>
                      <FieldGroup>
                        <FieldWithError fieldName="displayName" errorsObject={errorsObject[tag._id]}>
                          <FieldLabel>Name</FieldLabel>
                          <Input
                            value={editingTag.displayName}
                            onChange={(e) =>
                              setEditingTags(
                                editingTags.map((existingTag) =>
                                  existingTag._id === tag._id ? { ...existingTag, displayName: e.target.value } : existingTag
                                )
                              )
                            }
                          />
                        </FieldWithError>
                        <FieldWithError fieldName="color" errorsObject={errorsObject[tag._id]}>
                          <FieldLabel>Color</FieldLabel>
                          <RadioGroup
                            value={editingTag.color}
                            onValueChange={(value) =>
                              setEditingTags(
                                editingTags.map((existingTag) =>
                                  existingTag._id === tag._id
                                    ? { ...existingTag, color: value }
                                    : existingTag
                                )
                              )
                            }
                            className="flex flex-row gap-3"
                          >
                            {(DEFAULT_COLORS.includes(tags.find(tag => tag._id === openPopoverId)?.color) ? DEFAULT_COLORS: DEFAULT_COLORS.concat(tags.find(tag => tag._id === openPopoverId)?.color)).map((color) => (
                              <RadioGroupItem
                                key={color}
                                id={color}
                                value={color}
                                className="bg-(--circle-color) data-checked:bg-(--circle-color) border-none size-4"
                                indicatorClassName="size-4 bg-(--circle-color) outline outline-offset-1 outline-(--circle-color)"
                                style={{
                                  "--circle-color": color,
                                }}
                              />
                            ))}
                          </RadioGroup>
                        </FieldWithError>
                        {extraFields && extraFields.map(({label, name, component}) => (
                          <FieldWithError key={name} fieldName={name} errorsObject={errorsObject[tag._id]}>
                            <FieldLabel>{label}</FieldLabel>
                            {component(editingTag[name], (val) => setEditingTags(editingTags.map((t) => t._id === tag._id ? {...t, [name]: val} : t)))}
                          </FieldWithError>
                        ))}
                      </FieldGroup>
                    </FieldSet>
                    <div className="flex gap-3">
                      <SubmitButton onClick={() => onTagUpdate(editingTags.find((tag) => tag._id === openPopoverId))}>Update</SubmitButton>
                      <Button onClick={() => setEditingTags([...Array(tags.length).keys()].map((i) => tags[i]._id === openPopoverId ? tags[i] : editingTags[i]))} variant="destructive">Clear</Button>
                    </div>
                    <Button onClick={() => onTagDelete(openPopoverId, () => {
                      setOpenPopoverId(null)
                      setEditingTags(editingTags.filter(tag => tag._id !== openPopoverId))
                      setErrorsObject((prev) => {
                        const rest = { ...prev };
                        delete rest[openPopoverId];
                        return rest;
                      })
                      onChange(multi
                        ? (value ?? []).filter((x) => x !== openPopoverId)
                        : value === openPopoverId ? undefined : value)
                    })} variant="destructive">Delete</Button>
                  </PopoverContent>
                )}
              </Popover>
            )
          })}
          </>
        </DropdownMenuGroup>
        </ScrollArea>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}