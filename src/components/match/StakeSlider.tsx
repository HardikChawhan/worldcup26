import React, { useState } from 'react';
import { MIN_STAKE, formatCurrencyFull } from '@/utils/currency';

interface StakeSliderProps {
  value: number;
  onChange: (val: number) => void;
  max: number;
}

export const StakeSlider: React.FC<StakeSliderProps> = ({ value, onChange, max }) => {
  const [inputValue, setInputValue] = useState(value.toString());

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    onChange(val);
    setInputValue(val.toString());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleInputBlur = () => {
    let val = parseInt(inputValue, 10);
    if (isNaN(val)) val = MIN_STAKE;
    if (val < MIN_STAKE) val = MIN_STAKE;
    if (val > max) val = max;
    onChange(val);
    setInputValue(val.toString());
  };

  return (
    <div className="space-y-4 w-full">
      <div className="flex justify-between items-center text-sm">
        <span className="text-text-secondary">Stake Amount</span>
        <span className="text-text-muted">Balance: {formatCurrencyFull(max)}</span>
      </div>
      
      <div className="flex items-center gap-4">
        <input
          type="range"
          min={MIN_STAKE}
          max={Math.max(MIN_STAKE, max)}
          step={500}
          value={value}
          onChange={handleSliderChange}
          className="flex-1 accent-gold h-2 bg-navy-deep rounded-lg appearance-none cursor-pointer"
        />
        <div className="relative w-32">
          <span className="absolute left-3 top-2 text-text-muted">₹</span>
          <input
            type="number"
            min={MIN_STAKE}
            max={max}
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            className="w-full bg-navy-deep border border-border-glass rounded-lg py-2 pl-7 pr-3 text-text-primary focus:outline-none focus:border-gold"
          />
        </div>
      </div>
    </div>
  );
};
