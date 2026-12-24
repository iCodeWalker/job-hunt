import { useEffect, useRef } from "react";

type Props = {
  title: string;
  wide: boolean;
  busy: boolean;
  close: () => void;
  children: React.ReactNode;
};

export function ResumeDialog({ title, wide, busy, close, children }: Props): React.JSX.Element {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="resume-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) close();
      }}
      className={"ph-no-capture ph-mask m-auto max-h-[94dvh] w-[94vw] rounded-xl border border-border bg-surface p-4 text-text-primary shadow-lg backdrop:bg-text-primary/50 sm:p-6 " +
        (wide ? "max-w-3xl" : "max-w-md")}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold" id="resume-dialog-title">{title}</h3>
        <button type="button" aria-label="Close" disabled={busy} onClick={close}
          className="size-8 cursor-pointer rounded-lg text-xl text-text-secondary hover:bg-surface-muted">×</button>
      </div>
      {children}
    </dialog>
  );
}
