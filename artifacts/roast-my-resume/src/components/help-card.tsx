import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { SectionFeedback, BulletRewrite } from "@workspace/api-client-react";
import { CheckCircle2, XCircle, ArrowRight } from "lucide-react";

export function SectionFeedbackCard({ feedback, index }: { feedback: SectionFeedback, index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="bg-card border border-border rounded-xl p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <Badge variant="secondary" className="uppercase tracking-widest">{feedback.section}</Badge>
        <span className={`font-bold ${feedback.score < 50 ? 'text-destructive' : feedback.score < 70 ? 'text-orange-500' : 'text-primary'}`}>
          {feedback.score}/100
        </span>
      </div>
      <p className="text-muted-foreground leading-relaxed">
        {feedback.feedback}
      </p>
    </motion.div>
  );
}

export function BulletRewriteCard({ rewrite, index }: { rewrite: BulletRewrite, index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.1 }}
      className="bg-card border border-border rounded-xl p-6"
    >
      <div className="grid md:grid-cols-2 gap-6 relative">
        <div className="space-y-2">
          <div className="flex items-center text-xs font-bold text-destructive uppercase tracking-widest gap-1">
            <XCircle className="w-3 h-3" /> Original
          </div>
          <p className="text-sm text-muted-foreground line-through decoration-destructive/30">
            {rewrite.original}
          </p>
        </div>
        
        <div className="hidden md:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center w-8 h-8 rounded-full bg-background border border-border z-10">
          <ArrowRight className="w-4 h-4 text-muted-foreground" />
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center text-xs font-bold text-primary uppercase tracking-widest gap-1">
            <CheckCircle2 className="w-3 h-3" /> Rewritten
          </div>
          <p className="text-sm text-foreground font-medium">
            {rewrite.rewritten}
          </p>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-border">
        <div className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Why it works</div>
        <p className="text-sm text-foreground/80">{rewrite.explanation}</p>
      </div>
    </motion.div>
  );
}
