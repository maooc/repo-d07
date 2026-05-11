import React from 'react';
import { useAppStore } from '../store';
import { ComponentRenderer } from '../components';
import { getComponentTypeLabel } from '../utils';

export const Sidebar: React.FC = () => {
  const {
    componentDefinitions,
    variants,
    selectedVariantId,
    selectVariant,
    createInstance,
  } = useAppStore();

  const handleDragStart = (
    e: React.DragEvent,
    type: 'definition' | 'variant',
    id: string
  ) => {
    e.dataTransfer.setData('componentType', type);
    e.dataTransfer.setData('componentId', id);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleVariantClick = (variantId: string) => {
    selectVariant(variantId === selectedVariantId ? null : variantId);
  };

  const handleDoubleClickVariant = (variantId: string) => {
    const variant = variants.find(v => v.id === variantId);
    if (variant) {
      createInstance(variant.componentDefinitionId, variantId);
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">组件库</div>
      
      <div className="sidebar-section">
        <div className="sidebar-section-header">组件定义</div>
        <div className="component-library">
          {componentDefinitions.map((def) => (
            <div
              key={def.id}
              className="component-item"
              draggable
              onDragStart={(e) => handleDragStart(e, 'definition', def.id)}
            >
              <div className="component-item-label">{def.name}</div>
              <div className="component-preview-wrapper">
                <ComponentRenderer
                  type={def.type}
                  props={def.defaultProps}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      
      <div className="sidebar-section" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <div className="sidebar-section-header">组件变体</div>
        <div className="variant-list" style={{ flex: 1 }}>
          {variants.length === 0 ? (
            <div className="empty-state" style={{ padding: '20px' }}>
              <div className="empty-state-text">暂无变体</div>
              <div className="empty-state-hint" style={{ fontSize: '12px' }}>
                在画布上选择实例后保存为变体
              </div>
            </div>
          ) : (
            variants.map((variant) => (
              <div
                key={variant.id}
                className={`variant-item ${selectedVariantId === variant.id ? 'selected' : ''}`}
                draggable
                onDragStart={(e) => handleDragStart(e, 'variant', variant.id)}
                onClick={() => handleVariantClick(variant.id)}
                onDoubleClick={() => handleDoubleClickVariant(variant.id)}
              >
                <div className="variant-item-name">{variant.name}</div>
                <div className="variant-item-type">
                  {getComponentTypeLabel(variant.componentType)} · {variant.state}
                </div>
                <div className="component-preview-wrapper">
                  <ComponentRenderer
                    type={variant.componentType}
                    props={variant.props}
                  />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
