import React from 'react';
import { CardComponentProps } from '../types';

interface CustomCardProps extends CardComponentProps {
  disabled?: boolean;
  onClick?: () => void;
}

export const CustomCard: React.FC<CustomCardProps> = ({
  backgroundColor,
  textColor,
  width,
  height,
  fontSize,
  borderRadius,
  title,
  content,
  borderColor,
  borderWidth,
  shadow,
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
    padding: '16px',
    boxShadow: shadow ? '0 2px 8px rgba(0, 0, 0, 0.1)' : 'none',
    transition: 'all 0.2s ease',
    opacity: disabled ? 0.5 : 1,
    cursor: onClick && !disabled ? 'pointer' : 'default',
    display: 'flex',
    flexDirection: 'column',
    boxSizing: 'border-box',
  };

  return (
    <div style={style} onClick={onClick} className="custom-card">
      <div className="custom-card-title" style={{ color: textColor }}>
        {title}
      </div>
      <div className="custom-card-content">{content}</div>
    </div>
  );
};
