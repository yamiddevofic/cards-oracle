import React, { useEffect } from 'react';

const CardModal = ({ card, onClose }) => {
  useEffect(() => {
    if (!card) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [card, onClose]);

  if (!card) return null;

  const reversed = card.orientation === 'i';

  return (
    <div
      className="fixed inset-0 z-[100] overflow-y-auto bg-[#070412]/92 backdrop-blur-2xl animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="card-modal-title"
    >
      <button
        type="button"
        aria-label="Cerrar lectura"
        onClick={onClose}
        className="fixed inset-0 cursor-default"
      />

      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar"
        className="fixed right-5 top-5 z-20 p-2 text-violet-200/70 transition-colors duration-300 hover:text-amber-100 sm:right-8 sm:top-8"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
          <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>

      <div className="pointer-events-none relative flex min-h-full items-center justify-center px-6 py-16 sm:px-10 sm:py-20">
        <div className="pointer-events-auto grid w-full max-w-5xl animate-modal grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,360px)_1fr] md:gap-16">
          <div className="relative mx-auto w-full max-w-[280px] md:max-w-none">
            <div className="pointer-events-none absolute -inset-10 rounded-full bg-violet-500/20 blur-3xl" />
            <img
              src={card.imageUrl}
              alt={card.title}
              className={`relative mx-auto max-h-[52vh] w-auto rounded-xl object-contain shadow-[0_34px_80px_-30px_rgba(0,0,0,0.95)] ${
                reversed ? 'rotate-180' : ''
              }`}
            />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-amber-200/70">
              {card.deckLabel}
            </p>

            <h2
              id="card-modal-title"
              className="mt-3 font-display text-4xl font-semibold leading-[1.05] tracking-wide text-violet-50 sm:text-5xl"
            >
              {card.title}
            </h2>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-violet-200/10 py-3 text-[11px] font-medium uppercase tracking-[0.18em]">
              <span className="text-violet-200/60">N.º {card.number}</span>
              <span className="h-1 w-1 rounded-full bg-violet-300/30" />
              <span className={reversed ? 'text-amber-200' : 'text-emerald-200/85'}>
                {reversed ? 'Invertida' : 'Derecha'}
              </span>
              {card.archetype && (
                <>
                  <span className="h-1 w-1 rounded-full bg-violet-300/30" />
                  <span className="text-fuchsia-200/85">Arquetipo: {card.archetype}</span>
                </>
              )}
            </div>

            {card.keyword && (
              <div className="mt-6 border-l-2 border-amber-200/45 pl-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-amber-200/65">
                  Palabras clave
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-amber-50/90">{card.keyword}</p>
              </div>
            )}

            <div className="mt-7 space-y-4 text-[16px] leading-[1.75] text-violet-100/85">
              {card.meaning
                .split('\n')
                .map((line) => line.trim())
                .filter(Boolean)
                .map((paragraph, idx) => (
                  <p key={idx} className={idx === 0 ? 'text-violet-50/95' : ''}>
                    {paragraph}
                  </p>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardModal;
