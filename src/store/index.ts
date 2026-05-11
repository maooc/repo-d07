import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AppState,
  ComponentDefinition,
  ComponentVariant,
  ComponentInstance,
  ComponentSpecificProps,
  ComponentType,
  ComponentState,
  VariantHistoryEntry,
} from '../types';
import {
  generateId,
  mergePropsWithOverrides,
  createDefaultComponentDefinitions,
} from '../utils';

interface AppActions {
  createInstance: (definitionId: string, variantId?: string) => void;
  deleteInstance: (instanceId: string) => void;
  selectInstance: (instanceId: string | null) => void;
  updateInstanceProps: (instanceId: string, overrides: Partial<ComponentSpecificProps>) => void;
  saveInstanceAsVariant: (instanceId: string, name: string, state: ComponentState, description?: string) => void;
  
  createVariant: (
    definitionId: string,
    componentType: ComponentType,
    name: string,
    state: ComponentState,
    props: ComponentSpecificProps,
    description?: string
  ) => void;
  updateVariant: (variantId: string, props: Partial<ComponentSpecificProps>, syncInstances?: boolean) => void;
  deleteVariant: (variantId: string) => void;
  selectVariant: (variantId: string | null) => void;
  undoVariantUpdate: (variantId: string, historyEntryId: string) => void;
  
  linkInstanceToVariant: (instanceId: string, variantId: string) => void;
  unlinkInstanceFromVariant: (instanceId: string) => void;
  resetInstanceToVariantDefault: (instanceId: string) => void;
  
  getComponentDefinition: (id: string) => ComponentDefinition | undefined;
  getVariant: (id: string) => ComponentVariant | undefined;
  getInstance: (id: string) => ComponentInstance | undefined;
  getInstanceEffectiveProps: (instance: ComponentInstance) => ComponentSpecificProps;
  getVariantsForComponentType: (type: ComponentType) => ComponentVariant[];
  getInstancesForVariant: (variantId: string) => ComponentInstance[];
  
  resetAll: () => void;
}

const initialState: AppState = {
  componentDefinitions: createDefaultComponentDefinitions(),
  variants: [],
  instances: [],
  selectedInstanceId: null,
  selectedVariantId: null,
  variantHistories: {},
};

