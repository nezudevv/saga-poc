<script setup lang="ts">
import { ref, computed, watch } from "vue";
import { useWorkflowState } from "@/composables/useWorkflowState";
import { useWorkflowSimulation } from "@/composables/useWorkflowSimulation";
import ClinicSelector from "@/components/clinic/ClinicSelector.vue";
import AnalyticsPanel from "@/components/clinic/AnalyticsPanel.vue";
import WorkflowCreator from "@/components/workflow/WorkflowCreator.vue";
import StepToolbox from "@/components/workflow/StepToolbox.vue";
import WorkflowStep from "@/components/workflow/WorkflowStep.vue";
import StepConfigurator from "@/components/workflow/StepConfigurator.vue";
import SimulationResults from "@/components/workflow/SimulationResults.vue";
import type { WorkflowStep as WorkflowStepType } from "@/types/workflow";

const {
    state,
    availableStepTypes,
    selectClinic,
    createNewWorkflow,
    addWorkflowStep,
    updateStepConfig,
    deleteWorkflowStep,
    exportWorkflow,
    getStepType,
} = useWorkflowState();

// Simulation composable
const {
    currentSimulation,
    isSimulating,
    canSimulate,
    simulateWorkflow,
    cancelSimulation,
} = useWorkflowSimulation();

// Component state
const selectedStepId = ref<string | null>(null);
const showAnalytics = ref(false);
const showSimulationResults = ref(false);

// Computed properties
const selectedStep = computed((): WorkflowStepType | null => {
    if (!state.currentWorkflow || !selectedStepId.value) return null;
    return (
        state.currentWorkflow.steps.find(
            (s) => s.id === selectedStepId.value,
        ) || null
    );
});

// Event handlers
function handleClinicSelect(clinicId: string) {
    selectClinic(clinicId);
    selectedStepId.value = null; // Clear selection when switching clinics
}

function handleCreateWorkflow(triggerEventId: string) {
    if (!state.selectedClinic) return;

    const triggerEvent = state.availableTriggers.find(
        (t) => t.id === triggerEventId,
    );
    if (triggerEvent) {
        createNewWorkflow(state.selectedClinic.id, triggerEvent);
        selectedStepId.value = null;
    }
}

function handleAddStep(stepType: string) {
    const type = availableStepTypes.find((t) => t.type === stepType);
    if (type && state.currentWorkflow) {
        // Position new steps in a simple flow
        const lastStep =
            state.currentWorkflow.steps[state.currentWorkflow.steps.length - 1];
        const position = {
            x: 100,
            y: lastStep ? lastStep.position.y + 150 : 300,
        };
        addWorkflowStep(type, position);
    }
}

function handleStepSelect(stepId: string) {
    selectedStepId.value = stepId;
}

function handleDeleteStep(stepId: string) {
    deleteWorkflowStep(stepId);
    if (selectedStepId.value === stepId) {
        selectedStepId.value = null;
    }
}

function handleStepConfigUpdate(config: any) {
    if (selectedStepId.value) {
        updateStepConfig(selectedStepId.value, config);
    }
}

function toggleAnalytics() {
    showAnalytics.value = !showAnalytics.value;
}

async function handleSimulateWorkflow() {
    if (!state.currentWorkflow || !state.selectedClinic || !canSimulate.value)
        return;

    console.log("Starting workflow simulation...");

    try {
        // Start simulation
        const simulationPromise = simulateWorkflow(
            state.currentWorkflow,
            state.selectedClinic,
        );

        // Auto-show results modal after 2 seconds
        setTimeout(() => {
            console.log("Auto-showing simulation results modal");
            showSimulationResults.value = true;
        }, 2000);

        // Wait for simulation to complete
        await simulationPromise;
        console.log("Simulation completed, showing results");

        // Ensure modal is shown after completion
        showSimulationResults.value = true;
    } catch (error) {
        console.error("Simulation failed:", error);
        showSimulationResults.value = true; // Show results even on error
        alert(
            "Simulation failed: " +
                (error instanceof Error ? error.message : "Unknown error"),
        );
    }
}

function handleCancelSimulation() {
    cancelSimulation();
}

