import React from 'react';
import Card from '../../atoms/Card/Card';

const CardGrid = ({
  cards = [],
  cardsPerRow = 7,
  getCardImageUrl,
  getCardTitle,
  getCardKeyword,
  onCardClick,
  className = '',
}) => {
  const gridClasses = {
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5',
    6: 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-6',
    7: 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7',
    8: 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8',
  };

  return (
    <div
      className={`grid ${
        gridClasses[cardsPerRow] || gridClasses[5]
      } gap-4 sm:gap-5 lg:gap-6 ${className}`}
    >
      {cards.map((card, index) => (
        <Card
          key={`${card.numero}-${card.orientacion || 'd'}-${index}`}
          index={index}
          title={getCardTitle(card)}
          imageUrl={getCardImageUrl(card)}
          keyword={getCardKeyword(card, card.orientacion || 'd')}
          orientation={card.orientacion || 'd'}
          onClick={() => onCardClick(card)}
        />
      ))}
    </div>
  );
};

export default CardGrid;
