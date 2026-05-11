import React, { useState } from 'react';
import { Sidebar, Canvas, PropertyPanel } from './components';
import { useAppStore } from './store';

const App: React.FC = () => {
  const { resetAll, instances, variants } = useAppStore();
  const [isPropertyPanelVisible, setIsPropertyPanelVisible] = useState(false);

  const handleReset = () => {
    if (window.confirm('确定要重置所有数据吗？此操作将清空画布和变体。')) {
      resetAll();
    }
  };

  const togglePropertyPanel = () => {
    setIsPropertyPanelVisible(!isPropertyPanelVisible);
  };

  const closePropertyPanel = () => {
    setIsPropertyPanelVisible(false);
  };

  return (
    <div className="app-container">
      <Sidebar />
      
      <div className="main-content">
        <div className="toolbar">
          <div className="toolbar-title">
            组件实例与变体编辑器
          </div>
          <div className="toolbar-actions">
            <span className="toolbar-stats">
              实例: {instances.length} | 变体: {variants.length}
            </span>
            <button 
              className="property-panel-toggle" 
              onClick={togglePropertyPanel}
            >
              {isPropertyPanelVisible ? '隐藏属性' : '显示属性'}
            </button>
            <button className="toolbar-button danger" onClick={handleReset}>
              重置所有
            </button>
          </div>
        </div>
        
        <Canvas />
      </div>
      
      {isPropertyPanelVisible && (
        <div 
          className="property-panel-overlay" 
          onClick={closePropertyPanel}
        />
      )}
      
      <div className={isPropertyPanelVisible ? 'property-panel visible' : 'property-panel'}>
        <PropertyPanel />
      </div>
    </div>
  );
};

export default App;
