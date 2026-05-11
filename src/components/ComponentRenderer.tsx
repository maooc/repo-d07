import React from 'react';
import { ComponentType, ComponentSpecificProps } from '../types';
import { CustomButton } from './CustomButton';
import { CustomLabel } from './CustomLabel';
import { CustomCard } from './CustomCard';

interface ComponentRendererProps {
  type: ComponentType;
  props: ComponentSpecificProps;
  disabled?: boolean;
  onClick?: () => void;
}

export const ComponentRenderer: React.FC<ComponentRendererProps> = ({
  type,
  props,
  disabled = false,
  onClick,
}) => {
  switch (type) {
    case 'button':
      return (
        <CustomButton
          {...(props as any)}
          disabled={disabled}
          onClick={onClick}
        />
      );
    case 'label':
      return (
        <CustomLabel
          {...(props as any)}
          disabled={disabled}
        />
      );
    case 'card':
      return (
        <CustomCard
          {...(props as any)}
          disabled={disabled}
          onClick={onClick}
        />
      );
    default:
      return null;
  }
};
