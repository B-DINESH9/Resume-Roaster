import { useRef } from "react";
import { toPng } from "html-to-image";
import { Download, Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { ResumeScore } from "@workspace/api-client-react";

interface ShareCardProps {
  score: ResumeScore;
  shareableLine: string;
  mode: "roast" | "help";
}

export function ShareCard({ score, shareableLine, mode }: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  const downloadImage = async () => {
    if (cardRef.current === null) return;

    try {
      const dataUrl = await toPng(cardRef.current, { cacheBust: true, pixelRatio: 2 });
      const link = document.createElement('a');
      link.download = `resume-${mode}-score.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      toast({
        title: "Error",
        description: "Failed to generate image.",
        variant: "destructive"
      });
    }
  };

  const copyText = () => {
    navigator.clipboard.writeText(`I got roasted! Score: ${score.total}/100.\n"${shareableLine}"\n#RoastMyResume`);
    toast({
      title: "Copied!",
      description: "Share text copied to clipboard."
    });
  };

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col gap-4">
      <div 
        ref={cardRef}
        className="w-full aspect-[4/5] bg-primary text-primary-foreground p-8 flex flex-col justify-between rounded-xl relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <Share2 className="w-48 h-48" />
        </div>
        
        <div className="relative z-10">
          <div className="text-sm font-bold uppercase tracking-widest mb-2 opacity-80">
            RoastMyResume {mode === 'roast' ? 'Edition' : 'Help Mode'}
          </div>
          <h2 className="text-3xl md:text-4xl font-black leading-tight balance text-balance">
            "{shareableLine}"
          </h2>
        </div>

        <div className="relative z-10 border-t-4 border-primary-foreground/20 pt-6 mt-8">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-sm font-bold uppercase tracking-widest opacity-80 mb-1">Total Score</div>
              <div className="text-6xl font-black leading-none">{score.total}</div>
            </div>
            <div className="text-right">
              <div className="text-xl font-bold opacity-80">/100</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex gap-2 w-full">
        <Button onClick={downloadImage} className="flex-1 font-bold" size="lg">
          <Download className="w-4 h-4 mr-2" />
          Download Card
        </Button>
        <Button onClick={copyText} variant="outline" size="lg" className="flex-1 font-bold border-primary text-primary hover:bg-primary/10">
          <Copy className="w-4 h-4 mr-2" />
          Copy Text
        </Button>
      </div>
    </div>
  );
}
