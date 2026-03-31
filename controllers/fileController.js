const File = require("../models/fileModel");
const path = require("path");
const fs = require("fs");

// Upload a file
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No file uploaded." });
    }

    const { filename, originalname, path: filePath, size, mimetype } = req.file;

    const file = new File({
      filename: filename,
      originalName: originalname,
      path: filePath,
      size: size,
      mimeType: mimetype,
      owner: req.user._id,
    });

    await file.save();

    res.status(201).json({ message: "File uploaded successfully.", file });
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
};

// List all files for the logged-in user
const listFiles = async (req, res) => {
  try {
    const files = await File.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.json(files);
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
};

// Download a file
const downloadFile = async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ error: "File not found." });

    const absolutePath = path.join(__dirname, "..", file.path);
    if (!fs.existsSync(absolutePath)) {
      return res.status(404).json({ error: "File physical path not found." });
    }

    res.download(absolutePath, file.originalName);
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
};

// Delete a file
const deleteFile = async (req, res) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ error: "File not found." });

    const absolutePath = path.join(__dirname, "..", file.path);
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    await File.deleteOne({ _id: file._id });

    res.json({ message: "File deleted successfully." });
  } catch (error) {
    res.status(500).json({ error: "Server error." });
  }
};

module.exports = { uploadFile, listFiles, downloadFile, deleteFile };
