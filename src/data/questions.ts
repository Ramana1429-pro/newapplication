export type Question = {
  id: number;
  question: string;
  options: string[];
};

export const questions = [
  {
    id: 1,
    question: "What is the capital of India?",
    options: ["Mumbai", "Delhi", "Chennai", "Kolkata"],
  },
  {
    id: 2,
    question: "Which planet is closest to the Sun?",
    options: ["Venus", "Earth", "Mercury", "Mars"],
  },
  {
    id: 3,
    question: "Which language runs in a web browser?",
    options: ["Java", "C", "Python", "JavaScript"],
  },
];