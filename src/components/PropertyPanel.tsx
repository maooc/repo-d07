import React, { useState, useMemo } from 'react';
import { useAppStore } from '../store';
import { ComponentState, ComponentSpecificProps } from '../types';
import { ComponentRenderer } from './ComponentRenderer';
import { ConfirmDialog } from './ConfirmDialog';
import { getStateLabel, getComponentTypeLabel, getVariantProps } from '../utils';

interface PropertyInputProps {
  label: string;
  value: string | number | boolean;
  onChange: (value: string | number | boolean) => void;
  type?: 'text' | 'color' | 'number' | 'select' | 'checkbox';
  options?: { label: string; value: string }[];
  disabled?: boolean;
}

const PropertyInput: React.FC<PropertyInputProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  options = [],
  disabled = false,
}) => {
  if (type === 'color') {
    return (
      <div className="property-row">
        <label className="property-label">{label}</label>
        <div className="color-input-wrapper">
          <input
            type="color"
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            className="color-input"
            disabled={disabled}
          />
          <input
            type="text"
            value={String(value)}
            onChange={(e) => onChange(e.target.value)}
            className="color-text-input"
            disabled={disabled}
          />
        </div>
      </div>
    );
  }

  if (type === 'select') {
    return (
      <div className="property-row">
        <label className="property-label">{label}</label>
        <select
          value={String(value)}
          onChange={(e) => onChange(e.target.value)}
          className="property-select"
          disabled={disabled}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  if (type === 'checkbox') {
    return (
      <div className="property-row">
        <label className="property-label">{label}</label>
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(e) => onChange(e.target.checked)}
            disabled={disabled}
            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
          />
          <span style={{ marginLeft: '8px', fontSize: '14px' }}>
            {value ? '是' : '否'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="property-row">
      <label className="property-label">{label}</label>
      <input
        type={type}
        value={String(value)}
        onChange={(e) => onChange(type === 'number' ? Number(e.target.value) : e.target.value)}
        className="property-input"
        disabled={disabled}
      />
    </div>
  );
};

export const PropertyPanel: React.FC = () => {
  const {
    selectedInstanceId,
    selectedVariantId,
    getInstance,
    getVariant,
    updateInstanceProps,
    deleteInstance,
    saveInstanceAsVariant,
    updateVariant,
    deleteVariant,
    linkInstanceToVariant,
    unlinkInstanceFromVariant,
    resetInstanceToVariantDefault,
    undoVariantUpdate,
    getVariantsForComponentType,
    getInstancesForVariant,
    variantHistories,
  } = useAppStore();

  const [showSaveVariantDialog, setShowSaveVariantDialog] = useState(false);
  const [showDeleteInstanceDialog, setShowDeleteInstanceDialog] = useState(false);
  const [showDeleteVariantDialog, setShowDeleteVariantDialog] = useState(false);
  const [showSyncInstancesDialog, setShowSyncInstancesDialog] = useState(false);

  const [newVariantName, setNewVariantName] = useState('');
  const [newVariantState, setNewVariantState] = useState<ComponentState>('primary');
  const [newVariantDescription, setNewVariantDescription] = useState('');
  const [pendingVariantUpdates, setPendingVariantUpdates] = useState<Partial<ComponentSpecificProps> | null>(null);

  const selectedInstance = selectedInstanceId ? getInstance(selectedInstanceId) : null;
  const selectedVariant = selectedVariantId ? getVariant(selectedVariantId) : null;

  const instanceVariants = useMemo(() => {
    if (selectedInstance) {
      return getVariantsForComponentType(selectedInstance.componentType);
    }
    return [];
  }, [selectedInstance, getVariantsForComponentType]);

  const variantInstances = useMemo(() => {
    if (selectedVariant) {
      return getInstancesForVariant(selectedVariant.id);
    }
    return [];
  }, [selectedVariant, getInstancesForVariant]);

  const variantHistory = selectedVariant ? variantHistories[selectedVariant.id] || [] : [];

  const handleInstancePropChange = (key: string, value: string | number | boolean) => {
    if (!selectedInstance) return;
    updateInstanceProps(selectedInstance.id, { [key]: value });
  };

  const handleVariantPropChange = (key: string, value: string | number | boolean) => {
    if (!selectedVariant) return;
    const updates: Partial<ComponentSpecificProps> = { [key]: value };
    
    if (variantInstances.length > 0) {
      setPendingVariantUpdates(updates);
      setShowSyncInstancesDialog(true);
    } else {
      updateVariant(selectedVariant.id, updates, false);
    }
  };

  const handleSyncInstances = (sync: boolean) => {
    if (!selectedVariant || !pendingVariantUpdates) return;
    updateVariant(selectedVariant.id, pendingVariantUpdates, sync);
    setPendingVariantUpdates(null);
    setShowSyncInstancesDialog(false);
  };

  const handleSaveAsVariant = () => {
    if (!selectedInstance || !newVariantName) return;
    saveInstanceAsVariant(selectedInstance.id, newVariantName, newVariantState, newVariantDescription);
    setShowSaveVariantDialog(false);
    setNewVariantName('');
    setNewVariantState('primary');
    setNewVariantDescription('');
  };

  const handleDeleteInstance = () => {
    if (!selectedInstance) return;
    deleteInstance(selectedInstance.id);
    setShowDeleteInstanceDialog(false);
  };

  const handleDeleteVariant = () => {
    if (!selectedVariant) return;
    deleteVariant(selectedVariant.id);
    setShowDeleteVariantDialog(false);
  };

  const handleLinkVariant = (variantId: string) => {
    if (!selectedInstance) return;
    if (variantId) {
      linkInstanceToVariant(selectedInstance.id, variantId);
    } else {
      unlinkInstanceFromVariant(selectedInstance.id);
    }
  };

  const handleResetInstance = () => {
    if (!selectedInstance) return;
    resetInstanceToVariantDefault(selectedInstance.id);
  };

  const handleUndoVariantUpdate = (historyEntryId: string) => {
    if (!selectedVariant) return;
    undoVariantUpdate(selectedVariant.id, historyEntryId);
  };

  const handleQuickStateChange = (state: ComponentState) => {
    if (selectedInstance) {
      const stateProps = getVariantProps(selectedInstance.componentType, state);
      updateInstanceProps(selectedInstance.id, stateProps as Partial<ComponentSpecificProps>);
    }
  };

  const stateOptions: { label: string; value: ComponentState }[] = [
    { label: '主要 (Primary)', value: 'primary' },
    { label: '次要 (Secondary)', value: 'secondary' },
    { label: '禁用 (Disabled)', value: 'disabled' },
    { label: '成功 (Success)', value: 'success' },
    { label: '警告 (Warning)', value: 'warning' },
    { label: '错误 (Error)', value: 'error' },
  ];

  const renderInstancePropertyEditor = () => {
    if (!selectedInstance) return null;

    const props = selectedInstance.props;
    const type = selectedInstance.componentType;
    const linkedVariant = selectedInstance.variantId ? getVariant(selectedInstance.variantId) : null;
    const hasOverrides = Object.keys(selectedInstance.overriddenProps).length > 0;

    return (
      <>
        <div className="instance-info">
          <div><strong>类型:</strong> {getComponentTypeLabel(type)}</div>
          <div><strong>ID:</strong> {selectedInstance.id.slice(0, 8)}...</div>
          {linkedVariant && (
            <div><strong>关联变体:</strong> {linkedVariant.name}</div>
          )}
          {hasOverrides && (
            <div style={{ color: '#ff9800', marginTop: '4px' }}>
              ⚠️ 已覆盖默认属性
            </div>
          )}
        </div>

        <div className="property-section">
          <div className="property-section-header">快速状态</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {stateOptions.map((state) => (
              <button
                key={state.value}
                onClick={() => handleQuickStateChange(state.value)}
                style={{
                  padding: '4px 8px',
                  fontSize: '12px',
                  border: '1px solid #e0e0e0',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  background: '#fafafa',
                }}
              >
                {state.label.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {type !== 'card' && (
          <div className="property-section">
            <div className="property-section-header">基本属性</div>
            <PropertyInput
              label="文本内容"
              value={(props as any).text || ''}
              onChange={(v) => handleInstancePropChange('text', v)}
            />
          </div>
        )}

        {type === 'card' && (
          <div className="property-section">
            <div className="property-section-header">卡片属性</div>
            <PropertyInput
              label="标题"
              value={(props as any).title || ''}
              onChange={(v) => handleInstancePropChange('title', v)}
            />
            <PropertyInput
              label="内容"
              value={(props as any).content || ''}
              onChange={(v) => handleInstancePropChange('content', v)}
            />
          </div>
        )}

        <div className="property-section">
          <div className="property-section-header">样式属性</div>
          <PropertyInput
            label="背景颜色"
            value={props.backgroundColor}
            onChange={(v) => handleInstancePropChange('backgroundColor', v)}
            type="color"
          />
          <PropertyInput
            label="文字颜色"
            value={props.textColor}
            onChange={(v) => handleInstancePropChange('textColor', v)}
            type="color"
          />
          {type !== 'card' && (
            <PropertyInput
              label="边框颜色"
              value={(props as any).borderColor || props.backgroundColor}
              onChange={(v) => handleInstancePropChange('borderColor', v)}
              type="color"
            />
          )}
          {type === 'button' && (
            <PropertyInput
              label="边框宽度"
              value={(props as any).borderWidth || '1px'}
              onChange={(v) => handleInstancePropChange('borderWidth', v)}
            />
          )}
          <PropertyInput
            label="字体大小"
            value={props.fontSize}
            onChange={(v) => handleInstancePropChange('fontSize', v)}
          />
          <PropertyInput
            label="圆角"
            value={props.borderRadius}
            onChange={(v) => handleInstancePropChange('borderRadius', v)}
          />
          <PropertyInput
            label="宽度"
            value={props.width}
            onChange={(v) => handleInstancePropChange('width', v)}
          />
          <PropertyInput
            label="高度"
            value={props.height}
            onChange={(v) => handleInstancePropChange('height', v)}
          />
          {type === 'card' && (
            <PropertyInput
              label="显示阴影"
              value={(props as any).shadow || false}
              onChange={(v) => handleInstancePropChange('shadow', v)}
              type="checkbox"
            />
          )}
        </div>

        <div className="property-section">
          <div className="property-section-header">变体关联</div>
          <PropertyInput
            label="关联变体"
            value={selectedInstance.variantId || ''}
            onChange={(v) => handleLinkVariant(String(v))}
            type="select"
            options={[
              { label: '无 (不关联)', value: '' },
              ...instanceVariants.map((v) => ({
                label: `${v.name} (${getStateLabel(v.state)})`,
                value: v.id,
              })),
            ]}
          />
          {linkedVariant && (
            <div style={{ marginTop: '12px' }}>
              <button
                className="action-button secondary"
                onClick={handleResetInstance}
                disabled={!hasOverrides}
              >
                重置为变体默认值
              </button>
            </div>
          )}
        </div>

        <div className="property-section">
          <div className="property-section-header">操作</div>
          <button
            className="action-button primary"
            onClick={() => setShowSaveVariantDialog(true)}
          >
            保存为新变体
          </button>
          <button
            className="action-button danger"
            onClick={() => setShowDeleteInstanceDialog(true)}
          >
            删除实例
          </button>
        </div>
      </>
    );
  };

  const renderVariantPropertyEditor = () => {
    if (!selectedVariant) return null;

    const props = selectedVariant.props;
    const type = selectedVariant.componentType;

    return (
      <>
        <div className="instance-info">
          <div><strong>变体名称:</strong> {selectedVariant.name}</div>
          <div><strong>组件类型:</strong> {getComponentTypeLabel(type)}</div>
          <div><strong>状态:</strong> {getStateLabel(selectedVariant.state)}</div>
          <div><strong>关联实例数:</strong> {variantInstances.length}</div>
          {selectedVariant.description && (
            <div><strong>描述:</strong> {selectedVariant.description}</div>
          )}
        </div>

        <div className="property-section">
          <div className="property-section-header">预览</div>
          <div style={{ padding: '12px', background: '#fafafa', borderRadius: '6px' }}>
            <ComponentRenderer type={type} props={props} />
          </div>
        </div>

        {type !== 'card' && (
          <div className="property-section">
            <div className="property-section-header">基本属性</div>
            <PropertyInput
              label="文本内容"
              value={(props as any).text || ''}
              onChange={(v) => handleVariantPropChange('text', v)}
            />
          </div>
        )}

        {type === 'card' && (
          <div className="property-section">
            <div className="property-section-header">卡片属性</div>
            <PropertyInput
              label="标题"
              value={(props as any).title || ''}
              onChange={(v) => handleVariantPropChange('title', v)}
            />
            <PropertyInput
              label="内容"
              value={(props as any).content || ''}
              onChange={(v) => handleVariantPropChange('content', v)}
            />
          </div>
        )}

        <div className="property-section">
          <div className="property-section-header">样式属性</div>
          <PropertyInput
            label="背景颜色"
            value={props.backgroundColor}
            onChange={(v) => handleVariantPropChange('backgroundColor', v)}
            type="color"
          />
          <PropertyInput
            label="文字颜色"
            value={props.textColor}
            onChange={(v) => handleVariantPropChange('textColor', v)}
            type="color"
          />
          {type !== 'card' && (
            <PropertyInput
              label="边框颜色"
              value={(props as any).borderColor || props.backgroundColor}
              onChange={(v) => handleVariantPropChange('borderColor', v)}
              type="color"
            />
          )}
          {type === 'button' && (
            <PropertyInput
              label="边框宽度"
              value={(props as any).borderWidth || '1px'}
              onChange={(v) => handleVariantPropChange('borderWidth', v)}
            />
          )}
          <PropertyInput
            label="字体大小"
            value={props.fontSize}
            onChange={(v) => handleVariantPropChange('fontSize', v)}
          />
          <PropertyInput
            label="圆角"
            value={props.borderRadius}
            onChange={(v) => handleVariantPropChange('borderRadius', v)}
          />
          <PropertyInput
            label="宽度"
            value={props.width}
            onChange={(v) => handleVariantPropChange('width', v)}
          />
          <PropertyInput
            label="高度"
            value={props.height}
            onChange={(v) => handleVariantPropChange('height', v)}
          />
          {type === 'card' && (
            <PropertyInput
              label="显示阴影"
              value={(props as any).shadow || false}
              onChange={(v) => handleVariantPropChange('shadow', v)}
              type="checkbox"
            />
          )}
        </div>

        {variantHistory.length > 1 && (
          <div className="property-section">
            <div className="property-section-header">历史记录</div>
            <div className="variant-history">
              {variantHistory.slice().reverse().map((entry, index) => (
                <div key={entry.id} className="variant-history-item">
                  <div>版本 {variantHistory.length - index}</div>
                  <div className="variant-history-item-time">
                    {new Date(entry.timestamp).toLocaleString('zh-CN')}
                  </div>
                  {index < variantHistory.length - 1 && (
                    <button
                      style={{
                        marginTop: '4px',
                        padding: '2px 8px',
                        fontSize: '11px',
                        border: '1px solid #e0e0e0',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        background: '#fafafa',
                      }}
                      onClick={() => handleUndoVariantUpdate(entry.id)}
                    >
                      恢复到此版本
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="property-section">
          <div className="property-section-header">操作</div>
          <button
            className="action-button danger"
            onClick={() => setShowDeleteVariantDialog(true)}
          >
            删除变体
          </button>
        </div>
      </>
    );
  };

  return (
    <>
      <div className="property-panel-header">
        {selectedInstance ? '实例属性' : selectedVariant ? '变体属性' : '属性面板'}
      </div>
      <div className="property-panel-content">
        {!selectedInstance && !selectedVariant && (
          <div className="empty-state">
            <div className="empty-state-icon">🎨</div>
            <div className="empty-state-text">选择组件</div>
            <div className="empty-state-hint">
              在画布上选择一个实例或在左侧选择一个变体来编辑属性
            </div>
          </div>
        )}

        {selectedInstance && renderInstancePropertyEditor()}
        {!selectedInstance && selectedVariant && renderVariantPropertyEditor()}
      </div>

      <ConfirmDialog
        isOpen={showSaveVariantDialog}
        title="保存为新变体"
        message="将当前实例的属性保存为一个新的组件变体。"
        onConfirm={handleSaveAsVariant}
        onCancel={() => setShowSaveVariantDialog(false)}
        confirmText="保存"
      />

      {showSaveVariantDialog && (
        <div style={{ position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', background: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 4px 20px rgba(0,0,0,0.15)', zIndex: 1001, width: '400px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>保存为新变体</h3>
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: '#555' }}>变体名称</label>
            <input
              type="text"
              value={newVariantName}
              onChange={(e) => setNewVariantName(e.target.value)}
              placeholder="例如: Primary Button"
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '14px' }}
            />
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: '#555' }}>状态类型</label>
            <select
              value={newVariantState}
              onChange={(e) => setNewVariantState(e.target.value as ComponentState)}
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '14px' }}
            >
              {stateOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', color: '#555' }}>描述 (可选)</label>
            <textarea
              value={newVariantDescription}
              onChange={(e) => setNewVariantDescription(e.target.value)}
              placeholder="添加变体描述..."
              style={{ width: '100%', padding: '8px 12px', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '14px', minHeight: '60px', resize: 'vertical' }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button
              onClick={() => setShowSaveVariantDialog(false)}
              style={{ padding: '8px 16px', border: '1px solid #e0e0e0', borderRadius: '4px', fontSize: '14px', cursor: 'pointer', background: '#fafafa' }}
            >
              取消
            </button>
            <button
              onClick={handleSaveAsVariant}
              disabled={!newVariantName}
              style={{ padding: '8px 16px', border: 'none', borderRadius: '4px', fontSize: '14px', cursor: 'pointer', background: '#1976d2', color: '#fff', opacity: newVariantName ? 1 : 0.5 }}
            >
              保存
            </button>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={showDeleteInstanceDialog}
        title="删除实例"
        message="确定要删除此组件实例吗？此操作无法撤销。"
        onConfirm={handleDeleteInstance}
        onCancel={() => setShowDeleteInstanceDialog(false)}
        confirmText="删除"
      />

      <ConfirmDialog
        isOpen={showDeleteVariantDialog}
        title="删除变体"
        message={`确定要删除此变体吗？${variantInstances.length > 0 ? `有 ${variantInstances.length} 个实例将取消与此变体的关联。` : ''}`}
        onConfirm={handleDeleteVariant}
        onCancel={() => setShowDeleteVariantDialog(false)}
        confirmText="删除"
      />

      <ConfirmDialog
        isOpen={showSyncInstancesDialog}
        title="同步关联实例"
        message={`此变体有 ${variantInstances.length} 个关联实例。是否同步更新这些实例的属性？（已覆盖的属性将被保留）`}
        onConfirm={() => handleSyncInstances(true)}
        onCancel={() => handleSyncInstances(false)}
        confirmText="同步更新"
      />
    </>
  );
};
