async function analyzePolicy() {
    
async function uploadPDF() {

    const fileInput = document.getElementById("policyFile");
    const result = document.getElementById("result");
    const status = document.getElementById("status");

    const button = document.querySelector(
        ".upload-section button"
    );

    const file = fileInput.files[0];

    if (!file) {
        status.textContent = "Please select a PDF file.";
        return;
    }

    if (file.type !== "application/pdf") {
        status.textContent = "Please select a valid PDF.";
        return;
    }

    button.disabled = true;
    button.textContent = "Analyzing PDF...";

    status.textContent = "Extracting and analyzing PDF...";
    result.textContent = "";

    const formData = new FormData();
    formData.append("policyFile", file);

    try {

        const response = await fetch("/upload-pdf", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "PDF analysis failed.");
        }

        result.textContent = data.explanation;

        status.textContent = "PDF analyzed successfully!";

    } catch (error) {

        status.textContent = error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Upload and Analyze PDF";

    }
}


    const policyInput =
        document.getElementById("policyInput");

    const result =
        document.getElementById("result");

    const status =
        document.getElementById("status");

    const button =
        document.getElementById("analyzeBtn");

    const policy = policyInput.value.trim();

    // Check empty input

    if (!policy) {

        status.textContent =
            "Please paste a privacy policy first.";

        return;

    }

    // Show loading message

    button.disabled = true;

    button.textContent = "Analyzing...";

    status.textContent =
        "Please wait. Gemini is analyzing your policy.";

    result.textContent = "";

    try {

        // Send policy to backend

        const response = await fetch("/analyze", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                policy: policy
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.error || "Something went wrong."
            );
        }

        // Display simplified explanation

        result.textContent = data.explanation;

        status.textContent =
            "Analysis completed successfully!";

    }

    catch (error) {

        result.textContent = "";

        status.textContent =
            error.message;

    }

    finally {

        button.disabled = false;

        button.textContent =
            "Simplify Privacy Policy";

    }

}

async function uploadPDF() {

    console.log("PDF upload button clicked!");

    const fileInput = document.getElementById("policyFile");
    const result = document.getElementById("result");
    const status = document.getElementById("status");
    const button = document.getElementById("uploadBtn");

    const file = fileInput.files[0];

    if (!file) {
        status.textContent = "Please select a PDF file first.";
        return;
    }

    if (file.type !== "application/pdf" &&
        !file.name.toLowerCase().endsWith(".pdf")) {

        status.textContent = "Please select a valid PDF.";
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        status.textContent = "PDF must be smaller than 5 MB.";
        return;
    }

    const formData = new FormData();

    formData.append("policyFile", file);

    button.disabled = true;
    button.textContent = "Analyzing PDF...";

    status.textContent = "Uploading your PDF...";
    result.textContent = "";

    try {

        const response = await fetch("/upload-pdf", {
            method: "POST",
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "PDF analysis failed.");
        }

        result.textContent = data.explanation;

        status.textContent = "PDF analyzed successfully!";

    } catch (error) {

        console.error("PDF Upload Error:", error);

        status.textContent = error.message;

    } finally {

        button.disabled = false;
        button.textContent = "Upload and Analyze PDF";

    }
}
