import { Logo } from './Logo';

export function FullPageLoader() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background">
      <Logo />
      <div className="h-1.5 w-32 overflow-hidden rounded-full bg-nested">
        <div className="h-full w-1/2 animate-[loader_1s_ease-in-out_infinite] rounded-full bg-lavender-deep" />
      </div>
      <style>{`@keyframes loader{0%{transform:translateX(-100%)}100%{transform:translateX(200%)}}`}</style>
    </div>
  );
}
