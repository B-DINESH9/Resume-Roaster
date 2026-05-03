import { Link, useLocation } from "wouter";
import { SignInButton, UserButton, useAuth } from "@clerk/react";
import { Flame } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { isSignedIn } = useAuth();

  return (
    <div className="min-h-screen w-full bg-background text-foreground flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <Flame className="w-6 h-6 text-primary" />
            <span className="font-bold text-xl tracking-tight">RoastMyResume</span>
          </Link>

          <nav className="flex items-center gap-6">
            {isSignedIn ? (
              <>
                <Link
                  href="/history"
                  className={`text-sm font-medium transition-colors hover:text-primary ${location === '/history' ? 'text-primary' : 'text-muted-foreground'}`}
                >
                  History
                </Link>
                <UserButton appearance={{ elements: { userButtonAvatarBox: "w-8 h-8 rounded-full" } }} />
              </>
            ) : (
              <SignInButton mode="modal">
                <button className="text-sm font-medium transition-colors hover:text-primary">
                  Sign In
                </button>
              </SignInButton>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1 w-full relative">
        <div className="pointer-events-none fixed inset-0 z-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03]" />
        <div className="relative z-10 w-full h-full flex flex-col">
          {children}
        </div>
      </main>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground bg-background">
        <p>Built for the brave. Not for the thin-skinned.</p>
      </footer>
    </div>
  );
}
