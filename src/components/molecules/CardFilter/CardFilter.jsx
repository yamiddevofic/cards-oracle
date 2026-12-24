import React from 'react';
import { DECK_OPTIONS } from '../../../constants/decks';

const PALO_OPTIONS = [
  { value: 'todos', label: 'Todos los palos' },
  { value: 'oros', label: 'Oros' },
  { value: 'copas', label: 'Copas' },
  { value: 'espadas', label: 'Espadas' },
  { value: 'bastos', label: 'Bastos' },
];

const DENSITY_OPTIONS = [3, 4, 5, 6, 7, 8];

const selectClass =
  'w-full appearance-none border-b border-violet-200/15 bg-transparent px-0 py-2.5 pr-6 text-sm text-violet-50 outline-none transition-colors duration-300 hover:border-violet-200/30 focus:border-amber-200/70';

const CardFilter = ({
  selectedDeck,
  onDeckChange,
  filtroPalo,
  onPaloChange,
  cardsPerRow,
  onCardsPerRowChange,
  busquedaNumeros,
  onBusquedaNumerosChange,
  totalResults = 0,
}) => {
  return (
    <div className="border-b border-violet-200/10 pb-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-1" role="tablist" aria-label="Seleccionar mazo">
            {DECK_OPTIONS.map((deck) => {
              const active = selectedDeck === deck.value;
              return (
                <button
                  key={deck.value}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onDeckChange(deck.value)}
                  className={`relative pb-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors duration-300 sm:text-[13px] ${
                    active
                      ? 'text-amber-100'
                      : 'text-violet-200/50 hover:text-violet-50'
                  }`}
                >
                  {deck.label}
                  <span
                    className={`absolute inset-x-0 -bottom-[21px] h-px bg-gradient-to-r from-transparent via-amber-200 to-transparent transition-opacity duration-300 ${
                      active ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <p className="flex items-center gap-2 whitespace-nowrap text-xs text-violet-200/55 lg:pb-2">
            <span className="inline-block h-1 w-1 rounded-full bg-amber-200/80" />
            <span className="font-medium tabular-nums tracking-wide">
              {totalResults} {totalResults === 1 ? 'carta' : 'cartas'}
            </span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-6">
            <label htmlFor="searchNumbers" className="sr-only">
              Buscar por número
            </label>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              className="pointer-events-none absolute left-0 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300/50"
            >
              <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.6" />
              <path d="m20 20-3.2-3.2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <input
              id="searchNumbers"
              name="searchNumbers"
              type="text"
              inputMode="text"
              autoComplete="off"
              value={busquedaNumeros}
              onChange={onBusquedaNumerosChange}
              placeholder="Buscar por número: 1, 2i, 3, 4i…"
              className="w-full border-b border-violet-200/15 bg-transparent py-2.5 pl-7 pr-0 text-sm text-violet-50 placeholder-violet-300/35 outline-none transition-colors duration-300 hover:border-violet-200/30 focus:border-amber-200/70"
            />
          </div>

          <div className="relative lg:col-span-3">
            <label htmlFor="palo" className="sr-only">
              Filtrar por palo
            </label>
            <select
              id="palo"
              name="palo"
              value={filtroPalo}
              onChange={onPaloChange}
              className={selectClass}
            >
              {PALO_OPTIONS.map((option) => (
                <option key={option.value} value={option.value} className="bg-[#1a1030] text-violet-50">
                  {option.label}
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300/50"
            >
              <path d="m6 8 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          <div className="relative lg:col-span-3">
            <label htmlFor="cardsPerRow" className="sr-only">
              Cartas por fila
            </label>
            <select
              id="cardsPerRow"
              name="cardsPerRow"
              value={cardsPerRow}
              onChange={(e) => onCardsPerRowChange(Number(e.target.value))}
              className={selectClass}
            >
              {DENSITY_OPTIONS.map((value) => (
                <option key={value} value={value} className="bg-[#1a1030] text-violet-50">
                  {value} cartas por fila
                </option>
              ))}
            </select>
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-violet-300/50"
            >
              <path d="m6 8 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardFilter;
