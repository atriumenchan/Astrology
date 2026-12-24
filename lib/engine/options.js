// User-chosen appearance options. Heritage and skin tone are the user's preference, never derived from the zodiac sign.
// "any" keeps the sign-table wording (SIGN_LOOKS_SOURCES.md), which is written in European terms.
export const HERITAGE = {
  any:            null,
  european:       { desc: "European features" },
  "south-asian":  { desc: "South Asian features",   hairColour: "black to dark-brown", texture: "thick", eyes: "dark brown eyes", skin: "medium-brown skin" },
  "east-asian":   { desc: "East Asian features",    hairColour: "black",               texture: "straight", eyes: "dark brown eyes", skin: "light-to-medium skin" },
  black:          { desc: "Black / African features", hairColour: "black",             texture: "tightly coiled", eyes: "dark brown eyes", skin: "deep-brown skin" },
  latino:         { desc: "Latino features",        hairColour: "dark brown",          texture: "wavy", eyes: "dark brown eyes", skin: "warm tan skin" },
  "middle-eastern": { desc: "Middle Eastern features", hairColour: "dark",            texture: "thick", eyes: "dark eyes", skin: "olive skin" },
  native:         { desc: "Native American features", hairColour: "dark",              texture: "straight", eyes: "dark brown eyes", skin: "warm brown skin" },
};
export const SKIN_TONES = {
  fair: "fair skin tone", light: "light skin tone", medium: "medium skin tone",
  tan: "tan skin tone", brown: "brown skin tone", deep: "deep skin tone",
};
// Hair texture hints that come from the sign sources (Lilly: curling Leo, long-haired Libra, thick-haired Scorpio).
export const HAIR_STYLE = { Leo: "curling", Libra: "long", Scorpio: "thick" };
