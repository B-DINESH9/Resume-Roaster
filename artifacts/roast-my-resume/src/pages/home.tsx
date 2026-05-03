import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@clerk/react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useAnalyzeResume, useSaveResume } from "@workspace/api-client-react";
import { toast } from "@/hooks/use-toast";
import { ShareCard } from "@/components/share-card";
import { ScoreDisplay } from "@/components/score-display";
import { RoastCard } from "@/components/roast-card";
import { SectionFeedbackCard, BulletRewriteCard } from "@/components/help-card";
import { UploadCloud, FileText, Loader2, Save, FileType2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQueryClient } from "@tanstack/react-query";

export default function Home() {
  const [text, setText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [mode, setMode] = useState<"roast" | "help">("roast");
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { isSignedIn } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  const analyzeMutation = useAnalyzeResume();
  const saveMutation = useSaveResume({
    mutation: {
      onSuccess: () => {
        toast({ title: "Resume Saved", description: "You can view it in your history." });
        queryClient.invalidateQueries({ queryKey: ["/api/resumes"] });
      }
    }
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (file.type !== "application/pdf") {
      toast({ title: "Invalid file", description: "Please upload a PDF.", variant: "destructive" });
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setText(content);
      toast({ title: "File read", description: "Text extracted from PDF. You may need to clean it up." });
    };
    reader.readAsText(file);
  };

  const onSubmit = () => {
    if (!text.trim()) {
      toast({ title: "No content", description: "Please paste your resume or upload a file.", variant: "destructive" });
      return;
    }

    analyzeMutation.mutate({
      data: {
        resumeText: text,
        mode,
        targetRole: targetRole || undefined
      }
    });
  };

  const onSave = () => {
    if (!isSignedIn) {
      toast({ title: "Sign in required", description: "Please sign in to save your results.", variant: "destructive" });
      return;
    }
    if (analyzeMutation.data?.id) {
      saveMutation.mutate({ id: analyzeMutation.data.id });
    }
  };

  const result = analyzeMutation.data;

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 md:py-24 max-w-5xl">
        
        {!result && (
          <div className="flex flex-col items-center text-center mb-16 space-y-6">
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter uppercase leading-[0.9]">
              Get your resume <span className="text-primary block">roasted.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl font-medium">
              A brutally honest recruiter friend who's also a stand-up comedian. 
              Find out why you're not getting callbacks.
            </p>
          </div>
        )}

        {/* INPUT SECTION */}
        <div className={`transition-all duration-500 ${result ? 'hidden' : 'block'}`}>
          <div className="bg-card border border-border p-6 md:p-8 rounded-2xl shadow-xl">
            
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4 pb-6 border-b border-border/50">
              <div className="flex items-center space-x-4">
                <Switch 
                  checked={mode === "roast"} 
                  onCheckedChange={(c) => setMode(c ? "roast" : "help")} 
                  className="data-[state=checked]:bg-primary data-[state=unchecked]:bg-muted"
                />
                <div>
                  <Label className="text-base font-bold uppercase tracking-wider block">
                    {mode === 'roast' ? 'Roast Mode' : 'Help Mode'}
                  </Label>
                  <span className="text-xs text-muted-foreground font-medium">
                    {mode === 'roast' ? 'Brutal honesty. Bring thick skin.' : 'Constructive, polite feedback.'}
                  </span>
                </div>
              </div>

              <div className="w-full md:w-64">
                <Label htmlFor="role" className="sr-only">Target Role</Label>
                <Input 
                  id="role" 
                  placeholder="Target Role (e.g. Software Engineer)" 
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  className="bg-background"
                />
              </div>
            </div>

            <Tabs defaultValue="paste" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="paste" className="font-bold tracking-wide uppercase text-xs"><FileType2 className="w-4 h-4 mr-2" /> Paste Text</TabsTrigger>
                <TabsTrigger value="upload" className="font-bold tracking-wide uppercase text-xs"><FileText className="w-4 h-4 mr-2" /> Upload PDF</TabsTrigger>
              </TabsList>
              
              <TabsContent value="paste">
                <Textarea 
                  placeholder="Paste your resume text here..." 
                  className="min-h-[300px] resize-y font-mono text-sm bg-background/50 focus:bg-background transition-colors"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                />
              </TabsContent>
              
              <TabsContent value="upload">
                <div className="border-2 border-dashed border-border rounded-xl p-12 text-center hover:bg-muted/20 transition-colors bg-background/50">
                  <UploadCloud className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-sm font-bold text-foreground mb-2">Upload PDF Resume</p>
                  <p className="text-xs text-muted-foreground mb-6">Text-based PDFs only. We'll extract the raw text.</p>
                  <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
                    Select File
                  </Button>
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="application/pdf"
                    onChange={handleFileUpload}
                  />
                  {text && (
                    <div className="mt-6 text-left">
                      <Label className="mb-2 block text-xs uppercase tracking-widest text-muted-foreground">Extracted Text (Edit as needed)</Label>
                      <Textarea 
                        className="min-h-[150px] font-mono text-xs bg-background"
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                      />
                    </div>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            <div className="mt-8 flex justify-end">
              <Button 
                size="lg" 
                className="font-black uppercase tracking-widest px-8 w-full md:w-auto h-14 text-lg"
                onClick={onSubmit}
                disabled={analyzeMutation.isPending || !text.trim()}
              >
                {analyzeMutation.isPending ? (
                  <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Analyzing...</>
                ) : (
                  mode === 'roast' ? 'Roast Me' : 'Get Help'
                )}
              </Button>
            </div>

          </div>
        </div>

        {/* RESULTS SECTION */}
        {result && (
          <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h2 className="text-3xl font-black uppercase tracking-tight">Your Results</h2>
                <p className="text-muted-foreground">Targeting: {result.targetRole || 'General'}</p>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => { analyzeMutation.reset(); setText(""); }}>
                  Try Another
                </Button>
                <Button 
                  onClick={onSave} 
                  disabled={saveMutation.isPending || result.saved}
                  className={result.saved ? "bg-green-600 hover:bg-green-700 text-white" : ""}
                >
                  <Save className="w-4 h-4 mr-2" />
                  {result.saved ? "Saved to History" : "Save Results"}
                </Button>
              </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
              <div className="lg:col-span-5 space-y-8">
                <ShareCard score={result.score} shareableLine={result.shareableLine} mode={result.mode} />
                <div className="bg-card border border-border p-6 rounded-xl">
                  <ScoreDisplay score={result.score} />
                </div>
              </div>

              <div className="lg:col-span-7 space-y-8">
                {result.mode === 'roast' && result.roasts && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-black uppercase tracking-tight mb-6">The Roast</h3>
                    {result.roasts.map((roast, i) => (
                      <RoastCard key={i} roast={roast} index={i} />
                    ))}
                  </div>
                )}

                {result.mode === 'help' && (
                  <div className="space-y-12">
                    
                    {result.sectionFeedback && (
                      <section>
                        <h3 className="text-xl font-bold uppercase tracking-tight mb-6">Section Feedback</h3>
                        <div className="grid gap-4">
                          {result.sectionFeedback.map((feedback, i) => (
                            <SectionFeedbackCard key={i} feedback={feedback} index={i} />
                          ))}
                        </div>
                      </section>
                    )}

                    {result.bulletRewrites && result.bulletRewrites.length > 0 && (
                      <section>
                        <h3 className="text-xl font-bold uppercase tracking-tight mb-6">Bullet Rewrites</h3>
                        <div className="grid gap-6">
                          {result.bulletRewrites.map((rewrite, i) => (
                            <BulletRewriteCard key={i} rewrite={rewrite} index={i} />
                          ))}
                        </div>
                      </section>
                    )}

                    <div className="grid md:grid-cols-2 gap-6">
                      {result.missingSections && result.missingSections.length > 0 && (
                        <section className="bg-card border border-border p-6 rounded-xl">
                          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Missing Sections</h3>
                          <ul className="list-disc pl-5 space-y-2 text-sm">
                            {result.missingSections.map((sec, i) => (
                              <li key={i} className="text-foreground font-medium">{sec}</li>
                            ))}
                          </ul>
                        </section>
                      )}

                      {result.atsKeywords && result.atsKeywords.length > 0 && (
                        <section className="bg-card border border-border p-6 rounded-xl">
                          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">ATS Keywords</h3>
                          <div className="flex flex-wrap gap-2">
                            {result.atsKeywords.map((kw, i) => (
                              <span key={i} className="px-2 py-1 bg-muted text-foreground text-xs rounded font-mono">
                                {kw}
                              </span>
                            ))}
                          </div>
                        </section>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

      </div>
    </Layout>
  );
}
