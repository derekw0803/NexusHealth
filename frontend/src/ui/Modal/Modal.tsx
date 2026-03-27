import React, { useEffect, useRef } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}

export function Modal({ open, onClose, children }: ModalProps): React.ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleDialogClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickedInDialog =
      event.clientX >= rect.left &&
      event.clientX <= rect.right &&
      event.clientY >= rect.top &&
      event.clientY <= rect.bottom;

    if (!clickedInDialog) onClose();
  };

  return (
    <dialog
      id="modal-ov"
      ref={dialogRef}
      className="fixed inset-0 z-[5000] h-full max-h-none w-full max-w-none items-center justify-center border-none bg-transparent p-5 backdrop:bg-black/80 backdrop:backdrop-blur-md open:flex max-md:items-end max-md:p-0"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={handleDialogClick}
    >
      <div
        id="modal-box"
        className="relative w-full max-w-[500px] rounded-[20px] border border-border-2 bg-bg-2 p-9 shadow-[0_24px_80px_rgba(0,0,0,0.7)] max-md:max-h-[90vh] max-md:max-w-full max-md:overflow-y-auto max-md:rounded-t-[20px] max-md:rounded-b-none max-md:px-4 max-md:pb-6 max-md:pt-7"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          className="absolute right-3.5 top-3.5 flex h-[30px] w-[30px] items-center justify-center rounded-full border border-border-2 bg-bg-3 text-[0.85rem] text-text-2 transition hover:border-red hover:bg-red hover:text-white"
          onClick={onClose}
        >
          ✕
        </button>
        <div id="modal-content">{children}</div>
      </div>
    </dialog>
  );
}
