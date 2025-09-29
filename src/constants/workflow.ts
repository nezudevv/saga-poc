import type {
  StepType,
  TriggerEvent,
  TemplateVariable,
} from "@/types/workflow";

/**
 * Available step types for workflow building
 */
export const STEP_TYPES: StepType[] = [
  {
    type: "trigger",
    name: "Trigger Event",
    icon: "🚀",
    description: "Starting point for the workflow",
    color: "bg-green-900 border-green-600 text-green-200",
  },
  {
    type: "delay",
    name: "Wait/Delay",
    icon: "⏳",
    description: "Wait for a specified amount of time",
    color: "bg-yellow-900 border-yellow-600 text-yellow-200",
  },
  {
    type: "call",
    name: "AI Phone Call",
    icon: "📞",
    description: "Make an AI-powered phone call",
    color: "bg-blue-900 border-blue-600 text-blue-200",
  },
  {
    type: "text",
    name: "Text Message",
    icon: "💬",
    description: "Send an automated text message",
    color: "bg-purple-900 border-purple-600 text-purple-200",
  },
];

/**
 * Available trigger events
 */
export const TRIGGER_EVENTS: TriggerEvent[] = [
  {
    id: "referral_entry",
    name: "New Referral Entry",
    description:
      "Triggers when a new patient referral is entered into the system",
    type: "referral_entry",
  },
  {
    id: "appointment_reminder",
    name: "Appointment Reminder",
    description: "Triggers 24 hours before scheduled appointment",
    type: "appointment_reminder",
  },
  {
    id: "follow_up",
    name: "Follow-up Required",
    description: "Triggers when patient needs follow-up contact",
    type: "follow_up",
  },
];

/**
 * Template variables available for scripts and messages
 */
export const TEMPLATE_VARIABLES: TemplateVariable[] = [
  {
    key: "clinic.name",
    label: "Clinic Name",
    example: "Downtown Medical Center",
    category: "clinic",
  },
  {
    key: "clinic.phone",
    label: "Clinic Phone",
    example: "(555) 123-4567",
    category: "clinic",
  },
  {
    key: "patient.firstName",
    label: "Patient First Name",
    example: "John",
    category: "patient",
  },
  {
    key: "patient.lastName",
    label: "Patient Last Name",
    example: "Smith",
    category: "patient",
  },
  {
    key: "referral.specialty",
    label: "Referral Specialty",
    example: "Cardiology",
    category: "appointment",
  },
  {
    key: "referral.urgency",
    label: "Referral Urgency",
    example: "High",
    category: "appointment",
  },
  {
    key: "system.currentDate",
    label: "Current Date",
    example: "March 15, 2024",
    category: "system",
  },
  {
    key: "system.currentTime",
    label: "Current Time",
    example: "2:30 PM",
    category: "system",
  },
];

/**
 * Default step configurations
 */
export const DEFAULT_STEP_CONFIGS = {
  delay: {
    duration: 30,
    unit: "minutes" as const,
    businessHoursOnly: true,
    skipWeekends: false,
  },
  call: {
    script:
      "Hello {{patient.firstName}}, this is {{clinic.name}} calling about your referral to {{referral.specialty}}.",
    maxAttempts: 3,
    retryDelay: 15,
    fallbackToText: true,
    variables: ["patient.firstName", "clinic.name", "referral.specialty"],
  },
  text: {
    message:
      "Hi {{patient.firstName}}, {{clinic.name}} here. We received your referral and will be calling to schedule your {{referral.specialty}} appointment.",
    variables: ["patient.firstName", "clinic.name", "referral.specialty"],
    attachments: [],
  },
} as const;

/**
 * Voice settings options
 */
export const VOICE_OPTIONS = {
  voices: ["sarah", "david", "emma", "michael", "rachel"] as const,
  tones: ["professional", "friendly", "casual"] as const,
  speeds: [0.8, 0.9, 1.0, 1.1, 1.2] as const,
} as const;

/**
 * Time unit options
 */
export const TIME_UNITS = ["minutes", "hours", "days"] as const;

/**
 * Application constants
 */
export const APP_CONFIG = {
  maxStepNameLength: 50,
  maxScriptLength: 500,
  maxMessageLength: 160,
  maxRetryAttempts: 5,
  minRetryDelay: 5,
  maxRetryDelay: 120,
} as const;
