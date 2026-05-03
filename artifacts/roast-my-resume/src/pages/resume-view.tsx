import { useRoute } from "wouter";
import { useGetResume, getGetResumeQueryKey } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { ShareCard } from "@/components/share-card";
import { ScoreDisplay } from "@/components/score-display";
import { RoastCard } from "@/components/roast-card";
import { SectionFeedbackCard, BulletRewriteCard } from "@/components/help-card";
import { Loader2 } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function ResumeView() {
  const [, params] = useRoute("/resume/:id");
  const id = params?.id;

  const { data: result, isLoading, error } = useGetResume(id || "", {
    query: {
      enabled: !!id,
      queryKey: getGetResumeQueryKey(id || "")
    }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-12 h-12 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (error || !result) {
    return (
      <Layout>
        <div className="container max-w-3xl mx-auto py-24 text-center">
          <h1 className="text-3xl font-black uppercase tracking-tight mb-4">Not Found</h1>
          <p className="text-muted-foreground mb-8">This analysis doesn't exist or you don't have access.</p>
          <Link href="/">
            <Button>Go Home</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container mx-auto px-4 py-12 md:py-24 max-w-5xl">
        <div className="mb-8">
          <Link href="/history" className="text-sm font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors">
            &larr; Back
          </Link>
        </div>

        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tight">Analysis Results</h2>
              <p className="text-muted-foreground">Targeting: {result.targetRole || 'General'}</p>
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
      </div>
    </Layout>
  );
}
