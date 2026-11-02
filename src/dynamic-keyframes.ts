import palettes from "./palettes.json";

export interface Palette {
  id: number;
  name: string;
  dark_text: string;
  light_text: string;
  dark_wave_start: string;
  dark_wave_mid: string;
  light_wave_start: string;
  light_wave_mid: string;
}

// Shared colour clock. Every card service starts its 150 s cycle at the point the wall
// clock is at WHEN THE CARD IS RENDERED, so the cards of a page stay in lockstep however
// long each server took: a card whose server spent 4 s fetching data starts 4 s further
// along, cancelling its late arrival. A visit at another moment starts on another colour.
// Needs GitHub's image proxy to refetch every view (max-age=0 headers).
export function startOffsetSec(totalDuration = 150, now: number = Date.now()): number {
  return Math.round(((now / 1000) % totalDuration) * 100) / 100;
}

export function generateKeyframesCSS(isLight = false, totalDuration = 150): string {
  const list = palettes as unknown as Palette[];
  const n = list.length;
  const offset = startOffsetSec(totalDuration);
  const p = 100 / n;
  const hold = p * 0.82;

  // Fixed master synchronized sequence (Camo-immune lockstep)
  const activePalettes = list;

  let fillKfs = "";
  let strokeKfs = "";

  activePalettes.forEach((pal, i) => {
    const p1 = (i * p).toFixed(2);
    const p2 = (i * p + hold).toFixed(2);
    const textCol = isLight ? pal.light_text : pal.dark_text;

    fillKfs += `    ${p1}%, ${p2}% { fill: #${textCol}; color: #${textCol}; }\n`;
    strokeKfs += `    ${p1}%, ${p2}% { stroke: #${textCol}; }\n`;
  });

  const firstText = isLight ? activePalettes[0].light_text : activePalettes[0].dark_text;
  fillKfs += `    100% { fill: #${firstText}; color: #${firstText}; }\n`;
  strokeKfs += `    100% { stroke: #${firstText}; }\n`;

  const animName = isLight ? "dyn_light" : "dyn_dark";

  return `
  @keyframes ${animName}_fill {
${fillKfs}  }
  @keyframes ${animName}_stroke {
${strokeKfs}  }
  .dyn-fill { animation: ${animName}_fill ${totalDuration}s linear infinite !important; }
  .dyn-stroke { animation: ${animName}_stroke ${totalDuration}s linear infinite !important; }
  .dyn-fill, .dyn-stroke { animation-delay: -${offset}s !important; }
`;
}
