import { sunSign, ageFromDob } from "./zodiac.js";
import { SIGNS, PRIORITY_TRAIT } from "./signs.js";
import { HERITAGE, SKIN_TONES, HAIR_STYLE } from "./options.js";
import { rankPartners } from "./quiz.js";

const AGE_BANDS = { "18-24": [18, 26], "25-34": [24, 36], "35-44": [33, 46], "45-54": [43, 56], "55+": [53, 68] };

// answers: { dob, seeking: man|woman|either, ageBand, priorities: [..], look?: {hair, facial} }
export function buildProfile(a) {
  const age = ageFromDob(a.dob);
  if (age < 18) throw new Error("must be 18+");
  if (!AGE_BANDS[a.ageBand]) throw new Error("bad ageBand");
  const sign = (a.sign && SIGNS[a.sign]) ? a.sign : sunSign(a.dob);
  const userSign = SIGNS[sign];
  const mercury = (a.mercury && SIGNS[a.mercury]) ? a.mercury : "";
  const ranking = rankPartners(userSign.compatible, a.quiz); // top 3 compatible signs, best first
  const partnerSign = ranking[0].sign; // partner looks and traits come from the compatible sign
  const s = SIGNS[partnerSign];
  if (a.heritage && !(a.heritage in HERITAGE)) throw new Error("bad heritage");
  if (a.skinTone && !(a.skinTone in SKIN_TONES)) throw new Error("bad skinTone");
  const seeking = a.seeking === "either" ? "person" : a.seeking;
  const prio = (a.priorities || []).slice(0, 2).map(p => PRIORITY_TRAIT[p]).filter(Boolean);
  const traits = [...new Set([...prio, ...s.traits])].slice(0, 4);
  const look = a.look || {};
  const facial = seeking === "woman" ? "" : (look.facial === "beard" ? "short beard" : look.facial === "clean" ? "clean-shaven" : "");
  const [lo, hi] = AGE_BANDS[a.ageBand];
  const partnerAge = `${lo}-${hi}`;
  const matches = ranking.map(r => ({ sign: r.sign, score: r.score, look: lookFor(r.sign, a.heritage, a.skinTone) }));
  const l = { ...matches[0].look, facial };
  if (look.hair) l.hair = `${look.hair} hair`;
  return { sign, mercury, relationship: a.relationship || "", partnerSign, element: userSign.element, compatibleSigns: userSign.compatible, matches, seeking, partnerAge, traits, look: l };
}

// Looks for one partner sign. Heritage and skin tone are the user's choice. With heritage "any" the sign table supplies hair, eyes and skin.
export function lookFor(signName, heritage = "any", skinTone) {
  const s = SIGNS[signName];
  const h = HERITAGE[heritage];
  const style = HAIR_STYLE[signName];
  let hair = `${s.hair} hair`, eyes = `${s.eyes} eyes`, skin = s.skin;
  if (h?.hairColour) {
    hair = `${style ?? h.texture} ${h.hairColour} hair`;
    eyes = h.eyes;
    skin = h.skin;
  }
  if (skinTone) skin = SKIN_TONES[skinTone];
  return { heritage: h?.desc ?? "", hair, eyes, build: s.build, skin, face: s.face, expression: s.expression };
}
