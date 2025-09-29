import { ref, computed } from "vue";
import type {
  Workflow,
  WorkflowStep,
  Clinic,
  DelayConfig,
  CallConfig,
  TextConfig,
  TriggerConfig,
} from "@/types/workflow";

export interface SimulationResult {
  stepId: string;
  stepType: string;
  stepName: string;
  status: "success" | "failure" | "no_response" | "pending" | "skipped";
  message: string;
  timestamp: Date;
  duration?: number; // in seconds
  attemptNumber?: number;
  details?: any;
}

export interface SimulationSession {
  id: string;
  workflowId: string;
  clinicId: string;
  startTime: Date;
  endTime?: Date;
  status: "running" | "completed" | "failed" | "cancelled";
  results: SimulationResult[];
  totalDuration: number;
  patientProfile: PatientProfile;
}

export interface PatientProfile {
  name: string;
  phone: string;
  preferredContactTime: "morning" | "afternoon" | "evening";
  responseRate: number; // 0-1, likelihood to answer calls/respond to texts
  urgencyLevel: "low" | "medium" | "high";
  specialty: string;
  hasVoicemail: boolean;
}

const PATIENT_PROFILES: PatientProfile[] = [
  {
    name: "Sarah Johnson",
    phone: "(555) 123-4567",
    preferredContactTime: "afternoon",
    responseRate: 0.8,
    urgencyLevel: "medium",
    specialty: "Cardiology",
    hasVoicemail: true,
  },
  {
    name: "Michael Chen",
    phone: "(555) 987-6543",
    preferredContactTime: "morning",
    responseRate: 0.6,
    urgencyLevel: "high",
    specialty: "Orthopedics",
    hasVoicemail: false,
  },
  {
    name: "Emily Rodriguez",
    phone: "(555) 456-7890",
    preferredContactTime: "evening",
    responseRate: 0.9,
    urgencyLevel: "low",
    specialty: "Dermatology",
    hasVoicemail: true,
  },
  {
    name: "David Thompson",
    phone: "(555) 321-9876",
    preferredContactTime: "afternoon",
    responseRate: 0.4,
    urgencyLevel: "medium",
    specialty: "Neurology",
    hasVoicemail: true,
  },
];

const ERROR_MESSAGES = {
  call: [
    "Patient phone number appears to be disconnected",
    "Call went straight to voicemail - no callback received",
    "Patient declined to schedule and requested no further contact",
    "Phone number is no longer in service",
    "Patient requested to speak with a human representative",
    "Call dropped due to poor connection quality",
    "Patient hung up immediately when call connected",
  ],
  text: [
    "Message delivery failed - invalid phone number",
    "Patient replied STOP to opt out of text messages",
    "Message blocked by carrier spam filters",
    "Patient phone does not support text messaging",
    "Auto-reply received: 'This number is no longer in use'",
    "Message delivery delayed - carrier network issues",
  ],
  delay: [
    "Delay interrupted - business hours restriction violated",
    "Weekend skip activated - extending delay until Monday",
    "System maintenance window - delaying execution",
  ],
};

