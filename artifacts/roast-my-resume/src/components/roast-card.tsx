import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { RoastItem } from "@workspace/api-client-react";

interface RoastCardProps {
  roast: RoastItem;
  index: number;
}

export function RoastCard({ roast, index }: RoastCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="bg-card border border-border border-l-4 border-l-primary rounded-xl p-6 shadow-sm"
    >
      <div className="mb-4">
        <Badge variant="outline" className="text-xs uppercase tracking-wider text-muted-foreground border-border bg-muted/50">
          {roast.section}
        </Badge>
      </div>
      
      <p className="text-xl font-bold leading-relaxed mb-6 text-foreground">
        "{roast.roast}"
      </p>
      
      <div className="bg-muted/30 rounded-lg p-4 border border-border/50">
        <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">The Fix</div>
        <p className="text-sm text-foreground/80 leading-relaxed">
          {roast.fix}
        </p>
      </div>
    </motion.div>
  );
}
