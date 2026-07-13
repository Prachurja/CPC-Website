"use client";

import * as React from "react";
import { useState } from "react";
import { FaCircle, FaChevronRight } from "react-icons/fa";

import { Button } from "@/components/ui/button";
import { Input } from "../ui/input";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useEffect } from "react";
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


export function CreatableSelect({ placeholder, extraFields, tags, onTagUpdate, onTagDelete, onTagCreate }) {
  const [editingTags, setEditingTags] = useState([])
  useEffect(() => setEditingTags([...tags]), [tags])

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [openPopoverId, setOpenPopoverId] = useState(null);
  const [selectedId, setSelectedId] = useState(null)

  const originalNewTag = {displayName: "", color: DEFAULT_COLORS.length > 0 ? DEFAULT_COLORS[0] : undefined, ...Object.fromEntries(extraFields.map(({name, startingValue}) => [name, startingValue]))}
  const [newTag, setNewTag] = useState(originalNewTag)

  const selectedTag = selectedId !== null ? tags.find((tag) => tag._id === selectedId) : null;

  return (
    <DropdownMenu
      open={isDropdownOpen}
      onOpenChange={setIsDropdownOpen}
    >
      <DropdownMenuTrigger asChild>
        <Button className="focus:border-ring focus:ring-[3px] focus:ring-ring/50 text-(--selected-color) font-normal flex justify-between bg-background hover:bg-background border-(--selected-color) px-3 py-2" style={{"--selected-color": selectedTag ? "var(--input-foreground)" : "var(--muted-foreground)"}}>{selectedTag ? <div className="flex flex-row gap-3 items-center"><div className="rounded-full h-4 w-4 items-center bg-(--circle-background)" style={{"--circle-background": selectedTag.color}}></div>{selectedTag.displayName}</div> : placeholder}<ChevronDownIcon /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        sideOffset={-(9*4)}
        onInteractOutside={(e) => {
          if(openPopoverId !== null) {
            setOpenPopoverId(null)
            e.preventDefault()
          }
        }}
      >
        <DropdownMenuGroup className="flex flex-col gap-0.5 items-end">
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
              <p className="">Customisation</p>
              <p className="">Name</p>
              <Input
                value={newTag.displayName}
                onChange={(e) =>
                  setNewTag({ ...newTag, displayName: e.target.value })
                }
              />
              <p className="">Color</p>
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
              {extraFields && extraFields.map(({label, name, component}) => (
                <>
                  <p>{label}</p>
                  {component(newTag[name], (val) => setNewTag({...newTag, [name]: val}))}
                </>
              ))}
              <div className="flex gap-3">
                <SubmitButton onClick={() => onTagCreate(newTag)}>Create</SubmitButton>
                <Button onClick={() => setNewTag(originalNewTag)} variant="destructive">Clear</Button>
              </div>
            </PopoverContent>
          </Popover>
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
                      setSelectedId(tag._id)
                      setIsDropdownOpen(false)
                      e.preventDefault()
                    }}
                    disabled={isDropdownOpen && openPopoverId !== null && openPopoverId !== tag._id}
                  >
                    <div className="flex gap-3 items-center">
                      <div
                        data-selected={openPopoverId === tag._id}
                        className="rounded-full w-4 h-4 bg-(--circle-background) border-2 border-(--circle-border)"
                        style={{
                          "--circle-background": selectedId === tag._id ? tag.color : "var(--popover)",
                          "--circle-border": tag.color
                        }}
                      ></div>
                      {tag.displayName}
                    </div>
                    <Button variant="outline" onClick={(e) => {
                      e.stopPropagation()
                      setOpenPopoverId(tag._id)
                    }}><FaPen className="size-3" /></Button>
                  </DropdownMenuItem>
                </PopoverTrigger>
                <PopoverContent 
                  side="right"
                  align="start"
                  sideOffset={10}
                  className="w-48 flex flex-col justify-start p-1"
                  onFocusOutside={e => e.preventDefault()}
                >
                  <p className="">Customisation</p>
                  <p className="">Name</p>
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
                  <p className="">Color</p>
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
                  {extraFields && extraFields.map(({label, name, component}) => (
                    <>
                      <p>{label}</p>
                      {component(editingTag[name], (val) => setEditingTags(editingTags.map((t) => t._id === tag._id ? {...t, [name]: val} : t)))}
                    </>
                  ))}
                  <div className="flex gap-3">
                    <SubmitButton onClick={() => onTagUpdate(editingTags.find((tag) => tag._id === openPopoverId))}>Update</SubmitButton>
                    <SubmitButton variant="destructive">Clear</SubmitButton>
                  </div>
                  <Button onClick={() => onTagDelete(openPopoverId)} variant="destructive">Delete</Button>
                </PopoverContent>
              </Popover>
            )
          })}
          </>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}