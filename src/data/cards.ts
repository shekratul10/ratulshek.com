export type ChaseCard = {
  id: string; name: string; set: string; number: string; language: "English" | "Japanese";
  image: string | null; condition: string; grading: "Raw" | "Graded"; targetGbp: number | null;
  owned: boolean; query: string; example?: boolean;
};

// Illustrative placeholders only. Replace with your Notion catalogue before enabling searches.
export const cards: ChaseCard[] = [
  { id: "example-1", name: "Example chase card", set: "Example set", number: "001/100", language: "English", image: null, condition: "Near Mint", grading: "Raw", targetGbp: null, owned: false, query: "", example: true },
  { id: "example-2", name: "Example graded card", set: "Example set", number: "002/100", language: "Japanese", image: null, condition: "PSA 10", grading: "Graded", targetGbp: null, owned: false, query: "", example: true },
  { id: "example-3", name: "Example owned card", set: "Example set", number: "003/100", language: "English", image: null, condition: "Near Mint", grading: "Raw", targetGbp: null, owned: true, query: "", example: true },
];
