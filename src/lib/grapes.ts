function capitalizeToken(token: string): string {
  if (/^\d+(?:[.,]\d+)?%?$/.test(token)) return token;
  const match = /^([^\p{L}]*)(\p{L})(.*)$/u.exec(token);
  if (!match) return token;
  return `${match[1]}${match[2].toLocaleUpperCase("sr")}${match[3]}`;
}

function capitalizeGrapePart(part: string): string {
  return part
    .split(/(\s+)/)
    .map((token) => (/^\s+$/.test(token) ? token : capitalizeToken(token)))
    .join("");
}

export function capitalizeGrapeList(value: string): string {
  return value
    .split(",")
    .map((part) => capitalizeGrapePart(part.trim()))
    .filter(Boolean)
    .join(", ");
}
