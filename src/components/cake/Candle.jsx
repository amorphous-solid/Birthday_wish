import React from 'react';

const CANDLE_HEIGHTS = [28, 36, 42, 34, 30];

const Candle = ({ isLit, index = 0 }) => {
  const height = CANDLE_HEIGHTS[index % CANDLE_HEIGHTS.length];

  return (
    <div className="candle" aria-hidden="true">
      <div
        className={`candle__flame${isLit ? '' : ' candle__flame--out'}`}
        style={{ animationDelay: `${(index % 4) * 0.12}s` }}
      />
      {!isLit && (
        <span
          className="candle__smoke"
          style={{ animationDelay: `${index * 0.08}s` }}
        />
      )}
      <div className="candle__body" style={{ height: `${height}px` }} />
    </div>
  );
};

export default Candle;
