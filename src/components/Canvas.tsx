import React, { useState, useCallback } from 'react';
import { useAppStore } from '../store';
import { ComponentRenderer } from '../components';
import { getComponentTypeLabel } from '../utils';

export const Canvas: React.FC = () => {
  const {
    instances,
    selectedInstanceId,
    selectInstance,
    createInstance,
    getVariant,
  } = useAppStore();

  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const isInside =
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom;
    
    if (!isInside) {
      setIsDragOver(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const componentType = e.dataTransfer.getData('componentType');
    const componentId = e.dataTransfer.getData('componentId');

    if (!componentId) return;

    if (componentType === 'definition') {
      createInstance(componentId);
    } else if (componentType === 'variant') {
      const variant = getVariant(componentId);
      if (variant) {
        createInstance(variant.componentDefinitionId, componentId);
      }
    }
  }, [createInstance, getVariant]);

  const handleInstanceClick = (instanceId: string) => {
    selectInstance(instanceId === selectedInstanceId ? null : instanceId);
  };

  return (
    <div className="canvas-container">
      <div
        className={`canvas ${isDragOver ? 'drag-over' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {instances.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📦</div>
            <div className="empty-state-text">画布为空</div>
            <div className="empty-state-hint">
              从左侧组件库拖拽组件到这里开始编辑
            </div>
          </div>
        ) : (
          instances.map((instance) => {
            const variant = instance.variantId ? getVariant(instance.variantId) : null;
            
            return (
              <div
                key={instance.id}
                className={`instance-wrapper ${selectedInstanceId === instance.id ? 'selected' : ''}`}
                onClick={() => handleInstanceClick(instance.id)}
              >
                <div className={`instance-badge ${variant ? 'variant' : ''}`}>
                  {getComponentTypeLabel(instance.componentType)}
                  {variant ? ` · ${variant.name}` : ''}
                </div>
                <ComponentRenderer
                  type={instance.componentType}
                  props={instance.props}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
