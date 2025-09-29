import { reactive } from "vue";
import type {
  WorkflowState,
  Clinic,
  TriggerEvent,
  Workflow,
  WorkflowTemplate,
  WorkflowStep,
  StepType,
} from "@/types/workflow";
import {
  STEP_TYPES,
  TRIGGER_EVENTS,
  DEFAULT_STEP_CONFIGS,
} from "@/constants/workflow";

// Mock data for realistic demo
const mockClinics: Clinic[] = [
  {
    id: "clinic_1",
    name: "Downtown Medical Center",
    phone: "(555) 123-4567",
    email: "contact@downtownmed.com",
    voiceSettings: {
      voice: "sarah",
      speed: 1.0,
      tone: "professional",
    },
    analytics: {
      totalReferrals: 342,
      successfulContacts: 287,
      appointmentsScheduled: 201,
      averageResponseTime: 2.4,
      contactAttempts: 445,
      conversionRate: 0.7,
    },
  },
  {
    id: "clinic_2",
    name: "Northside Family Practice",
    phone: "(555) 987-6543",
    email: "hello@northsidefp.com",
    voiceSettings: {
      voice: "david",
      speed: 0.9,
      tone: "friendly",
    },
    analytics: {
      totalReferrals: 156,
      successfulContacts: 142,
      appointmentsScheduled: 98,
      averageResponseTime: 1.8,
      contactAttempts: 201,
      conversionRate: 0.69,
    },
  },
  {
    id: "clinic_3",
    name: "West End Specialty Clinic",
    phone: "(555) 456-7890",
    email: "admin@westendspecialty.com",
    voiceSettings: {
      voice: "emma",
      speed: 1.1,
      tone: "casual",
    },
    analytics: {
      totalReferrals: 89,
      successfulContacts: 76,
      appointmentsScheduled: 52,
      averageResponseTime: 3.1,
      contactAttempts: 134,
      conversionRate: 0.68,
    },
  },
];

const workflowTemplates: WorkflowTemplate[] = [
  {
    id: "referral_basic",
    name: "Basic Referral Outreach",
    description: "Simple call attempt with text backup for new referrals",
    category: "referral",
    estimatedTime: "2-4 hours",
    successRate: 0.72,
    steps: [],
  },
  {
    id: "referral_urgent",
    name: "Urgent Referral Protocol",
    description: "Immediate contact for high-priority referrals",
    category: "referral",
    estimatedTime: "15-30 minutes",
    successRate: 0.85,
    steps: [],
  },
  {
    id: "appointment_reminder_sequence",
    name: "Appointment Reminder Sequence",
    description: "24hr reminder with follow-up if needed",
    category: "reminder",
    estimatedTime: "1 day",
    successRate: 0.91,
    steps: [],
  },
];

