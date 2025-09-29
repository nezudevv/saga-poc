export interface Clinic {
  id: string;
  name: string;
  phone: string;
  email: string;
  voiceSettings?: {
    voice: string;
    speed: number;
    tone: "professional" | "friendly" | "casual";
  };
  analytics?: ClinicAnalytics;
}

export interface ClinicAnalytics {
  totalReferrals: number;
  successfulContacts: number;
  appointmentsScheduled: number;
  averageResponseTime: number;
  contactAttempts: number;
  conversionRate: number;
}

export interface TriggerEvent {
  id: string;
  name: string;
  description: string;
  type: "referral_entry" | "appointment_reminder" | "follow_up";
}

export interface WorkflowStep {
  id: string;
  type: "delay" | "call" | "text" | "trigger";
  position: { x: number; y: number };
  config: DelayConfig | CallConfig | TextConfig | TriggerConfig;
  connections: string[]; // IDs of next steps
}

export interface TriggerConfig {
  event: TriggerEvent;
  conditions?: {
    patientType?: string;
    urgency?: "low" | "medium" | "high";
    timeOfDay?: string;
  };
}

export interface DelayConfig {
  duration: number;
  unit: "minutes" | "hours" | "days";
  businessHoursOnly?: boolean;
  skipWeekends?: boolean;
}

export interface CallConfig {
  script: string;
  maxAttempts: number;
  retryDelay: number;
  voiceSettings?: {
    voice?: string;
    speed?: number;
    tone?: "professional" | "friendly" | "casual";
  };
  fallbackToText: boolean;
  variables: string[]; // Available template variables like {{clinic.name}}
}

export interface TextConfig {
  message: string;
  sendTime?: string; // Business hours preference
  variables: string[]; // Available template variables
  attachments?: string[];
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: "referral" | "reminder" | "follow_up";
  steps: WorkflowStep[];
  estimatedTime: string;
  successRate?: number;
}

export interface Workflow {
  id: string;
  name: string;
  clinicId: string;
  triggerEvent: TriggerEvent;
  steps: WorkflowStep[];
  isActive: boolean;
  createdAt: string;
  lastModified: string;
  analytics?: WorkflowAnalytics;
}

export interface WorkflowAnalytics {
  totalExecutions: number;
  successfulCompletions: number;
  averageExecutionTime: number;
  stepPerformance: {
    stepId: string;
    successRate: number;
    averageTime: number;
    dropOffRate: number;
  }[];
  patientSatisfactionScore?: number;
}

export interface WorkflowState {
  clinics: Clinic[];
  selectedClinic: Clinic | null;
  workflows: Workflow[];
  currentWorkflow: Workflow | null;
  availableTriggers: TriggerEvent[];
  workflowTemplates: WorkflowTemplate[];
  isEditMode: boolean;
}

export interface StepConnection {
  id: string;
  fromStep: string;
  toStep: string;
  condition?: string; // For conditional routing
}

export interface NodePosition {
  x: number;
  y: number;
}

export interface DragInfo {
  isDragging: boolean;
  hasMoved: boolean;
  stepId: string | null;
  offsetX: number;
  offsetY: number;
  startX: number;
  startY: number;
}

export interface ConnectionState {
  isDrawing: boolean;
  fromStepId: string | null;
  previewPath: string | null;
}

export interface CanvasEvent {
  clientX: number;
  clientY: number;
  currentTarget: HTMLElement;
}

// Template Variables that can be used in scripts and messages
export interface TemplateVariable {
  key: string;
  label: string;
  example: string;
  category: "clinic" | "patient" | "appointment" | "system";
}

// Step Types that can be added to workflows
export interface StepType {
  type: "delay" | "call" | "text" | "trigger";
  name: string;
  icon: string;
  description: string;
  color: string;
}