export function useWorkflowSimulation() {
  const currentSimulation = ref<SimulationSession | null>(null);
  const isSimulating = ref(false);
  const simulationHistory = ref<SimulationSession[]>([]);

  const canSimulate = computed(() => {
    return !isSimulating.value;
  });

  function getRandomPatientProfile(): PatientProfile {
    return PATIENT_PROFILES[
      Math.floor(Math.random() * PATIENT_PROFILES.length)
    ];
  }

  function getRandomErrorMessage(stepType: string): string {
    const messages =
      ERROR_MESSAGES[stepType as keyof typeof ERROR_MESSAGES] || [];
    return (
      messages[Math.floor(Math.random() * messages.length)] ||
      "Unknown error occurred"
    );
  }

  function simulateStepOutcome(
    step: WorkflowStep,
    patient: PatientProfile,
    clinic: Clinic,
    attemptNumber: number = 1,
  ): {
    status: SimulationResult["status"];
    message: string;
    duration: number;
    details?: any;
  } {
    const baseResponseRate = patient.responseRate;
    const clinicPerformance = clinic.analytics?.conversionRate || 0.7;

    // Adjust response rate based on various factors
    let adjustedResponseRate = baseResponseRate * clinicPerformance;

    // Time of day factor (simplified)
    const currentHour = new Date().getHours();
    const isPreferredTime =
      (patient.preferredContactTime === "morning" &&
        currentHour >= 9 &&
        currentHour < 12) ||
      (patient.preferredContactTime === "afternoon" &&
        currentHour >= 12 &&
        currentHour < 17) ||
      (patient.preferredContactTime === "evening" &&
        currentHour >= 17 &&
        currentHour < 20);

    if (isPreferredTime) adjustedResponseRate *= 1.2;
    else adjustedResponseRate *= 0.8;

    // Urgency factor
    if (patient.urgencyLevel === "high") adjustedResponseRate *= 1.3;
    else if (patient.urgencyLevel === "low") adjustedResponseRate *= 0.9;

    // Attempt number factor (each retry reduces success rate)
    adjustedResponseRate *= Math.pow(0.7, attemptNumber - 1);

    const random = Math.random();

    switch (step.type) {
      case "trigger":
        return {
          status: "success",
          message: `Workflow triggered for ${patient.name} - ${patient.specialty} referral`,
          duration: 1,
          details: { patientProfile: patient },
        };

      case "delay":
        const delayConfig = step.config as DelayConfig;
        const delayMs = getDelayInMs(delayConfig);
        const delaySeconds = Math.round(delayMs / 1000);

        // Small chance of delay issues
        if (random < 0.05) {
          return {
            status: "failure",
            message: getRandomErrorMessage("delay"),
            duration: delaySeconds * 0.1,
          };
        }

        return {
          status: "success",
          message: `Delayed ${delayConfig.duration} ${delayConfig.unit}${delayConfig.businessHoursOnly ? " (business hours only)" : ""}`,
          duration: delaySeconds,
          details: {
            originalDelay: `${delayConfig.duration} ${delayConfig.unit}`,
            businessHoursOnly: delayConfig.businessHoursOnly,
            skipWeekends: delayConfig.skipWeekends,
          },
        };

      case "call":
        const callConfig = step.config as CallConfig;
        const callDuration = 45 + Math.random() * 90; // 45-135 seconds

        if (random < adjustedResponseRate) {
          // Success scenarios
          const successMessages = [
            `Call connected! ${patient.name} answered and appointment scheduled successfully`,
            `Spoke with ${patient.name} - confirmed appointment for next week`,
            `Call successful - patient provided preferred appointment times`,
            `Connected with ${patient.name} - referral information confirmed`,
          ];

          return {
            status: "success",
            message:
              successMessages[
                Math.floor(Math.random() * successMessages.length)
              ],
            duration: callDuration,
            details: {
              script: callConfig.script,
              voiceSettings: callConfig.voiceSettings,
              attemptNumber,
            },
          };
        } else if (random < adjustedResponseRate + 0.2) {
          // No response scenarios
          const noResponseMessages = [
            `No answer - ${patient.hasVoicemail ? "voicemail left" : "no voicemail available"}`,
            "Call went to voicemail - awaiting callback",
            "Phone rang but no answer - will retry per configuration",
            "Busy signal - patient may be on another call",
          ];

          return {
            status: "no_response",
            message:
              noResponseMessages[
                Math.floor(Math.random() * noResponseMessages.length)
              ],
            duration: patient.hasVoicemail ? 30 : 15,
            details: { attemptNumber, hasVoicemail: patient.hasVoicemail },
          };
        } else {
          // Failure scenarios
          return {
            status: "failure",
            message: getRandomErrorMessage("call"),
            duration: 10 + Math.random() * 20,
            details: { attemptNumber, errorType: "call_failure" },
          };
        }

      case "text":
        const textConfig = step.config as TextConfig;
        const textDuration = 2 + Math.random() * 5; // 2-7 seconds to send

        if (random < adjustedResponseRate * 1.1) {
          // Text has slightly higher success rate
          const successMessages = [
            `Text sent successfully! ${patient.name} replied: "Thank you, I'll call to schedule"`,
            `SMS delivered - patient confirmed receipt and interest`,
            `Text message sent - patient responded with preferred appointment times`,
            `Message delivered successfully - positive response received`,
          ];

          return {
            status: "success",
            message:
              successMessages[
                Math.floor(Math.random() * successMessages.length)
              ],
            duration: textDuration,
            details: {
              message: textConfig.message,
              patientResponse: true,
            },
          };
        } else if (random < adjustedResponseRate + 0.15) {
          return {
            status: "no_response",
            message: "Text message delivered but no response from patient yet",
            duration: textDuration,
            details: { delivered: true, responded: false },
          };
        } else {
          return {
            status: "failure",
            message: getRandomErrorMessage("text"),
            duration: textDuration,
            details: { errorType: "text_failure" },
          };
        }

      default:
        return {
          status: "failure",
          message: `Unknown step type: ${step.type}`,
          duration: 1,
        };
    }
  }

  function getDelayInMs(config: DelayConfig): number {
    const { duration, unit } = config;
    const multipliers = {
      minutes: 60 * 1000,
      hours: 60 * 60 * 1000,
      days: 24 * 60 * 60 * 1000,
    };
    return duration * multipliers[unit];
  }

  async function simulateWorkflow(
    workflow: Workflow,
    clinic: Clinic,
  ): Promise<void> {
    if (isSimulating.value) {
      throw new Error("Simulation already in progress");
    }

    isSimulating.value = true;
    const patient = getRandomPatientProfile();

    const session: SimulationSession = {
      id: `sim_${Date.now()}`,
      workflowId: workflow.id,
      clinicId: clinic.id,
      startTime: new Date(),
      status: "running",
      results: [],
      totalDuration: 0,
      patientProfile: patient,
    };

    currentSimulation.value = session;

    try {
      // Find the trigger step (starting point)
      const triggerStep = workflow.steps.find(
        (step) => step.type === "trigger",
      );
      if (!triggerStep) {
        throw new Error("No trigger step found in workflow");
      }

      // Execute steps in sequence starting from trigger
      await executeStepSequence(
        workflow.steps,
        triggerStep,
        patient,
        clinic,
        session,
      );

      session.status = "completed";
      session.endTime = new Date();
      session.totalDuration =
        session.endTime.getTime() - session.startTime.getTime();
    } catch (error) {
      session.status = "failed";
      session.endTime = new Date();
      session.results.push({
        stepId: "system",
        stepType: "error",
        stepName: "System Error",
        status: "failure",
        message:
          error instanceof Error ? error.message : "Unknown error occurred",
        timestamp: new Date(),
      });
    }

    simulationHistory.value.unshift(session);
    isSimulating.value = false;
  }

  async function executeStepSequence(
    allSteps: WorkflowStep[],
    currentStep: WorkflowStep,
    patient: PatientProfile,
    clinic: Clinic,
    session: SimulationSession,
    visited: Set<string> = new Set(),
  ): Promise<void> {
    // Prevent infinite loops
    if (visited.has(currentStep.id)) {
      session.results.push({
        stepId: currentStep.id,
        stepType: currentStep.type,
        stepName: `${currentStep.type.toUpperCase()} Step`,
        status: "skipped",
        message: "Step skipped to prevent infinite loop",
        timestamp: new Date(),
      });
      return;
    }

    visited.add(currentStep.id);

    // Handle retry logic for calls
    let attemptNumber = 1;
    let stepResult: {
      status: SimulationResult["status"];
      message: string;
      duration: number;
      details?: any;
    };

    do {
      stepResult = simulateStepOutcome(
        currentStep,
        patient,
        clinic,
        attemptNumber,
      );

      const result: SimulationResult = {
        stepId: currentStep.id,
        stepType: currentStep.type,
        stepName: `${currentStep.type.toUpperCase()} Step`,
        status: stepResult.status,
        message: stepResult.message,
        timestamp: new Date(),
        duration: stepResult.duration,
        attemptNumber: attemptNumber,
        details: stepResult.details,
      };

      session.results.push(result);

      // Simulate real-time delay (shorter for demo purposes)
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(stepResult.duration * 50, 1000)),
      );

      // Check retry conditions for calls
      if (currentStep.type === "call" && stepResult.status === "no_response") {
        const callConfig = currentStep.config as CallConfig;
        if (attemptNumber < callConfig.maxAttempts) {
          attemptNumber++;
          // Add retry delay
          await new Promise((resolve) =>
            setTimeout(resolve, Math.min(callConfig.retryDelay * 50, 500)),
          );
          continue;
        } else if (callConfig.fallbackToText) {
          // Fallback to text message
          const textResult = simulateStepOutcome(
            {
              ...currentStep,
              type: "text",
              config: {
                message: "Follow-up text message as fallback",
                variables: [],
              },
            },
            patient,
            clinic,
            1,
          );

          session.results.push({
            stepId: currentStep.id + "_fallback",
            stepType: "text",
            stepName: "TEXT Fallback",
            status: textResult.status,
            message: `Fallback to text: ${textResult.message}`,
            timestamp: new Date(),
            duration: textResult.duration,
            details: { ...textResult.details, isFallback: true },
          });
        }
      }

      break;
    } while (true);

    // For workflows without explicit connections, execute steps in order
    if (currentStep.connections.length === 0) {
      // Find the next step by position/order
      const currentIndex = allSteps.findIndex((s) => s.id === currentStep.id);
      if (currentIndex < allSteps.length - 1) {
        const nextStep = allSteps[currentIndex + 1];
        if (nextStep && !visited.has(nextStep.id)) {
          await executeStepSequence(
            allSteps,
            nextStep,
            patient,
            clinic,
            session,
            new Set(visited),
          );
        }
      }
    } else {
      // Execute connected steps
      for (const nextStepId of currentStep.connections) {
        const nextStep = allSteps.find((step) => step.id === nextStepId);
        if (nextStep && !visited.has(nextStep.id)) {
          await executeStepSequence(
            allSteps,
            nextStep,
            patient,
            clinic,
            session,
            new Set(visited),
          );
        }
      }
    }
  }

  function cancelSimulation(): void {
    if (currentSimulation.value && isSimulating.value) {
      currentSimulation.value.status = "cancelled";
      currentSimulation.value.endTime = new Date();
      isSimulating.value = false;
    }
  }

  function clearSimulationHistory(): void {
    simulationHistory.value = [];
  }

  return {
    currentSimulation,
    isSimulating,
    simulationHistory,
    canSimulate,
    simulateWorkflow,
    cancelSimulation,
    clearSimulationHistory,
  };
}
