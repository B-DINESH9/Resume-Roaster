import { motion } from "framer-motion";
import { ResumeScore } from "@workspace/api-client-react";

export function ScoreDisplay({ score }: { score: ResumeScore }) {
  const metrics = [
    { label: "Clarity", value: score.clarity },
    { label: "Impact", value: score.impact },
    { label: "Specificity", value: score.specificity },
    { label: "Formatting", value: score.formatting },
    { label: "Targeting", value: score.targeting },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold tracking-tight mb-6">Breakdown</h3>
      {metrics.map((metric, i) => (
        <div key={metric.label} className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span className="text-muted-foreground">{metric.label}</span>
            <span className="font-bold">{metric.value}/100</span>
          </div>
          <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${metric.value}%` }}
              transition={{ duration: 1, delay: 0.1 * i, ease: "easeOut" }}
              className={`h-full rounded-full ${metric.value < 50 ? 'bg-destructive' : metric.value < 70 ? 'bg-orange-500' : 'bg-primary'}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
