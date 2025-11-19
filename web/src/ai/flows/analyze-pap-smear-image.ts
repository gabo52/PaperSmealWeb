"use server";
/**
 * @fileOverview Analyzes Pap smear images to detect and classify potentially abnormal cells.
 *
 * - analyzePapSmearImage - A function that handles the image analysis process.
 * - AnalyzePapSmearImageInput - The input type for the analyzePapSmearImage function.
 * - AnalyzePapSmearImageOutput - The return type for the analyzePapSmearImage function.
 */

import { z } from "zod";

const AnalyzePapSmearImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A Pap smear image, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzePapSmearImageInput = z.infer<
  typeof AnalyzePapSmearImageInputSchema
>;

const DetectedObjectSchema = z.object({
  class: z
    .string()
    .describe(
      "The class of the detected object (e.g., abnormal cell, normal cell)."
    ),
  count: z.number().describe("The number of objects detected in this class."),
  statisticalValues: z
    .string()
    .describe("Statistical values associated with the detected objects."),
  location: z.string().describe("Location of the object in the image."),
});

const AnalyzePapSmearImageOutputSchema = z.object({
  analysisResults: z
    .array(DetectedObjectSchema)
    .describe(
      "The analysis results, including detected objects, their classes, and statistics."
    ),
  annotatedImage: z
    .string()
    .describe(
      "The annotated image with detected objects highlighted, as a data URI."
    ),
});
export type AnalyzePapSmearImageOutput = z.infer<
  typeof AnalyzePapSmearImageOutputSchema
>;

export async function analyzePapSmearImage(
  input: AnalyzePapSmearImageInput
): Promise<AnalyzePapSmearImageOutput> {
  try {
    const response = await fetch("http://localhost:5000/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        photoDataUri: input.photoDataUri,
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend error: ${response.statusText}`);
    }

    const result: AnalyzePapSmearImageOutput = await response.json();
    return result;
  } catch (error) {
    console.error("Error analyzing Pap smear image:", error);
    throw new Error(
      `Failed to analyze Pap smear image: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}
