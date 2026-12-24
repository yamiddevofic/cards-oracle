import React, { useEffect, useMemo, useState } from 'react';
import cartasData from '../cartas.json';
import riderData from '../rider.json';
import barajaEspanolaData from '../baraja_espanola_data.json';
import angelData from '../angel_data.json';
import symbolonCartasData from '../symbolon_cartas_reducido.json';
import CardFilter from './molecules/CardFilter/CardFilter';
import CardGrid from './molecules/CardGrid/CardGrid';
import CardModal from './molecules/CardModal/CardModal';
import { DECK_OPTIONS } from '../constants/decks';

const DECK_TYPES = {
  EGYPTIAN: 'egipcio',
  RIDER_WAITE: 'rider-waite',
  SPANISH: 'baraja-espanola',
  ANGEL: 'angel',
  FENESTRA: 'fenestra',
  SYMBOLON: 'symbolon',
};

const DECK_LABELS = Object.fromEntries(DECK_OPTIONS.map((d) => [d.value, d.label]));

const valueToNumberMap = {
  as: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5,
  seis: 6, siete: 7, sota: 10, caballero: 11, rey: 12,
};

const SPANISH_SUIT_OFFSET = {
  oros: 0,
  copas: 10,
  espadas: 20,
  bastos: 30,
};

const getSpanishImageNumber = (carta) => {
  const palo = carta?.carta?.palo;
  const valor = carta?.carta?.valor;
  const numero = valueToNumberMap[valor];
  const offset = SPANISH_SUIT_OFFSET[palo];
  if (!numero || offset === undefined) return null;
  const slot = numero <= 7 ? numero : numero - 2;
  return slot + offset;
};

const getCardImageUrl = (carta, deckType) => {
  const number = carta.numero;
  switch (deckType) {
    case DECK_TYPES.RIDER_WAITE:
      return `/images/rws-1909/${number}.jpeg`;
    case DECK_TYPES.SPANISH: {
      const spanishNumber = getSpanishImageNumber(carta);
      return spanishNumber
        ? `/images/baraja_espanola/${spanishNumber}.jpg`
        : `/images/baraja_espanola/${number}.jpg`;
    }
    case DECK_TYPES.ANGEL:
      return `/images/cartas_angeles/${number}.jpg`;
    case DECK_TYPES.FENESTRA:
      return `/images/tarot_fenetra/${number}.webp`;
    case DECK_TYPES.SYMBOLON:
      return `/images/symbolon/${number}.jpg`;
    default:
      return `/images/arcana_egipcio_kier/${number}.jpg`;
  }
};

