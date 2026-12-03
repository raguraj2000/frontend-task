import { Button } from './ui/Button';

export function AppHeader({ onLogout }: { onLogout?: () => void }) {
  return (
    <header className='flex h-16.5 items-center justify-between border-b border-divider bg-surface px-4 md:px-8'>
      <h1 className='text-xl font-semibold'>Delivery Tracker</h1>
      <Button variant='outline' className='w-24' onClick={onLogout}>
        Log out
      </Button>
    </header>
  );
}
