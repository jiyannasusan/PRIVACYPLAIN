
require("dotenv").config();

async function simplifyPolicy(policyText) {

    const prompt = `
You are PrivacyPlain, an AI privacy policy assistant.

Analyze the following privacy policy and explain it
in simple English.

Organize your answer into these sections:

1. Personal Data Collected
2. Purpose of Data Collection
3. Third-Party Sharing
4. User Rights
5. Opt-Out Options
6. Important Points
7. Overall Summary

Instructions:
- Use simple English.
- Do not invent information.
- If something is missing, write "Not specified".
- Explain complicated legal terms.

Privacy Policy:
${policyText}
`;

    const response = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": process.env.GEMINI_API_KEY
            },

            body: JSON.stringify({
                contents: [
                    {
                        parts: [
                            {
                                text: prompt
                            }
                        ]
                    }
                ]
            })
        }
    );

    const data = await response.json();

    if (!response.ok) {

        console.error(
            "Gemini Error:",
            response.status,
            data
        );

        throw new Error(
            data.error?.message ||
            `Gemini API failed: ${response.status}`
        );
    }

    const explanation =
        data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("\n");

    if (!explanation) {
        throw new Error("Gemini returned an empty response.");
    }

    return explanation;
}

module.exports = { simplifyPolicy };