export function useWorkflowState() {
  const state = reactive<WorkflowState>({
    clinics: mockClinics,
    selectedClinic: null,
    workflows: [],
    currentWorkflow: null,
    availableTriggers: TRIGGER_EVENTS,
    workflowTemplates,
    isEditMode: false,
  });

  // Clinic Management
  function selectClinic(clinicId: string): void {
    state.selectedClinic = state.clinics.find((c) => c.id === clinicId) || null;
    if (state.selectedClinic) {
      loadClinicWorkflows(clinicId);
    }
  }

  function loadClinicWorkflows(clinicId: string): void {
    // In real app, this would be an API call
    // For demo, create sample workflow if none exists
    const existingWorkflows = state.workflows.filter(
      (w) => w.clinicId === clinicId,
    );
    if (existingWorkflows.length === 0 && state.selectedClinic) {
      const triggerStepId = `step_trigger_${Date.now()}`;
      const delayStepId = `step_delay_${Date.now()}`;
      const callStepId = `step_call_${Date.now()}`;
      const textStepId = `step_text_${Date.now()}`;

      const sampleWorkflow: Workflow = {
        id: `workflow_${Date.now()}`,
        name: "New Referral Outreach",
        clinicId: clinicId,
        triggerEvent: TRIGGER_EVENTS[0],
        steps: [
          {
            id: triggerStepId,
            type: "trigger",
            position: { x: 100, y: 100 },
            config: {
              event: TRIGGER_EVENTS[0],
              conditions: {
                urgency: "medium",
              },
            },
            connections: [delayStepId],
          },
          {
            id: delayStepId,
            type: "delay",
            position: { x: 100, y: 250 },
            config: {
              ...DEFAULT_STEP_CONFIGS.delay,
              duration: 5,
              unit: "minutes",
            },
            connections: [callStepId],
          },
          {
            id: callStepId,
            type: "call",
            position: { x: 100, y: 400 },
            config: {
              ...DEFAULT_STEP_CONFIGS.call,
              script: `Hello {{patient.firstName}}, this is ${state.selectedClinic.name} calling about your referral to {{referral.specialty}}. We'd like to schedule your appointment. Please call us back at your convenience.`,
              voiceSettings: state.selectedClinic.voiceSettings,
              variables: [...DEFAULT_STEP_CONFIGS.call.variables],
            },
            connections: [textStepId],
          },
          {
            id: textStepId,
            type: "text",
            position: { x: 100, y: 550 },
            config: {
              ...DEFAULT_STEP_CONFIGS.text,
              message: `Hi {{patient.firstName}}, this is ${state.selectedClinic.name}. We called about your {{referral.specialty}} referral. Please call us at ${state.selectedClinic.phone} to schedule. Thanks!`,
              variables: [...DEFAULT_STEP_CONFIGS.text.variables],
              attachments: [...DEFAULT_STEP_CONFIGS.text.attachments],
            },
            connections: [],
          },
        ],
        isActive: false,
        createdAt: new Date().toISOString(),
        lastModified: new Date().toISOString(),
        analytics: {
          totalExecutions: 0,
          successfulCompletions: 0,
          averageExecutionTime: 0,
          stepPerformance: [],
        },
      };
      state.workflows.push(sampleWorkflow);
      state.currentWorkflow = sampleWorkflow;
    } else if (existingWorkflows.length > 0) {
      state.currentWorkflow = existingWorkflows[0];
    }
  }

  // Workflow Management
  function createNewWorkflow(
    clinicId: string,
    triggerEvent: TriggerEvent,
  ): Workflow {
    const workflow: Workflow = {
      id: `workflow_${Date.now()}`,
      name: `${triggerEvent.name} Flow`,
      clinicId,
      triggerEvent,
      steps: [
        {
          id: `step_trigger_${Date.now()}`,
          type: "trigger",
          position: { x: 100, y: 150 },
          config: {
            event: triggerEvent,
          },
          connections: [],
        },
      ],
      isActive: false,
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
    };

    state.workflows.push(workflow);
    state.currentWorkflow = workflow;
    return workflow;
  }

  function addWorkflowStep(
    stepType: StepType,
    position: { x: number; y: number },
  ): void {
    if (!state.currentWorkflow) return;

    const stepId = `step_${stepType.type}_${Date.now()}`;
    let config: any = {};

    // Set default configurations based on step type
    switch (stepType.type) {
      case "delay":
        config = DEFAULT_STEP_CONFIGS.delay;
        break;
      case "call":
        config = {
          ...DEFAULT_STEP_CONFIGS.call,
          voiceSettings: state.selectedClinic?.voiceSettings,
        };
        break;
      case "text":
        config = DEFAULT_STEP_CONFIGS.text;
        break;
    }

    const newStep: WorkflowStep = {
      id: stepId,
      type: stepType.type,
      position,
      config,
      connections: [],
    };

    state.currentWorkflow.steps.push(newStep);
    state.currentWorkflow.lastModified = new Date().toISOString();
  }

  function updateStepConfig(stepId: string, config: any): void {
    if (!state.currentWorkflow) return;

    const step = state.currentWorkflow.steps.find((s) => s.id === stepId);
    if (step) {
      step.config = { ...step.config, ...config };
      state.currentWorkflow.lastModified = new Date().toISOString();
    }
  }

  function connectSteps(fromStepId: string, toStepId: string): void {
    if (!state.currentWorkflow) return;

    const fromStep = state.currentWorkflow.steps.find(
      (s) => s.id === fromStepId,
    );
    if (fromStep && !fromStep.connections.includes(toStepId)) {
      fromStep.connections.push(toStepId);
      state.currentWorkflow.lastModified = new Date().toISOString();
    }
  }

  function removeStepConnection(fromStepId: string, toStepId: string): void {
    if (!state.currentWorkflow) return;

    const fromStep = state.currentWorkflow.steps.find(
      (s) => s.id === fromStepId,
    );
    if (fromStep) {
      fromStep.connections = fromStep.connections.filter(
        (id) => id !== toStepId,
      );
      state.currentWorkflow.lastModified = new Date().toISOString();
    }
  }

  function deleteWorkflowStep(stepId: string): void {
    if (!state.currentWorkflow) return;

    // Remove the step
    state.currentWorkflow.steps = state.currentWorkflow.steps.filter(
      (s) => s.id !== stepId,
    );

    // Remove any connections to this step
    state.currentWorkflow.steps.forEach((step) => {
      step.connections = step.connections.filter((id) => id !== stepId);
    });

    state.currentWorkflow.lastModified = new Date().toISOString();
  }

  function toggleWorkflowActive(): void {
    if (!state.currentWorkflow) return;

    state.currentWorkflow.isActive = !state.currentWorkflow.isActive;
    state.currentWorkflow.lastModified = new Date().toISOString();
  }

  function exportWorkflow(): void {
    if (!state.currentWorkflow) return;

    const exportData = {
      workflow: state.currentWorkflow,
      clinic: state.selectedClinic,
      exportedAt: new Date().toISOString(),
    };

    console.log("Exported workflow:", JSON.stringify(exportData, null, 2));
    alert("Workflow exported to console!");
  }

  function getStepType(type: string): StepType {
    return STEP_TYPES.find((t) => t.type === type) || STEP_TYPES[0];
  }

  return {
    state,
    availableStepTypes: STEP_TYPES,
    selectClinic,
    createNewWorkflow,
    addWorkflowStep,
    updateStepConfig,
    connectSteps,
    removeStepConnection,
    deleteWorkflowStep,
    toggleWorkflowActive,
    exportWorkflow,
    getStepType,
  };
}
