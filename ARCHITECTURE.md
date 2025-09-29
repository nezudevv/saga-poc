# Saga Workflow Designer - Scaled Vue Architecture

This document outlines the production-ready, scalable architecture implemented for the Saga Workflow Designer POC.

## 🏗️ Architecture Overview

The application follows Vue 3 Composition API best practices with a feature-based structure designed for team collaboration and maintainability.

```
src/
├── components/           # Reusable UI components
│   ├── workflow/        # Workflow-specific components
│   │   ├── WorkflowCanvas.vue
│   │   ├── WorkflowNode.vue
│   │   └── NodeConnector.vue
│   └── ui/              # Generic UI components
│       └── BaseButton.vue
├── composables/         # Reusable composition functions
│   ├── useWorkflowState.ts
│   ├── useNodeDragging.ts
│   └── useConnections.ts
├── types/               # TypeScript definitions
│   └── workflow.ts
└── utils/               # Pure utility functions
    ├── nodeCalculations.ts
    └── dragAndDrop.ts
```

## 🧩 Key Components

### **WorkflowCanvas.vue**
Main canvas component that orchestrates the workflow interface:
- Handles SVG connection rendering
- Manages drag & drop from toolbox
- Provides event delegation for node interactions
- Includes optional grid background

### **WorkflowNode.vue**
Individual node component with:
- Dynamic styling based on selection state
- Props-based configuration
- Event emission for interactions
- Connection point integration

### **NodeConnector.vue**
Specialized connection points:
- Input/output differentiation
- Visual hover states
- Event handling for connection creation

## 🔄 Composables (Business Logic)

### **useWorkflowState.ts**
Central state management:
```typescript
interface WorkflowState {
  nodes: WorkflowNode[];
  connections: NodeConnection[];
  selectedNode: WorkflowNode | null;
  clinics: Clinic[];
  selectedClinicId: string;
}
```

**Key Features:**
- Node CRUD operations
- Connection management
- Selection state
- JSON export functionality

### **useNodeDragging.ts**
Drag interaction logic:
- Click vs drag detection (3px threshold)
- Collision detection
- Connection state awareness
- Clean event handling

**Key Features:**
- Prevents dragging during connection mode
- Smart selection on click-without-drag
- Smooth drag experience with offset tracking

### **useConnections.ts**
Connection drawing logic:
- Bezier curve path calculation
- Preview line rendering
- Connection validation
- State synchronization

**Key Features:**
- Real-time preview paths
- Cancellation support
- Duplicate connection prevention

## 🛠️ Utilities

### **nodeCalculations.ts**
Pure mathematical functions:
- Distance calculations
- SVG path generation
- Collision detection
- Optimal positioning algorithms

**Key Functions:**
```typescript
calculateConnectionPath(startX, startY, endX, endY, curveOffset)
getNodeConnectionPoints(node)
findClosestNode(point, nodes)
calculateOptimalNodePosition(preferredPosition, existingNodes)
```

### **dragAndDrop.ts**
Drag & drop utilities:
- DataTransfer handling
- Event management
- Ghost image creation
- Validation helpers

## 🎯 Benefits of This Architecture

### **Scalability**
- **Feature Addition**: New node types require only updates to the node registry
- **New Panels**: Easy to add by creating new components and registering them
- **Plugin System**: Composables can be extended via provide/inject
- **Team Collaboration**: Clear separation allows multiple developers to work independently

### **Maintainability**
- **Single Responsibility**: Each file has one clear purpose
- **Type Safety**: Full TypeScript coverage prevents runtime errors
- **Testing**: Composables and utilities can be unit tested in isolation
- **Documentation**: Self-documenting through TypeScript interfaces

### **Developer Experience**
- **Hot Reloading**: Fast development iteration
- **IntelliSense**: Full autocomplete and error detection
- **Debugging**: Vue DevTools integration
- **Linting**: Consistent code quality

### **Performance**
- **Tree Shaking**: Unused code is eliminated in builds
- **Component Lazy Loading**: Large features can be loaded on demand
- **Reactive Efficiency**: Only necessary re-renders occur
- **Bundle Optimization**: Vite handles optimal bundling

## 🚀 Extension Points

### **Adding New Node Types**
1. Add to `availableNodes` array in `useWorkflowState.ts`
2. Update type definitions in `types/workflow.ts`
3. Add specific configuration UI in inspector panel

### **Custom Panels**
1. Create component in `components/panels/`
2. Add to main layout in `App.vue`
3. Connect to workflow state via composables

### **Advanced Features**
- **Undo/Redo**: Add to `useWorkflowState` with command pattern
- **Collaboration**: WebSocket integration in separate composable
- **Validation**: Schema validation utilities in `utils/`
- **Export Formats**: Additional export functions in workflow state
- **Templates**: Pre-built workflow templates system

## 📊 File Sizes & Performance

```
Build Output:
├── index.html           0.43 kB
├── assets/
│   ├── index.css        0.75 kB (gzipped: 0.36 kB)
│   └── index.js        79.44 kB (gzipped: 30.25 kB)
```

**Performance Characteristics:**
- **Initial Load**: ~31 kB gzipped
- **Runtime Memory**: Efficient reactive updates
- **Rendering**: 60fps smooth interactions
- **Bundle Analysis**: No duplicate dependencies

## 🎨 Styling Strategy

- **Tailwind CSS**: Utility-first approach for rapid development
- **Scoped Styles**: Component-specific styles when needed
- **Design System**: Consistent spacing, colors, and typography
- **Responsive**: Mobile-friendly design patterns

## 🧪 Testing Strategy

```typescript
// Example test structure
describe('useWorkflowState', () => {
  test('should add node correctly', () => {
    const { state, addNode } = useWorkflowState();
    const mockEvent = createMockMouseEvent();
    const mockNodeType = { type: 'start', name: 'Start', icon: '📞' };
    
    addNode(mockEvent, mockNodeType);
    
    expect(state.nodes).toHaveLength(1);
    expect(state.nodes[0].type).toBe('start');
  });
});
```

**Recommended Test Coverage:**
- **Composables**: 90%+ business logic coverage
- **Components**: Key interaction testing
- **Utils**: 100% pure function coverage
- **E2E**: Critical user workflows

## 🔮 Future Considerations

### **State Management Evolution**
- **Small Scale**: Current composables + provide/inject
- **Medium Scale**: Pinia stores for global state
- **Large Scale**: Micro-frontends with shared state

### **Component Library**
- Extract reusable components to separate package
- Storybook for component documentation
- Design token system for consistency

### **Backend Integration**
- API layer composables (`useApi`, `useAuth`)
- Real-time synchronization
- Offline support with service workers

---

This architecture provides a solid foundation for scaling the Saga Workflow Designer from a POC to a full production application while maintaining code quality and developer productivity.