import { v4 as uuidv4 } from 'uuid';
import {
  ComponentDefinition,
  ComponentType,
  ComponentSpecificProps,
  ButtonComponentProps,
  LabelComponentProps,
  CardComponentProps,
  ComponentState,
} from '../types';

export const generateId = (): string => uuidv4();

export const getDefaultButtonProps = (): ButtonComponentProps => ({
  text: '按钮',
  backgroundColor: '#1976d2',
  textColor: '#ffffff',
  width: 'auto',
  height: '40px',
  fontSize: '14px',
  borderRadius: '4px',
  borderColor: '#1976d2',
  borderWidth: '1px',
});

export const getDefaultLabelProps = (): LabelComponentProps => ({
  text: '标签',
  backgroundColor: '#e3f2fd',
  textColor: '#1976d2',
  width: 'auto',
  height: '24px',
  fontSize: '12px',
  borderRadius: '4px',
  borderColor: '#1976d2',
});

export const getDefaultCardProps = (): CardComponentProps => ({
  text: '',
  backgroundColor: '#ffffff',
  textColor: '#333333',
  width: '300px',
  height: '150px',
  fontSize: '14px',
  borderRadius: '8px',
  title: '卡片标题',
  content: '这是卡片的内容区域，可以放置一些描述性文字。',
  borderColor: '#e0e0e0',
  borderWidth: '1px',
  shadow: true,
});

export const getDefaultProps = (type: ComponentType): ComponentSpecificProps => {
  switch (type) {
    case 'button':
      return getDefaultButtonProps();
    case 'label':
      return getDefaultLabelProps();
    case 'card':
      return getDefaultCardProps();
    default:
      return getDefaultButtonProps();
  }
};

export const getVariantProps = (type: ComponentType, state: ComponentState): ComponentSpecificProps => {
  const baseProps = getDefaultProps(type);
  
  switch (state) {
    case 'primary':
      return {
        ...baseProps,
        backgroundColor: '#1976d2',
        textColor: '#ffffff',
        borderColor: type !== 'card' ? '#1976d2' : (baseProps as CardComponentProps).borderColor,
      } as ComponentSpecificProps;
      
    case 'secondary':
      return {
        ...baseProps,
        backgroundColor: '#f5f5f5',
        textColor: '#333333',
        borderColor: type !== 'card' ? '#e0e0e0' : (baseProps as CardComponentProps).borderColor,
      } as ComponentSpecificProps;
      
    case 'disabled':
      return {
        ...baseProps,
        backgroundColor: '#f5f5f5',
        textColor: '#9e9e9e',
        borderColor: type !== 'card' ? '#e0e0e0' : (baseProps as CardComponentProps).borderColor,
      } as ComponentSpecificProps;
      
    case 'success':
      return {
        ...baseProps,
        backgroundColor: '#4caf50',
        textColor: '#ffffff',
        borderColor: type !== 'card' ? '#4caf50' : (baseProps as CardComponentProps).borderColor,
      } as ComponentSpecificProps;
      
    case 'warning':
      return {
        ...baseProps,
        backgroundColor: '#ff9800',
        textColor: '#ffffff',
        borderColor: type !== 'card' ? '#ff9800' : (baseProps as CardComponentProps).borderColor,
      } as ComponentSpecificProps;
      
    case 'error':
      return {
        ...baseProps,
        backgroundColor: '#f44336',
        textColor: '#ffffff',
        borderColor: type !== 'card' ? '#f44336' : (baseProps as CardComponentProps).borderColor,
      } as ComponentSpecificProps;
      
    default:
      return baseProps;
  }
};

export const createDefaultComponentDefinitions = (): ComponentDefinition[] => [
  {
    id: generateId(),
    type: 'button',
    name: '按钮',
    defaultProps: getDefaultButtonProps(),
    createdAt: Date.now(),
  },
  {
    id: generateId(),
    type: 'label',
    name: '标签',
    defaultProps: getDefaultLabelProps(),
    createdAt: Date.now(),
  },
  {
    id: generateId(),
    type: 'card',
    name: '卡片',
    defaultProps: getDefaultCardProps(),
    createdAt: Date.now(),
  },
];

export const getStateLabel = (state: ComponentState): string => {
  const labels: Record<ComponentState, string> = {
    primary: '主要',
    secondary: '次要',
    disabled: '禁用',
    success: '成功',
    warning: '警告',
    error: '错误',
  };
  return labels[state];
};

export const getComponentTypeLabel = (type: ComponentType): string => {
  const labels: Record<ComponentType, string> = {
    button: '按钮',
    label: '标签',
    card: '卡片',
  };
  return labels[type];
};

export const mergePropsWithOverrides = (
  baseProps: ComponentSpecificProps,
  overrides: Partial<ComponentSpecificProps>
): ComponentSpecificProps => {
  return {
    ...baseProps,
    ...overrides,
  } as ComponentSpecificProps;
};
