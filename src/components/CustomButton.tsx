import React from 'react';
import { ButtonComponentProps } from '../types';

interface CustomButtonProps extends ButtonComponentProps {
  disabled?: boolean;
  onClick?: () => void;
}

export const CustomButton: React.FC<CustomButtonProps> = ({
  text,
  backgroundColor,
  textColor,
  width,
  height,
  fontSize,
  borderRadius,
  borderColor,
  borderWidth,
  disabled = false,
  onClick,
}) => {
  const style: React.CSSProperties = {
    backgroundColor,
    color: textColor,
    width,
    height,
    fontSize,
    borderRadius,
    borderColor,
    borderWidth,
    borderStyle: 'solid',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: disabled ? 'not-allowed' : 'pointer',
    padding: '0 16px',
    transition: 'all 0.2s ease',
    opacity: disabled ? 0.5 : 1,
  };

  return (
    <button
      style={style}
      disabled={disabled}
      onClick={onClick}
      className="custom-button"
    >
      {text}
    </button>
  );
};
