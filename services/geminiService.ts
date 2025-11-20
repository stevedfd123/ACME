import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ExtractedData } from "../types";

// We define the output schema to ensure Gemini returns strictly typed JSON
const outputSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    arxivId: {
      type: Type.STRING,
      description: "The arXiv identifier including version if available (e.g., 1011.1669v3). Capture from URL or text."
    },
    title: {
      type: Type.STRING,
      description: "The title of the citation. Sentence case, no MathML (use UTF-8 approximation)."
    },
    authors: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          firstName: { type: Type.STRING },
          surname: { type: Type.STRING },
          initials: { type: Type.STRING, description: "Initials with periods, no spaces between periods (e.g., J.K.)." },
          affiliationIndices: { type: Type.ARRAY, items: { type: Type.NUMBER }, description: "Array of indices pointing to the affiliations list (0-based). IMPORTANT: Analyze superscripts (1,2,a,b) next to author names to link to correct affiliation." },
          email: { type: Type.STRING, nullable: true },
          orcid: { type: Type.STRING, nullable: true },
          isCorresponding: { type: Type.BOOLEAN, nullable: true, description: "True if marked as corresponding author (e.g. asterisk, 'Correspondence to')." }
        },
        required: ["firstName", "surname", "initials", "affiliationIndices"]
      }
    },
    affiliations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          text: { type: Type.STRING, description: "Full raw text of the affiliation." },
          city: { type: Type.STRING, nullable: true },
          country: { type: Type.STRING, nullable: true },
          countryCode: { type: Type.STRING, nullable: true, description: "3-letter ISO code uppercase (e.g. USA, CHN, GBR)." }
        },
        required: ["id", "text"]
      }
    },
    abstract: {
      type: Type.STRING,
      description: "The full abstract text. Keep reference numbers inside abstract."
    },
    references: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of full reference strings found in the bibliography."
    }
  },
  required: ["arxivId", "title", "authors", "affiliations", "abstract", "references"]
};

export const parseContentWithGemini = async (input: { type: 'text' | 'pdf', content: string, manualId?: string }): Promise<ExtractedData> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const systemInstruction = `
    You are an expert Content Analysis engine following the "CAR 2.0 Creation Manual".
    
    Your task is to extract structured data from the provided raw text or PDF of a paper/preprint.
    
    CRITICAL INSTRUCTION FOR AFFILIATIONS:
    You must accurately link Authors to Affiliations based on superscripts (1, 2, a, b) or symbols (*, †).
    - If Author A has superscript '1' and Author B has '1,2', and Affiliation list has '1. Dept X', '2. Dept Y':
      - Author A links to Affiliation index 0.
      - Author B links to Affiliation index 0 AND 1.
    - Use 0-based indexing for the affiliationIndices array.
    
    ADHERE TO THESE SPECIFIC CAR 2.0 RULES:
    
    1. **arXiv ID**: 
       - If the user provided a MANUAL ID (check the user message), use that strictly as an override. 
       - Otherwise, capture main identifier from the content. 
       - If version is present (e.g., v1, v2), include it.
    
    2. **Title**:
       - Capture original title.
       - Convert MathML/LaTeX in title to UTF-8 text approximations (e.g. $\\eta_c$ -> ηc).
    
    3. **Authors**:
       - Split names into Given Name and Surname.
       - **Initials**: Uppercase with period. Hyphenated names retain hyphen. No spaces between periods (e.g., "P.J.").
       - **Affiliation Linking**: Strictly match superscripts.
       - **Corresponding**: Identify who is the corresponding author (look for asterisk or footnote).
    
    4. **Affiliations**:
       - Extract distinct affiliations.
       - Extract City, Country, and determine ISO 3-letter Country Code.
       - Keep the raw source text of the affiliation.
    
    5. **Abstract**:
       - Capture the author summary.
       - Do not include the word "Abstract" in the captured text.
    
    6. **References**:
       - Extract the full text of each reference.
       - Do not split into sub-fields, just return the raw reference string per item.
       - Remove leading numbers (e.g., "[1]") from the string.
    
    Return ONLY valid JSON matching the requested schema.
  `;

  // Prepare parts based on input type
  const parts = [];
  
  if (input.manualId) {
    parts.push({ text: `CRITICAL OVERRIDE: The user has explicitly provided the PDF Identifier/ArXiv ID: "${input.manualId}". You MUST use this exact string as the 'arxivId' in the JSON output, ignoring any ID found in the document text.` });
  }

  if (input.type === 'pdf') {
    parts.push({
      inlineData: {
        mimeType: 'application/pdf',
        data: input.content
      }
    });
  } else {
    parts.push({ text: input.content });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: parts }
      ],
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: outputSchema,
        thinkingConfig: { thinkingBudget: 1024 }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as ExtractedData;
    } else {
      throw new Error("Empty response from Gemini");
    }
  } catch (error) {
    console.error("Gemini Parsing Error:", error);
    throw error;
  }
};