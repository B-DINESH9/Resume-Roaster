import { useListResumes } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Flame, FileHeart, ChevronRight, Loader2 } from "lucide-react";
import { useAuth } from "@clerk/react";

export default function History() {
  const { isSignedIn, isLoaded } = useAuth();
  const { data: resumes, isLoading } = useListResumes({ query: { enabled: !!isSignedIn, queryKey: ["/api/resumes"] } });

  if (!isLoaded) return <Layout><div className="flex items-center justify-center p-24"><Loader2 className="w-8 h-8 animate-spin" /></div></Layout>;

  if (!isSignedIn) {
    return (
      <Layout>
        <div className="container max-w-3xl mx-auto py-24 text-center">
          <h1 className="text-3xl font-black uppercase tracking-tight mb-4">History</h1>
          <p className="text-muted-foreground">Sign in to view your saved analyses.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="container max-w-4xl mx-auto py-12 px-4">
        <h1 className="text-4xl font-black uppercase tracking-tight mb-8">Your History</h1>

        {isLoading ? (
          <div className="flex justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : resumes?.length === 0 ? (
          <div className="text-center py-24 bg-card border border-border rounded-xl">
            <p className="text-muted-foreground mb-4">No saved analyses yet.</p>
            <Link href="/" className="text-primary font-bold hover:underline uppercase tracking-widest text-sm">
              Roast a resume
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {resumes?.map((resume) => (
              <Link key={resume.id} href={`/resume/${resume.id}`}>
                <Card className="hover:border-primary/50 transition-colors cursor-pointer group bg-card hover:bg-muted/10">
                  <CardContent className="p-6 flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <Badge variant={resume.mode === 'roast' ? 'default' : 'secondary'} className="uppercase font-bold tracking-widest">
                          {resume.mode === 'roast' ? <Flame className="w-3 h-3 mr-1" /> : <FileHeart className="w-3 h-3 mr-1" />}
                          {resume.mode}
                        </Badge>
                        <span className="text-sm text-muted-foreground font-mono">
                          {format(new Date(resume.createdAt), 'MMM d, yyyy')}
                        </span>
                      </div>
                      <p className="text-lg font-bold">"{resume.shareableLine}"</p>
                      {resume.targetRole && (
                        <p className="text-sm text-muted-foreground">Target: {resume.targetRole}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-6">
                      <div className="text-center hidden sm:block">
                        <div className="text-3xl font-black text-primary">{resume.score.total}</div>
                        <div className="text-xs uppercase tracking-widest text-muted-foreground font-bold">Score</div>
                      </div>
                      <ChevronRight className="w-6 h-6 text-muted-foreground group-hover:text-primary transition-colors" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
