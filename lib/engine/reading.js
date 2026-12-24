// Template reading (works offline). An LLM can replace this later; it must only receive the profile.
const OPEN = {
  fire: "Your fire energy is drawn to someone who can keep pace with you.",
  earth: "Your grounded nature is drawn to someone steady and real.",
  air: "Your curious mind is drawn to someone who keeps conversation alive.",
  water: "Your deep feelings are drawn to someone who truly understands them.",
};
export function writeReading(p) {
  const [a, b, c] = p.traits;
  return [
    `${["A","E","I","O","U"].includes(p.sign[0]) ? "As an" : "As a"} ${p.sign}, ${OPEN[p.element].charAt(0).toLowerCase() + OPEN[p.element].slice(1)}`,
    `Astrology traditionally pairs ${p.sign} with ${p.compatibleSigns.slice(0, 2).join(" and ")}, and your strongest match is ${p.partnerSign}, so someone with that energy may feel instantly familiar.`,
    `The person in this sketch is ${a}, ${b} and ${c}: ${p.look.expression}, ${p.look.hair}, ${p.look.eyes}.`,
    `This is a creative, entertainment-only portrait inspired by astrology, not a prediction.`,
  ].join(" ");
}
