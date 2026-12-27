import { Menu, User } from 'lucide-react';
import { useUser } from '../online/supabase';

interface HeaderProps {
  onOpenDrawer: () => void;
}

export function Header({ onOpenDrawer }: HeaderProps) {
  const user = useUser();
  return (
    <header className="sticky top-0 z-30 border-b border-hairline bg-white/90 backdrop-blur-md">
      <div className="flex items-center justify-between px-4 py-2.5">
        <button type="button" onClick={onOpenDrawer} className="flex items-center" aria-label="Open menu">
          <img src="/logo.png" alt="Feynly" className="h-10 w-auto object-contain" />
        </button>

        <div className="flex items-center gap-2">
        <a href="#/profile" aria-label="Your profile" className="grid h-9 w-9 place-items-center overflow-hidden rounded-full border-2 border-brass bg-canvas text-ink">
          {user?.user_metadata.avatar_url ? <img src={user.user_metadata.avatar_url} alt="" referrerPolicy="no-referrer" /> : <User className="h-4 w-4" />}
        </a>
        <button
          type="button"
          onClick={onOpenDrawer}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-canvas text-ink transition hover:bg-hairline active:scale-95"
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </button>
        </div>
      </div>
    </header>
  );
}