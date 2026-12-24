// Partner ranking still uses the compatibility chart. The quiz questions themselves now
// follow the Tina Aldea and Soulmate Story flows: star sign, Mercury sign, interest,
// ethnicity, relationship status, and first name.
export const SIGN_TAGS = {
  Aries: ["bold", "adventurous", "ambitious"],   Taurus: ["loyal", "calm", "romantic"],
  Gemini: ["curious", "adventurous", "warm"],    Cancer: ["warm", "loyal", "romantic"],
  Leo: ["bold", "warm", "romantic"],             Virgo: ["calm", "loyal", "ambitious"],
  Libra: ["romantic", "warm", "curious"],        Scorpio: ["loyal", "ambitious", "bold"],
  Sagittarius: ["adventurous", "bold", "curious"], Capricorn: ["ambitious", "calm", "loyal"],
  Aquarius: ["curious", "calm", "adventurous"],  Pisces: ["romantic", "calm", "warm"],
};
export const ZODIAC_SIGNS = [
  ["Aries", "♈"], ["Taurus", "♉"], ["Gemini", "♊"], ["Cancer", "♋"],
  ["Leo", "♌"], ["Virgo", "♍"], ["Libra", "♎"], ["Scorpio", "♏"],
  ["Sagittarius", "♐"], ["Capricorn", "♑"], ["Aquarius", "♒"], ["Pisces", "♓"],
];
export const RELATIONSHIPS = [
  ["single", "Single"],
  ["relationship", "In a relationship"],
  ["happymarriage", "In a happy marriage"],
  ["unhappymarriage", "In an unhappy marriage"],
  ["divorced", "Divorced"],
  ["widowed", "Widowed"],
];
export const QUESTIONS = [];
export function rankPartners(compatible, quiz = []) {
  const picked = quiz.flatMap((i, qi) => QUESTIONS[qi]?.options[i]?.tags ?? []);
  return compatible.slice(0, 3)
    .map((sign, order) => ({ sign, order, score: SIGN_TAGS[sign].filter(t => picked.includes(t)).length }))
    .sort((a, b) => b.score - a.score || a.order - b.order);
}