export const useAppStore = create<AppState & AppActions>()(
  persist(
    (set, get) => ({
      ...initialState,
      
      createInstance: (definitionId, variantId) => {
        const definition = get().componentDefinitions.find(d => d.id === definitionId);
        if (!definition) return;
        
        let props: ComponentSpecificProps;
        let overriddenProps: Partial<ComponentSpecificProps> = {};
        
        if (variantId) {
          const variant = get().variants.find(v => v.id === variantId);
          if (variant) {
            props = { ...variant.props };
            overriddenProps = {};
          } else {
            props = { ...definition.defaultProps };
          }
        } else {
          props = { ...definition.defaultProps };
        }
        
        const newInstance: ComponentInstance = {
          id: generateId(),
          componentDefinitionId: definitionId,
          componentType: definition.type,
          variantId,
          props,
          overriddenProps,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        set(state => ({
          instances: [...state.instances, newInstance],
          selectedInstanceId: newInstance.id,
        }));
      },
      
      deleteInstance: (instanceId) => {
        set(state => ({
          instances: state.instances.filter(i => i.id !== instanceId),
          selectedInstanceId: state.selectedInstanceId === instanceId ? null : state.selectedInstanceId,
        }));
      },
      
      selectInstance: (instanceId) => {
        set({ selectedInstanceId: instanceId, selectedVariantId: null });
      },
      
      updateInstanceProps: (instanceId, overrides) => {
        set(state => {
          const instance = state.instances.find(i => i.id === instanceId);
          if (!instance) return state;
          
          const newOverriddenProps = { ...instance.overriddenProps, ...overrides };
          
          let baseProps: ComponentSpecificProps;
          if (instance.variantId) {
            const variant = state.variants.find(v => v.id === instance.variantId);
            if (variant) {
              baseProps = { ...variant.props };
            } else {
              const definition = state.componentDefinitions.find(d => d.id === instance.componentDefinitionId);
              baseProps = definition ? { ...definition.defaultProps } : instance.props;
            }
          } else {
            const definition = state.componentDefinitions.find(d => d.id === instance.componentDefinitionId);
            baseProps = definition ? { ...definition.defaultProps } : instance.props;
          }
          
          const newProps = mergePropsWithOverrides(baseProps, newOverriddenProps);
          
          return {
            instances: state.instances.map(i =>
              i.id === instanceId
                ? {
                    ...i,
                    props: newProps,
                    overriddenProps: newOverriddenProps,
                    updatedAt: Date.now(),
                  }
                : i
            ),
          };
        });
      },
      
      saveInstanceAsVariant: (instanceId, name, stateName, description) => {
        const instance = get().instances.find(i => i.id === instanceId);
        if (!instance) return;
        
        const definition = get().componentDefinitions.find(d => d.id === instance.componentDefinitionId);
        if (!definition) return;
        
        const props = { ...instance.props };
        
        const newVariant: ComponentVariant = {
          id: generateId(),
          componentDefinitionId: definition.id,
          componentType: definition.type,
          name,
          state: stateName,
          props,
          description,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        const historyEntry: VariantHistoryEntry = {
          id: generateId(),
          variantId: newVariant.id,
          props,
          timestamp: Date.now(),
        };
        
        set(state => ({
          variants: [...state.variants, newVariant],
          variantHistories: {
            ...state.variantHistories,
            [newVariant.id]: [historyEntry],
          },
        }));
      },
      
      createVariant: (definitionId, componentType, name, state, props, description) => {
        const newVariant: ComponentVariant = {
          id: generateId(),
          componentDefinitionId: definitionId,
          componentType,
          name,
          state,
          props: { ...props },
          description,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        
        const historyEntry: VariantHistoryEntry = {
          id: generateId(),
          variantId: newVariant.id,
          props: { ...props },
          timestamp: Date.now(),
        };
        
        set(stateData => ({
          variants: [...stateData.variants, newVariant],
          variantHistories: {
            ...stateData.variantHistories,
            [newVariant.id]: [historyEntry],
          },
        }));
      },
      
      updateVariant: (variantId, propUpdates, syncInstances = false) => {
        const variant = get().variants.find(v => v.id === variantId);
        if (!variant) return;
        
        const newProps = { ...variant.props, ...propUpdates } as ComponentSpecificProps;
        
        const historyEntry: VariantHistoryEntry = {
          id: generateId(),
          variantId,
          props: newProps,
          timestamp: Date.now(),
        };
        
        set(state => {
          const newState = {
            variants: state.variants.map(v =>
              v.id === variantId
                ? { ...v, props: newProps, updatedAt: Date.now() }
                : v
            ),
            variantHistories: {
              ...state.variantHistories,
              [variantId]: [...(state.variantHistories[variantId] || []), historyEntry],
            },
          } as Partial<AppState>;
          
          if (syncInstances) {
            newState.instances = state.instances.map(i => {
              if (i.variantId === variantId) {
                const newInstanceProps = mergePropsWithOverrides(newProps, i.overriddenProps);
                return {
                  ...i,
                  props: newInstanceProps,
                  updatedAt: Date.now(),
                };
              }
              return i;
            });
          }
          
          return newState;
        });
      },
      
      deleteVariant: (variantId) => {
        set(state => {
          const { [variantId]: _, ...remainingHistories } = state.variantHistories;
          
          return {
            variants: state.variants.filter(v => v.id !== variantId),
            variantHistories: remainingHistories,
            selectedVariantId: state.selectedVariantId === variantId ? null : state.selectedVariantId,
            instances: state.instances.map(i =>
              i.variantId === variantId
                ? { ...i, variantId: undefined, updatedAt: Date.now() }
                : i
            ),
          };
        });
      },
      
      selectVariant: (variantId) => {
        set({ selectedVariantId: variantId, selectedInstanceId: null });
      },
      
      undoVariantUpdate: (variantId, historyEntryId) => {
        const histories = get().variantHistories[variantId];
        if (!histories) return;
        
        const historyEntry = histories.find(h => h.id === historyEntryId);
        if (!historyEntry) return;
        
        set(state => ({
          variants: state.variants.map(v =>
            v.id === variantId
              ? { ...v, props: historyEntry.props, updatedAt: Date.now() }
              : v
          ),
        }));
      },
      
      linkInstanceToVariant: (instanceId, variantId) => {
        const variant = get().variants.find(v => v.id === variantId);
        if (!variant) return;
        
        set(state => ({
          instances: state.instances.map(i =>
            i.id === instanceId
              ? {
                  ...i,
                  variantId,
                  props: mergePropsWithOverrides(variant.props, i.overriddenProps),
                  updatedAt: Date.now(),
                }
              : i
          ),
        }));
      },
      
      unlinkInstanceFromVariant: (instanceId) => {
        const instance = get().instances.find(i => i.id === instanceId);
        if (!instance) return;
        
        const definition = get().componentDefinitions.find(d => d.id === instance.componentDefinitionId);
        if (!definition) return;
        
        set(state => ({
          instances: state.instances.map(i =>
            i.id === instanceId
              ? {
                  ...i,
                  variantId: undefined,
                  props: mergePropsWithOverrides(definition.defaultProps, i.overriddenProps),
                  updatedAt: Date.now(),
                }
              : i
          ),
        }));
      },
      
      resetInstanceToVariantDefault: (instanceId) => {
        const instance = get().instances.find(i => i.id === instanceId);
        if (!instance) return;
        
        let baseProps: ComponentSpecificProps;
        
        if (instance.variantId) {
          const variant = get().variants.find(v => v.id === instance.variantId);
          if (variant) {
            baseProps = { ...variant.props };
          } else {
            const definition = get().componentDefinitions.find(d => d.id === instance.componentDefinitionId);
            baseProps = definition ? { ...definition.defaultProps } : instance.props;
          }
        } else {
          const definition = get().componentDefinitions.find(d => d.id === instance.componentDefinitionId);
          baseProps = definition ? { ...definition.defaultProps } : instance.props;
        }
        
        set(state => ({
          instances: state.instances.map(i =>
            i.id === instanceId
              ? {
                  ...i,
                  props: { ...baseProps },
                  overriddenProps: {},
                  updatedAt: Date.now(),
                }
              : i
          ),
        }));
      },
      
      getComponentDefinition: (id) => {
        return get().componentDefinitions.find(d => d.id === id);
      },
      
      getVariant: (id) => {
        return get().variants.find(v => v.id === id);
      },
      
      getInstance: (id) => {
        return get().instances.find(i => i.id === id);
      },
      
      getInstanceEffectiveProps: (instance) => {
        return instance.props;
      },
      
      getVariantsForComponentType: (type) => {
        return get().variants.filter(v => v.componentType === type);
      },
      
      getInstancesForVariant: (variantId) => {
        return get().instances.filter(i => i.variantId === variantId);
      },
      
      resetAll: () => {
        set(initialState);
      },
    }),
    {
      name: 'component-editor-storage',
      partialize: (state) => ({
        componentDefinitions: state.componentDefinitions,
        variants: state.variants,
        instances: state.instances,
        variantHistories: state.variantHistories,
      }),
    }
  )
);
