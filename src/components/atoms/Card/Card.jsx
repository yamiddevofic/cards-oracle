import React from 'react';

const Card = ({
  title,
  imageUrl,
  keyword,
  orientation = 'd',
  index = 0,
  onClick,
}) => {
  const reversed = orientation === 'i';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Ver lectura de ${title}`}
      className="oracle-tile group block w-full bg-transparent p-0 text-left focus-visible:outline-none animate-fade-up"
      style={{ animationDelay: `${Math.min(index, 30) * 26}ms` }}
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl bg-violet-950/40 ring-1 ring-violet-200/10 transition-[box-shadow,transform] duration-500 group-hover:-translate-y-1.5 group-hover:ring-amber-200/40 group-hover:shadow-[0_26px_46px_-24px_rgba(0,0,0,0.95),0_0_34px_-10px_rgba(139,92,246,0.6)] group-active:translate-y-0">
        <img
          src={imageUrl}
          alt={title}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={`h-full w-full object-cover ${reversed ? 'rotate-180' : ''}`}
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b0718]/80 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-95" />

        <span className="card-sheen pointer-events-none absolute inset-0" />

        {reversed && (
          <span className="absolute right-2 top-2 rounded-full border border-amber-200/30 bg-[#0b0718]/75 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-amber-200 backdrop-blur-md">
            Invertida
          </span>
        )}

        {keyword && (
          <div className="absolute inset-x-0 bottom-0 translate-y-2 p-3 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <p className="line-clamp-2 text-[11px] font-medium leading-snug text-violet-50/95">
              {keyword}
            </p>
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-2 px-0.5 pt-2.5">
        <span className="font-display text-[16px] font-semibold leading-tight tracking-wide text-violet-50/90 transition-colors duration-300 group-hover:text-amber-100">
          {title}
        </span>
        <span className="shrink-0 text-[10px] font-medium tabular-nums tracking-wider text-violet-300/45">
          {String(index + 1).padStart(2, '0')}
        </span>
      </div>
    </button>
  );
};

export default Card;