const CartasList = () => {
  const [cartas, setCartas] = useState([]);
  const [filtroPalo, setFiltroPalo] = useState('todos');
  const [busquedaNumeros, setBusquedaNumeros] = useState('');
  const [cardsPerRow, setCardsPerRow] = useState(7);
  const [selectedDeck, setSelectedDeck] = useState(DECK_TYPES.EGYPTIAN);
  const [selectedCard, setSelectedCard] = useState(null);

  useEffect(() => {
    if (cartasData && cartasData.cartas_oraculo) {
      const barajaEspanolaMap = new Map();
      barajaEspanolaData.forEach((card) => {
        const tituloParts = card.titulo.toLowerCase().split(' de ');
        if (tituloParts.length > 1) {
          const palo = tituloParts[tituloParts.length - 1];
          barajaEspanolaMap.set(`${card.numero}-${palo}`, card);
        }
      });

      const processedCartas = cartasData.cartas_oraculo.map((carta) => {
        if (carta.carta?.palo && carta.carta?.valor) {
          const barajaNumero = valueToNumberMap[carta.carta.valor];
          if (barajaNumero) {
            const spanishCard = barajaEspanolaMap.get(`${barajaNumero}-${carta.carta.palo}`);
            if (spanishCard) {
              return {
                ...carta,
                spanishTitle: spanishCard.titulo,
                spanishKeyword: spanishCard.palabra_clave,
                spanishMeaning: spanishCard.significado,
                spanishMeaningInverted: spanishCard.invertida?.significado || null,
              };
            }
          }
        }
        return {
          ...carta,
          egyptianKeyword: carta.palabras_clave,
          egyptianKeywordInverted: carta.palabras_clave_al_reves,
        };
      });

      const processedAngelCartas = angelData.map((angelCard) => ({
        numero: angelCard.numero,
        nombre: angelCard.titulo,
        significado: {
          derecho: angelCard.significado,
          reves: angelCard.invertido,
        },
        deckType: DECK_TYPES.ANGEL,
      }));

      setCartas([...processedCartas, ...processedAngelCartas]);
    }
  }, []);

  const obtenerCartasPorNumero = () => {
    if (!busquedaNumeros.trim()) {
      return cartas.map((carta) => ({ ...carta, orientacion: 'd' }));
    }

    const entradas = busquedaNumeros
      .split(',')
      .map((entrada) => entrada.trim().toLowerCase())
      .filter((entrada) => entrada !== '');

    return entradas
      .map((entrada) => {
        const numero = parseInt(entrada.replace(/[di]/g, '').trim(), 10);
        const orientacion = entrada.includes('i') ? 'i' : 'd';
        const carta = cartas.find((c) => c.numero === numero);
        return carta ? { ...carta, orientacion } : null;
      })
      .filter(Boolean);
  };

  const getCardTitle = (carta) => {
    if (selectedDeck === DECK_TYPES.EGYPTIAN) return carta.nombre;
    if (selectedDeck === DECK_TYPES.RIDER_WAITE) {
      if (riderData && Array.isArray(riderData)) {
        const tarotCard = riderData.find((card) => card.numero === carta.numero);
        return tarotCard?.titulo || carta.nombre;
      }
      return carta.nombre;
    }
    if (selectedDeck === DECK_TYPES.SPANISH) {
      return carta.spanishTitle || carta.titulo || carta.nombre;
    }
    if (selectedDeck === DECK_TYPES.ANGEL) {
      const angelCard = angelData.find((card) => card.numero === carta.numero);
      return angelCard?.titulo || carta.nombre;
    }
    if (selectedDeck === DECK_TYPES.SYMBOLON) {
      const symbolonCard = symbolonCartasData.find((card) => card.numero === carta.numero);
      return symbolonCard?.titulo || carta.nombre;
    }
    return carta.nombre;
  };

  const getCardMeaning = (carta, orientation) => {
    if (selectedDeck === DECK_TYPES.EGYPTIAN) {
      return orientation === 'd'
        ? carta.significado?.derecho || 'No hay significado disponible.'
        : carta.significado?.reves || 'No hay significado disponible para esta posición.';
    }
    if (selectedDeck === DECK_TYPES.ANGEL) {
      const angelCard = angelData.find((card) => card.numero === carta.numero);
      return orientation === 'd'
        ? angelCard?.significado || 'No hay significado disponible.'
        : angelCard?.invertido || 'No hay significado disponible para esta posición.';
    }
    if (selectedDeck === DECK_TYPES.SYMBOLON) {
      const symbolonCard = symbolonCartasData.find((card) => card.numero === carta.numero);
      if (!symbolonCard) return 'No hay significado disponible.';
      return orientation === 'd'
        ? `Significado clave: ${symbolonCard.significados_clave}\nComo resultado: ${symbolonCard.como_resultado}`
        : `Como problema: ${symbolonCard.como_problema}\nComo forma de solucionar el problema: ${symbolonCard.como_forma_de_solucionar_problema}`;
    }
    if (selectedDeck === DECK_TYPES.RIDER_WAITE || selectedDeck === DECK_TYPES.FENESTRA) {
      if (riderData && Array.isArray(riderData)) {
        const tarotCard = riderData.find((card) => card.numero === carta.numero);
        if (tarotCard) {
          if (orientation === 'd') {
            const palabrasClave = tarotCard.palabras_clave || '';
            const descripcion = tarotCard.descripcion || '';
            return palabrasClave ? `${palabrasClave}\n\n${descripcion}` : descripcion;
          }
          if (tarotCard.invertida) {
            const palabrasClaveInv = tarotCard.invertida.palabras_clave || '';
            const significadoInv =
              tarotCard.invertida.significado ||
              'Significado invertido - Consulte literatura especializada';
            return palabrasClaveInv ? `${palabrasClaveInv}\n\n${significadoInv}` : significadoInv;
          }
          return 'Significado invertido - Consulte literatura especializada';
        }
      }
      return 'Significado no disponible para esta carta en el mazo seleccionado.';
    }
    if (selectedDeck === DECK_TYPES.SPANISH) {
      if (orientation === 'd') {
        return carta.spanishMeaning || 'No hay significado disponible.';
      }
      return carta.spanishMeaningInverted || 'Significado invertido - Consulte literatura especializada';
    }
    return 'Significado no disponible para esta carta en el mazo seleccionado.';
  };

  const getCardKeyword = (carta, orientation) => {
    if (selectedDeck === DECK_TYPES.EGYPTIAN) {
      return orientation === 'd' ? carta.palabras_clave : carta.palabras_clave_al_reves;
    }
    if (selectedDeck === DECK_TYPES.SPANISH) {
      return carta.spanishKeyword || '';
    }
    if (selectedDeck === DECK_TYPES.RIDER_WAITE || selectedDeck === DECK_TYPES.FENESTRA) {
      const tarotCard = riderData.find((card) => card.numero === carta.numero);
      if (!tarotCard) return '';
      return orientation === 'd'
        ? tarotCard.palabras_clave || ''
        : tarotCard.invertida?.palabras_clave || '';
    }
    if (selectedDeck === DECK_TYPES.SYMBOLON) {
      const symbolonCard = symbolonCartasData.find((card) => card.numero === carta.numero);
      return symbolonCard?.significados_clave || '';
    }
    return '';
  };

  const getArchetype = (carta) => {
    if (selectedDeck === DECK_TYPES.SYMBOLON) {
      return symbolonCartasData.find((card) => card.numero === carta.numero)?.arquetipo || '';
    }
    return '';
  };

  const cartasFiltradas = useMemo(() => {
    return obtenerCartasPorNumero()
      .filter((carta, index, self) => index === self.findIndex((c) => c.numero === carta.numero))
      .filter((carta) => {
        const cartaPalo = carta.carta?.palo || '';
        return filtroPalo === 'todos' || cartaPalo === filtroPalo;
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartas, busquedaNumeros, filtroPalo]);

  const handleDeckChange = (deck) => {
    setSelectedDeck(deck);
    setSelectedCard(null);
    if (deck === DECK_TYPES.RIDER_WAITE || deck === DECK_TYPES.SPANISH) {
      setFiltroPalo('todos');
    }
  };

  const handleCardClick = (carta) => {
    const orientation = carta.orientacion || 'd';
    setSelectedCard({
      number: carta.numero,
      title: getCardTitle(carta),
      keyword: getCardKeyword(carta, orientation),
      meaning: getCardMeaning(carta, orientation),
      archetype: getArchetype(carta),
      orientation,
      deckLabel: DECK_LABELS[selectedDeck] || selectedDeck,
      imageUrl: getCardImageUrl(carta, selectedDeck),
    });
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-[1500px] px-4 pb-24 pt-6 sm:px-6 lg:px-10">
        <header className="relative mx-auto mb-16 max-w-3xl px-4 pb-6 pt-16 text-center sm:mb-20 sm:pb-10 sm:pt-24">
          <div className="pointer-events-none absolute left-1/2 top-6 -z-10 h-80 w-80 -translate-x-1/2 rounded-full bg-violet-500/20 blur-3xl animate-pulse-glow" />

          <p className="text-[10px] font-semibold uppercase tracking-[0.5em] text-amber-200/60 sm:text-[11px]">
            Lectura · Intuición · Simbolismo
          </p>

          <h1 className="mt-8 font-display text-5xl font-semibold leading-[1.05] tracking-wide sm:mt-10 sm:text-7xl lg:text-8xl">
            <span className="text-gradient">Oráculo de Cartas</span>
          </h1>

          <div className="mx-auto mt-10 flex max-w-sm items-center gap-5 sm:mt-12" aria-hidden="true">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-amber-200/35" />
            <span className="text-[11px] tracking-[0.35em] text-amber-200/70">✦</span>
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-amber-200/35" />
          </div>

          <p className="mx-auto mt-9 max-w-xl text-balance text-[15px] leading-loose text-violet-100/60 sm:mt-11 sm:text-base">
            Seis mazos, una misma sabiduría. Elige tu baraja, busca tus cartas por número
            y toca cualquiera para revelar su mensaje.
          </p>
        </header>

        <div className="sticky top-0 z-40 -mx-4 mb-12 bg-[#0b0718]/85 px-4 py-4 backdrop-blur-xl sm:-mx-6 sm:px-6 sm:py-5 lg:-mx-10 lg:px-10">
          <CardFilter
            selectedDeck={selectedDeck}
            onDeckChange={handleDeckChange}
            filtroPalo={filtroPalo}
            onPaloChange={(e) => setFiltroPalo(e.target.value)}
            cardsPerRow={cardsPerRow}
            onCardsPerRowChange={setCardsPerRow}
            busquedaNumeros={busquedaNumeros}
            onBusquedaNumerosChange={(e) => setBusquedaNumeros(e.target.value)}
            totalResults={cartasFiltradas.length}
          />
        </div>

        {cartasFiltradas.length > 0 ? (
          <CardGrid
            cards={cartasFiltradas}
            cardsPerRow={cardsPerRow}
            getCardImageUrl={(carta) => getCardImageUrl(carta, selectedDeck)}
            getCardTitle={getCardTitle}
            getCardKeyword={getCardKeyword}
            onCardClick={handleCardClick}
          />
        ) : (
          <div className="mx-auto max-w-lg py-20 text-center animate-fade-up">
            <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center text-3xl opacity-80">
              🔮
            </div>
            <h3 className="font-display text-3xl font-semibold tracking-wide text-violet-50">
              No se encontraron cartas
            </h3>
            <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-violet-200/55">
              Revisa los números ingresados o ajusta el filtro de palo para ver resultados.
            </p>
          </div>
        )}
      </div>

      <CardModal card={selectedCard} onClose={() => setSelectedCard(null)} />
    </div>
  );
};

export default CartasList;
