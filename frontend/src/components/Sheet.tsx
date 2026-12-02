import { type ReactNode, useEffect, useRef } from "react";

type Props = { title: string; onClose: () => void; children: ReactNode };

/**
 * Hoja modal: sale desde abajo en el celular y centrada en pantallas grandes.
 * Usa <dialog> nativo, así que Esc, el foco y el fondo bloqueado vienen gratis.
 */
export default function Sheet({ title, onClose, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    // Bloquea el scroll de la página de atrás mientras está abierta.
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      // Tocar el fondo oscuro cierra (el clic cae en el <dialog>, no en su contenido).
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-y-auto overscroll-contain rounded-t-2xl bg-white p-0 shadow-xl backdrop:bg-black/40 sm:m-auto sm:max-w-lg sm:rounded-2xl"
    >
      <div className="space-y-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto h-1 w-10 rounded-full bg-gray-300 sm:hidden" />
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button onClick={onClose} className="px-2 text-xl text-gray-400" aria-label="Cerrar">
            ✕
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
