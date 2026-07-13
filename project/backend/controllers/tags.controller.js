import Tag from "../models/tag.model.js";

// GET /tags?type=
export const getTags = async (req, res, next) => {
  try {
    const { type } = req.query;
    const filter = type ? { "__t" : type } : {};

    const tags = await Tag.find(filter);

    res.status(200).json({
      success: true,
      tags,
    });
  } catch (err) {
    next(err);
  }
};

// GET /tags/:id
export const getTag = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tag = await Tag.findById(id);

    if (!tag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    res.status(200).json({
      success: true,
      tag,
    });
  } catch (err) {
    next(err);
  }
};

// POST /tags?type=
export const createTag = async (req, res, next) => {
  try {
    const { type } = req.query;

    if (!type) {
      return res.status(400).json({
        success: false,
        message: "Tag type not provided.",
      });
    }

    if (!Object.keys(Tag.discriminators || {}).includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid type.",
      });
    }

    const tag = await Tag.create({
      ...req.body.tag,
      __t: type,
    });

    res.status(201).json({
      success: true,
      tag,
    });
  } catch (err) {
    next(err);
  }
};

// PATCH /tags/:id
export const updateTag = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { tag } = req.body;

    const existingTag = await Tag.findById(id);

    if (!existingTag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    const messages = [];

    if (
      tag.displayName !== undefined &&
      tag.displayName !== existingTag.displayName &&
      !existingTag.editPermissions.renamable
    ) {
      messages.push("You cannot change the name of this tag.");
    }

    if (
      tag.color !== undefined &&
      tag.color !== existingTag.color &&
      !existingTag.editPermissions.colorChangeable
    ) {
      messages.push("You cannot change the color of this tag.");
    }

    if (messages.length > 0) {
      return res.status(403).json({
        success: false,
        message: messages,
      });
    }

    const disallowedFields = [
      "editPermissions",
      "_id",
      "__t",
      "createdAt",
      "updatedAt",
    ];

    const updatedFields = Object.fromEntries(
      Object.entries(tag).filter(
        ([key]) => !disallowedFields.includes(key)
      )
    );

    const updatedTag = await Tag.findByIdAndUpdate(id, updatedFields, {
      returnDocument: "after",
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: "Tag updated successfully.",
      tag: updatedTag,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /tags/:id
export const deleteTag = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existingTag = await Tag.findById(id);

    if (!existingTag) {
      return res.status(404).json({
        success: false,
        message: "Tag not found",
      });
    }

    if (!existingTag.editPermissions.deletable) {
      return res.status(403).json({
        success: false,
        message: "You cannot delete this tag.",
      });
    }

    await Tag.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Tag deleted",
    });
  } catch (err) {
    next(err);
  }
};