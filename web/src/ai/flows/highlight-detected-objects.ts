// This is an auto-generated file from Firebase Studio.
'use server';

/**
 * @fileOverview Highlights detected objects in a Pap smear image and provides annotations.
 *
 * - highlightDetectedObjects - A function that handles the object highlighting process.
 * - HighlightDetectedObjectsInput - The input type for the highlightDetectedObjects function.
 * - HighlightDetectedObjectsOutput - The return type for the highlightDetectedObjects function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HighlightDetectedObjectsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A Pap smear image as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
  detectionResults: z.string().describe('JSON string containing the detection results including bounding boxes and class names.'),
});
export type HighlightDetectedObjectsInput = z.infer<typeof HighlightDetectedObjectsInputSchema>;

const HighlightDetectedObjectsOutputSchema = z.object({
  annotatedImage: z
    .string()
    .describe(
      'An annotated image with detected objects highlighted as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
  objectCount: z.number().describe('The number of detected objects.'),
  classBreakdown: z
    .record(z.number())
    .describe('A breakdown of the number of objects per class.'),
  statisticalValues: z.string().describe('Statistical values pertaining to the detected objects.'),
});
export type HighlightDetectedObjectsOutput = z.infer<typeof HighlightDetectedObjectsOutputSchema>;

export async function highlightDetectedObjects(
  input: HighlightDetectedObjectsInput
): Promise<HighlightDetectedObjectsOutput> {
  return highlightDetectedObjectsFlow(input);
}

const highlightDetectedObjectsPrompt = ai.definePrompt({
  name: 'highlightDetectedObjectsPrompt',
  input: {schema: HighlightDetectedObjectsInputSchema},
  output: {schema: HighlightDetectedObjectsOutputSchema},
  prompt: `You are an expert medical image analyst specializing in Pap smear images.

  Your task is to take a Pap smear image and detection results, and return an image with the detected objects highlighted with bounding boxes and labels.
  You will also provide a count of the objects, a breakdown of the objects by class, and statistical values relating to the objects.

  The detection results are provided as a JSON string:
  \`\`\`
  {{{detectionResults}}}
  \`\`\`

  Here is the Pap smear image:
  {{media url=photoDataUri}}
  `,
});

const highlightDetectedObjectsFlow = ai.defineFlow(
  {
    name: 'highlightDetectedObjectsFlow',
    inputSchema: HighlightDetectedObjectsInputSchema,
    outputSchema: HighlightDetectedObjectsOutputSchema,
  },
  async input => {
    // Add image generation to highlight detected objects on image
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-image-preview',
      prompt: [
        {media: {url: input.photoDataUri}},
        {
          text: `Highlight the objects in the image based on the following detection results: ${input.detectionResults}. Add bounding boxes and labels to each detected object.`,
        },
      ],
      config: {
        responseModalities: ['TEXT', 'IMAGE'], // MUST provide both TEXT and IMAGE, IMAGE only won't work
      },
    });

    if (!media) {
      throw new Error('No annotated image was generated.');
    }

    try {
      const detectionResults = JSON.parse(input.detectionResults);
      const objectCount = detectionResults.length;
      const classBreakdown: Record<string, number> = {};

      detectionResults.forEach((result: any) => {
        const className = result.class;
        classBreakdown[className] = (classBreakdown[className] || 0) + 1;
      });

      // Mock statistical values for now
      const statisticalValues = 'Mean confidence: 0.85, Variance: 0.05';

      return {
        annotatedImage: media.url,
        objectCount: objectCount,
        classBreakdown: classBreakdown,
        statisticalValues: statisticalValues,
      };
    } catch (e) {
      console.error('Error parsing detection results', e);
      throw new Error('Failed to parse detection results.');
    }
  }
);
