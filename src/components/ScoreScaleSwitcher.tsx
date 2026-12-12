import { useSyncExternalStore } from "react";

import { Button } from "./ui/button";

import { getScoreScale, setScoreScale, subscribeScoreScale, SCORE_SCALES } from "@/lib/score-scale";

export function ScoreScaleSwitcher() {
  const scale = useSyncExternalStore(subscribeScoreScale, getScoreScale, () => SCORE_SCALES[0]);

  return (
    <section className="flex flex-col gap-2">
      <h2 className="text-base font-semibold">Skala ocene</h2>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Skala ocene">
        {SCORE_SCALES.map((option) => (
          <Button
            key={option.id}
            type="button"
            variant={scale.id === option.id ? "default" : "outline"}
            aria-pressed={scale.id === option.id}
            onClick={() => setScoreScale(option.id)}
          >
            {option.label}
          </Button>
        ))}
      </div>
    </section>
  );
}
