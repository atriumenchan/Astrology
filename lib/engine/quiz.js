// Quiz that chooses which of the user's top-3 compatible signs becomes the partner sign.
// SIGN_TAGS and the option tags are product design (popular astrology), not from a classical source.
export const SIGN_TAGS = {
  Aries: ["bold", "adventurous", "ambitious"],   Taurus: ["loyal", "calm", "romantic"],
  Gemini: ["curious", "adventurous", "warm"],    Cancer: ["warm", "loyal", "romantic"],
  Leo: ["bold", "warm", "romantic"],             Virgo: ["calm", "loyal", "ambitious"],
  Libra: ["romantic", "warm", "curious"],        Scorpio: ["loyal", "ambitious", "bold"],
  Sagittarius: ["adventurous", "bold", "curious"], Capricorn: ["ambitious", "calm", "loyal"],
  Aquarius: ["curious", "calm", "adventurous"],  Pisces: ["romantic", "calm", "warm"],
};
export const QUESTIONS = [
  { q: "Your ideal weekend together?", options: [
    { text: "A hike or a trip somewhere new", tags: ["adventurous", "bold"] },
    { text: "A cosy night in", tags: ["calm", "loyal"] },
    { text: "Out with friends", tags: ["warm", "curious"] },
    { text: "Working on a shared goal", tags: ["ambitious"] } ] },
  { q: "What do you want most in a partner?", options: [
    { text: "Passion", tags: ["bold", "romantic"] },
    { text: "Loyalty", tags: ["loyal"] },
    { text: "Great conversation", tags: ["curious"] },
    { text: "Kindness", tags: ["warm", "calm"] } ] },
  { q: "In an argument, you want someone who...", options: [
    { text: "Stays calm", tags: ["calm"] },
    { text: "Stands their ground", tags: ["bold", "ambitious"] },
    { text: "Talks it through", tags: ["curious", "warm"] },
    { text: "Takes time, then comes back", tags: ["loyal", "romantic"] } ] },
  { q: "Pick a date vibe", options: [
    { text: "Sunrise hike", tags: ["adventurous"] },
    { text: "Candlelit dinner", tags: ["romantic", "warm"] },
    { text: "City rooftop at night", tags: ["ambitious", "bold"] },
    { text: "Bookshop and a coffee", tags: ["curious", "calm"] } ] },
];
// quiz = array of chosen option indexes, one per question. Returns the 3 compatible signs ranked best first.
// Ties keep the compatibility-chart order. With no quiz, the chart order is used.
export function rankPartners(compatible, quiz = []) {
  const picked = quiz.flatMap((i, qi) => QUESTIONS[qi]?.options[i]?.tags ?? []);
  return compatible.slice(0, 3)
    .map((sign, order) => ({ sign, order, score: SIGN_TAGS[sign].filter(t => picked.includes(t)).length }))
    .sort((a, b) => b.score - a.score || a.order - b.order);
}
