import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Briefcase, Plus, BarChart3 } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <Briefcase className="h-5 w-5" />
            GigHunter
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/" className="text-foreground/60 hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <Link href="/applications" className="text-foreground/60 hover:text-foreground transition-colors">
              Applications
            </Link>
            <Link href="/analytics" className="text-foreground/60 hover:text-foreground transition-colors">
              Analytics
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/analytics">
            <Button variant="ghost" size="sm" className="hidden sm:flex">
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </Button>
          </Link>
          <Link href="/applications/new">
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Application
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
