export interface Author {
  firstName: string;
  surname: string;
  initials: string;
  affiliationIndices: number[]; // Maps to the index in the affiliations array
  email?: string;
  orcid?: string;
  isCorresponding?: boolean;
}

export interface Affiliation {
  id: number;
  text: string; // Full affiliation text
  city?: string;
  country?: string;
  countryCode?: string; // ISO 3-letter code
}

export interface ExtractedData {
  arxivId: string; // versioned ID e.g., 1011.1669v3
  title: string;
  authors: Author[];
  affiliations: Affiliation[];
  abstract: string;
  references: string[];
}

export enum ParsingStatus {
  IDLE,
  PROCESSING,
  SUCCESS,
  ERROR
}