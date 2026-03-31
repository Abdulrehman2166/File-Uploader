const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const upload = require("../middlewares/uploadMiddleware");
const { uploadFile, listFiles, downloadFile, deleteFile } = require("../controllers/fileController");

// File routes (all protected)
router.post("/upload", auth, upload.single("file"), uploadFile);
router.get("/", auth, listFiles);
router.get("/:id", auth, downloadFile);
router.delete("/:id", auth, deleteFile);

module.exports = router;
