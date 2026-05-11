import React from 'react';
import { LabelComponentProps } from '../types';

interface CustomLabelProps extends LabelComponentProps {
  disabled?: boolean;
}

export const CustomLabel: React.FC<CustomLabelProps> = ({
  text,
  backgroundColor,
  textColor,
  width,
  height,
  fontSize,
  borderRadius,
  borderColor,
  disabled = false,
}) => {
  const style: React.CSSProperties = {
    backgroundColor,
    color: textColor,
    width,
    height,
    fontSize,
    borderRadius,
    borderColor,
    borderWidth: '1px',
    borderStyle: 'solid',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 8px',
    transition: 'all 0.2s ease',
    opacity: disabled ? 0.5 : 1,
  };

  return (
    <span style={style} className="custom-label">
      {text}
    </span>
  );
};
