export type ComponentType = 'button' | 'label' | 'card';

export type ComponentState = 'primary' | 'secondary' | 'disabled' | 'success' | 'warning' | 'error';

export interface BaseComponentProps {
  text: string;
  backgroundColor: string;
  textColor: string;
  width: string;
  height: string;
  fontSize: string;
  borderRadius: string;
}

export interface ButtonComponentProps extends BaseComponentProps {
  borderColor: string;
  borderWidth: string;
}

export interface LabelComponentProps extends BaseComponentProps {
  borderColor: string;
}

export interface CardComponentProps extends BaseComponentProps {
  title: string;
  content: string;
  borderColor: string;
  borderWidth: string;
  shadow: boolean;
}

export type ComponentSpecificProps = ButtonComponentProps | LabelComponentProps | CardComponentProps;

export interface ComponentDefinition {
  id: string;
  type: ComponentType;
  name: string;
  defaultProps: ComponentSpecificProps;
  createdAt: number;
}

export interface ComponentVariant {
  id: string;
  componentDefinitionId: string;
  componentType: ComponentType;
  name: string;
  state: ComponentState;
  props: ComponentSpecificProps;
  description?: string;
  createdAt: number;
  updatedAt: number;
}

export interface ComponentInstance {
  id: string;
  componentDefinitionId: string;
  componentType: ComponentType;
  variantId?: string;
  props: ComponentSpecificProps;
  overriddenProps: Partial<ComponentSpecificProps>;
  createdAt: number;
  updatedAt: number;
}

export interface VariantHistoryEntry {
  id: string;
  variantId: string;
  props: ComponentSpecificProps;
  timestamp: number;
}

export interface AppState {
  componentDefinitions: ComponentDefinition[];
  variants: ComponentVariant[];
  instances: ComponentInstance[];
  selectedInstanceId: string | null;
  selectedVariantId: string | null;
  variantHistories: Record<string, VariantHistoryEntry[]>;
}
