"use server"
import { GoogleGenerativeAI } from "@google/generative-ai"; 
import { revalidatePath } from "next/cache"
import z from "zod"

// Define an interface for the expected question structure
interface SurveyQuestion {
    text: string;
    fieldType: "RadioGroup" | "Select" | "Input" | "Textarea" | "Switch";
    fieldOptions?: { text: string; value: string }[]; 
}

export async function generateForm(
    prevState: {
        message: string
    },
    formData: FormData
) {
    const schema = z.object({
        description: z.string().min(1, "Description cannot be empty.") 
    })
    const parse = schema.safeParse({
        description: formData.get("description")
    })

    if (!parse.success) {
        console.error("Validation error:", parse.error); // Use console.error for errors
        return {
            message: parse.error.issues.map(issue => issue.message).join(", ") || "Failed to parse data."
        }
    }

    const data = parse.data;

    const promptExplanation = `Based on the following description, generate a survey in JSON format. The survey should be an array of questions. Each question object must have two fields: "text" (string) and "fieldType" (string). The "fieldType" can be one of: "RadioGroup", "Select", "Input", "Textarea", or "Switch".

    For "RadioGroup" and "Select" types, also include a "fieldOptions" array. Each element in "fieldOptions" should have "text" (string) and "value" (string) fields. For example: [{"text": "Yes", "value": "yes"}, {"text": "No", "value": "no"}].

    For "Input", "Textarea", and "Switch" types, the "fieldOptions" array should be omitted or empty.

    Ensure the output is a valid JSON array of question objects.

    Description: "${data.description}"
    `; // Corrected prompt structure

    // Initialize the Generative AI client with your API key
    // Make sure to set your GOOGLE_API_KEY as an environment variable
    const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY!);

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" }); 

        const result = await model.generateContent(promptExplanation);
        const response = await result.response;
        const text = response.text();

        console.log("Raw AI Response:", text);

        // Attempt to parse the JSON response
        let surveyQuestions: SurveyQuestion[];
        try {

            const cleanedText = text.replace(/^```json\s*|```\s*$/g, '');

            surveyQuestions = JSON.parse(cleanedText) as SurveyQuestion[];

            if (!Array.isArray(surveyQuestions) || surveyQuestions.some(q => !q.text || !q.fieldType)) {
                throw new Error("Parsed JSON is not in the expected survey questions format.");
            }

        } catch (jsonError) {
            console.error("Failed to parse AI response as JSON:", jsonError);
            return {
                message: "Failed to generate survey: AI response was not valid JSON. " + jsonError
            };
        }

        revalidatePath("/"); 

        return {
            message: "Survey generated successfully!",
            survey: surveyQuestions 
        };

    } catch (error) {
        console.error("Error generating survey:", error);
        return {
            message: "Failed to generate survey: " + (error as Error).message
        };
    }
}