function handleCloseSimulationResults() {
    showSimulationResults.value = false;
}

// Watch for modal state changes to manage body scroll
watch(showSimulationResults, (isVisible) => {
    if (isVisible) {
        document.body.classList.add("modal-open");
    } else {
        document.body.classList.remove("modal-open");
    }
});
</script>

<template>
    <div class="flex flex-col h-screen w-full bg-slate-900 antialiased">
        <!-- Header -->
        <header
            class="h-16 bg-slate-800 border-b border-slate-700 flex items-center justify-between px-6 z-30 shrink-0 header-shadow"
        >
            <div class="flex items-center gap-3">
                <div
                    class="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm"
                >
                    S
                </div>
                <h1 class="text-lg font-bold text-slate-100">
                    Saga Workflow Designer
                </h1>
                <span
                    class="bg-slate-700 text-slate-300 text-xs font-semibold px-2 py-0.5 rounded-full"
                >
                    Saga POC
                </span>
            </div>

            <div class="flex items-center gap-4">
                <button
                    @click="toggleAnalytics"
                    :class="[
                        'px-3 py-2 text-sm font-medium rounded-md transition-colors',
                        showAnalytics
                            ? 'bg-blue-600 text-blue-100'
                            : 'text-slate-300 hover:text-slate-100',
                    ]"
                >
                    📊 Analytics
                </button>

                <!-- Simulation Button -->
                <button
                    v-if="state.currentWorkflow && state.selectedClinic"
                    @click="
                        isSimulating
                            ? handleCancelSimulation()
                            : handleSimulateWorkflow()
                    "
                    :disabled="!canSimulate && !isSimulating"
                    :class="[
                        'px-4 py-2 text-sm font-semibold rounded-md transition-colors',
                        isSimulating
                            ? 'bg-red-600 hover:bg-red-700 text-red-100'
                            : 'bg-green-600 hover:bg-green-700 text-green-100',
                        !canSimulate && !isSimulating
                            ? 'opacity-50 cursor-not-allowed'
                            : '',
                    ]"
                >
                    {{
                        isSimulating
                            ? "🛑 Stop Simulation"
                            : "▶️ Simulate Workflow"
                    }}
                </button>

                <!-- Show Results Button -->
                <button
                    v-if="currentSimulation && !isSimulating"
                    @click="showSimulationResults = true"
                    class="px-3 py-2 text-sm font-medium text-blue-300 hover:text-blue-100 bg-blue-600/20 hover:bg-blue-600/30 rounded-md transition-colors"
                >
                    📋 View Results
                </button>

                <button
                    @click="exportWorkflow"
                    :disabled="!state.currentWorkflow"
                    class="px-4 py-2 text-sm font-semibold text-slate-200 bg-slate-700 border border-slate-600 rounded-md hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    Export Workflow
                </button>
            </div>
        </header>

        <!-- Main Content -->
        <div class="flex flex-1">
            <!-- Left Sidebar -->
            <aside
                class="w-80 bg-slate-800 border-r border-slate-700 flex flex-col sidebar-shadow-left"
            >
                <!-- Clinic Selection -->
                <ClinicSelector
                    :clinics="state.clinics"
                    :selected-clinic="state.selectedClinic"
                    @selectClinic="handleClinicSelect"
                />

                <!-- Analytics Panel -->
                <AnalyticsPanel
                    :analytics="state.selectedClinic?.analytics"
                    :is-visible="showAnalytics"
                />

                <!-- Workflow Creator -->
                <WorkflowCreator
                    v-if="!showAnalytics && !state.currentWorkflow"
                    :triggers="state.availableTriggers"
                    :selected-clinic="state.selectedClinic"
                    @createWorkflow="handleCreateWorkflow"
                />

                <!-- Step Toolbox -->
                <StepToolbox
                    v-if="!showAnalytics && state.currentWorkflow"
                    :available-step-types="availableStepTypes"
                    :current-workflow="state.currentWorkflow"
                    @addStep="handleAddStep"
                />
            </aside>

            <!-- Main Canvas -->
            <main class="flex-1 relative overflow-hidden canvas-gradient">
                <!-- Empty State: No Clinic -->
                <div
                    v-if="!state.selectedClinic"
                    class="flex items-center justify-center h-full"
                >
                    <div class="text-center">
                        <div class="text-6xl mb-4">🏥</div>
                        <h2 class="text-xl font-bold text-slate-100 mb-2">
                            Select a Clinic
                        </h2>
                        <p class="text-slate-400">
                            Choose a clinic from the sidebar to start building
                            workflows
                        </p>
                    </div>
                </div>

                <!-- Empty State: No Workflow -->
                <div
                    v-else-if="!state.currentWorkflow"
                    class="flex items-center justify-center h-full"
                >
                    <div class="text-center">
                        <div class="text-6xl mb-4">🚀</div>
                        <h2 class="text-xl font-bold text-slate-100 mb-2">
                            Create Your First Workflow
                        </h2>
                        <p class="text-slate-400">
                            Select a trigger event from the sidebar to get
                            started
                        </p>
                    </div>
                </div>

                <!-- Workflow Steps Display -->
                <div v-else class="p-6 h-full overflow-y-auto">
                    <div class="mb-6">
                        <div class="flex items-center justify-between mb-2">
                            <h2 class="text-lg font-bold text-slate-100">
                                {{ state.currentWorkflow.name }}
                            </h2>
                            <div class="flex items-center gap-2">
                                <span
                                    :class="[
                                        'px-2 py-1 rounded-full text-xs font-medium',
                                        state.currentWorkflow.isActive
                                            ? 'bg-green-600 text-green-100'
                                            : 'bg-slate-700 text-slate-300',
                                    ]"
                                >
                                    {{
                                        state.currentWorkflow.isActive
                                            ? "Active"
                                            : "Draft"
                                    }}
                                </span>
                            </div>
                        </div>
                        <p class="text-sm text-slate-400">
                            Clinic: {{ state.selectedClinic.name }}
                        </p>
                    </div>

                    <!-- Workflow Steps -->
                    <div class="space-y-4">
                        <WorkflowStep
                            v-for="(step, index) in state.currentWorkflow.steps"
                            :key="step.id"
                            :step="step"
                            :step-index="index"
                            :step-type="getStepType(step.type)"
                            :is-selected="selectedStepId === step.id"
                            :show-connection="
                                index < state.currentWorkflow.steps.length - 1
                            "
                            class="node-card-enhanced"
                            @selectStep="handleStepSelect"
                            @deleteStep="handleDeleteStep"
                        />
                    </div>
                </div>
            </main>

            <!-- Right Panel: Step Configuration -->
            <StepConfigurator
                :selected-step="selectedStep"
                @updateStepConfig="handleStepConfigUpdate"
                class="sidebar-shadow-right"
            />
        </div>

        <!-- Simulation Results Modal -->
        <SimulationResults
            :simulation="currentSimulation"
            :is-visible="showSimulationResults"
            @close="handleCloseSimulationResults"
        />

        <!-- Simulation In Progress Overlay -->
        <div
            v-if="isSimulating"
            class="fixed bottom-6 right-6 bg-slate-800 border border-slate-600 rounded-lg p-4 shadow-xl z-40 animate-pulse"
        >
            <div class="flex items-center gap-3">
                <div
                    class="animate-spin w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full"
                ></div>
                <div>
                    <div class="text-sm font-medium text-slate-200">
                        🔄 Executing Workflow...
                    </div>
                    <div
                        v-if="currentSimulation"
                        class="text-xs text-slate-400"
                    >
                        Patient: {{ currentSimulation.patientProfile.name }}
                    </div>
                    <div
                        v-if="currentSimulation"
                        class="text-xs text-green-400 mt-1"
                    >
                        {{ currentSimulation.results.length }} steps completed
                    </div>
                </div>
                <button
                    @click="handleCancelSimulation"
                    class="text-red-400 hover:text-red-300 p-1 hover:bg-red-500/20 rounded transition-colors"
                    title="Cancel Simulation"
                >
                    ✕
                </button>
            </div>
        </div>
    </div>
</template>
