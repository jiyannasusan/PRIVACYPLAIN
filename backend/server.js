
const express = require("express");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
require("dotenv").config();

const { PDFParse } = require("pdf-parse");
const { simplifyPolicy } = require("./services/geminiService");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json({ limit: "1mb" }));

// Serve frontend
app.use(express.static(
    path.join(__dirname, "../frontend")
));

// Upload folder
const uploadDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer configuration
const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + Math.round(Math.random() * 1e9) + ".pdf");
    }

});

const upload = multer({

    storage: storage,

    limits: {
        fileSize: 10 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        const isPdf =
            file.mimetype === "application/pdf" &&
            path.extname(file.originalname).toLowerCase() === ".pdf";

        if (isPdf) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF files are allowed."));
        }

    }

});

// Homepage
app.get("/", (req, res) => {

    res.sendFile(
        path.join(__dirname, "../frontend/index.html")
    );

});

// Text policy analysis
app.post("/analyze", async (req, res) => {

    try {

        const policy = req.body.policy;

        if (!policy || !policy.trim()) {

            return res.status(400).json({
                error: "Please enter a privacy policy."
            });

        }

        if (policy.length > 150000) {

            return res.status(400).json({
                error: "Policy is too large. Please use a smaller document."
            });

        }

        const explanation =
            await simplifyPolicy(policy);

        res.json({
            success: true,
            explanation: explanation
        });

    } catch (error) {

        console.error("Text Analysis Error:", error);

        res.status(500).json({
            error: error.message || "Unable to analyze policy."
        });

    }

});

// PDF upload and analysis
app.post(
    "/upload-pdf",
    upload.single("policyFile"),
    async (req, res) => {

        let parser;

        try {

            if (!req.file) {

                return res.status(400).json({
                    error: "Please select a PDF file."
                });

            }

            console.log("PDF uploaded:", req.file.originalname);

            // Read PDF
            const pdfBuffer = fs.readFileSync(req.file.path);

            // Extract PDF text
            parser = new PDFParse({
                data: pdfBuffer
            });

            const pdfResult = await parser.getText();

            const extractedText =
                pdfResult.text.trim();

            console.log(
                "Extracted characters:",
                extractedText.length
            );

            // Check extracted content
            if (!extractedText) {

                return res.status(400).json({
                    error: "No readable text found. This may be a scanned PDF."
                });

            }

            // Maximum document size
            if (extractedText.length > 150000) {

                return res.status(400).json({
                    error: "PDF is too large. Please upload a smaller document."
                });

            }

            // Analyze extracted text
            console.log("Sending PDF text to Gemini...");

            const explanation =
                await simplifyPolicy(extractedText);

            console.log("PDF analysis completed!");

            res.json({
                success: true,
                filename: req.file.originalname,
                explanation: explanation
            });

        } catch (error) {

            console.error("PDF Analysis Error:", error);

            if (!res.headersSent) {
                res.status(500).json({
                    error: error.message || "PDF analysis failed."
                });
            }

        } finally {

            // Close PDF parser
            if (parser) {
                try {
                    await parser.destroy();
                } catch (error) {
                    console.error("Parser cleanup error:", error);
                }
            }

            // Delete temporary PDF
            if (req.file && fs.existsSync(req.file.path)) {

                try {
                    fs.unlinkSync(req.file.path);
                } catch (error) {
                    console.error("File cleanup error:", error);
                }

            }

        }

    }
);

// Handle upload errors
app.use((err, req, res, next) => {

    console.error("Server Error:", err.message);

    if (res.headersSent) {
        return next(err);
    }

    res.status(400).json({
        error: err.message || "Something went wrong."
    });

});

// Start server
app.listen(PORT, () => {

    console.log("--------------------------------");
    console.log("PrivacyPlain Server Started!");
    console.log(`http://localhost:${PORT}`);
    console.log("--------------------------------");

});

