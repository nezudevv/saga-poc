<script setup lang="ts">
import { computed, ref } from "vue";
import type {
    SimulationSession,
    SimulationResult,
} from "@/composables/useWorkflowSimulation";

interface Props {
    simulation: SimulationSession | null;
    isVisible: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits<{
    close: [];
}>();

const selectedResult = ref<SimulationResult | null>(null);

const statusColors = {
    success: "text-green-400 bg-green-500/10 border-green-500/20",
    failure: "text-red-400 bg-red-500/10 border-red-500/20",
    no_response: "text-yellow-400 bg-yellow-500/10 border-yellow-500/20",
    pending: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    skipped: "text-slate-400 bg-slate-500/10 border-slate-500/20",
};

const statusIcons = {
    success: "✅",
    failure: "❌",
    no_response: "⏳",
    pending: "🔄",
    skipped: "⏭️",
};

const stepTypeIcons = {
    trigger: "🚀",
    delay: "⏳",
    call: "📞",
    text: "💬",
    error: "⚠️",
};

const completedResults = computed(() => {
    if (!props.simulation) return [];
    return props.simulation.results.filter((r) => r.status !== "pending");
});

const successRate = computed(() => {
    const completed = completedResults.value;
    if (completed.length === 0) return 0;
    const successful = completed.filter((r) => r.status === "success").length;
    return Math.round((successful / completed.length) * 100);
});

const totalDuration = computed(() => {
    if (!props.simulation) return 0;
    return props.simulation.results.reduce(
        (sum, result) => sum + (result.duration || 0),
        0,
    );
});

function formatDuration(seconds: number): string {
    if (seconds < 60) return `${Math.round(seconds)}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    return remainingSeconds > 0
        ? `${minutes}m ${remainingSeconds}s`
        : `${minutes}m`;
}

function formatTimestamp(timestamp: Date): string {
    return timestamp.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
}

function getStatusText(status: string): string {
    switch (status) {
        case "success":
            return "Success";
        case "failure":
            return "Failed";
        case "no_response":
            return "No Response";
        case "pending":
            return "In Progress";
        case "skipped":
            return "Skipped";
        default:
            return "Unknown";
    }
}

function selectResult(result: SimulationResult) {
    selectedResult.value =
        selectedResult.value?.stepId === result.stepId ? null : result;
}
</script>

<template>
    <teleport to="body">
        <div v-if="isVisible" class="modal-overlay" @click.self="emit('close')">
            <div class="modal-container">
                <!-- Header -->
                <div class="p-6 border-b border-slate-700">
                    <div class="flex items-center justify-between">
                        <div>
                            <h2 class="text-xl font-bold text-slate-100">
                                Workflow Simulation Results
                            </h2>
                            <p
                                v-if="simulation"
                                class="text-sm text-slate-400 mt-1"
                            >
                                Patient: {{ simulation.patientProfile.name }} •
                                Started:
                                {{ formatTimestamp(simulation.startTime) }}
                            </p>
                        </div>
                        <button
                            @click="emit('close')"
                            class="text-slate-400 hover:text-slate-200 p-2 hover:bg-slate-700 rounded-lg transition-colors text-2xl"
                        >
                            ✕
                        </button>
                    </div>

                    <!-- Summary Stats -->
                    <div v-if="simulation" class="grid grid-cols-4 gap-4 mt-4">
                        <div class="bg-slate-700/50 rounded-lg p-3">
                            <div class="text-2xl font-bold text-slate-100">
                                {{ simulation.results.length }}
                            </div>
                            <div class="text-xs text-slate-400">
                                Total Steps
                            </div>
                        </div>
                        <div class="bg-slate-700/50 rounded-lg p-3">
                            <div class="text-2xl font-bold text-green-400">
                                {{ successRate }}%
                            </div>
                            <div class="text-xs text-slate-400">
                                Success Rate
                            </div>
                        </div>
                        <div class="bg-slate-700/50 rounded-lg p-3">
                            <div class="text-2xl font-bold text-blue-400">
                                {{ formatDuration(totalDuration) }}
                            </div>
                            <div class="text-xs text-slate-400">Duration</div>
                        </div>
                        <div class="bg-slate-700/50 rounded-lg p-3">
                            <div
                                class="text-2xl font-bold"
                                :class="{
                                    'text-green-400':
                                        simulation.status === 'completed',
                                    'text-red-400':
                                        simulation.status === 'failed',
                                    'text-yellow-400':
                                        simulation.status === 'running',
                                    'text-slate-400':
                                        simulation.status === 'cancelled',
                                }"
                            >
                                {{ simulation.status.toUpperCase() }}
                            </div>
                            <div class="text-xs text-slate-400">Status</div>
                        </div>
                    </div>
                </div>

                <!-- Results List -->
                <div class="flex-1 overflow-hidden flex">
                    <!-- Step Results -->
                    <div class="flex-1 overflow-y-auto p-6">
                        <div
                            v-if="!simulation"
                            class="text-center text-slate-400 py-12"
                        >
                            <div class="text-4xl mb-4">📊</div>
                            <p>No simulation data available</p>
                        </div>
                        <div
                            v-else-if="simulation.results.length === 0"
                            class="text-center text-slate-400 py-12"
                        >
                            <div class="text-4xl mb-4">⏳</div>
                            <p>Simulation starting...</p>
                        </div>

                        <div v-else class="space-y-3">
                            <div
                                v-for="(result, index) in simulation.results"
                                :key="`${result.stepId}-${index}`"
                                class="border border-slate-600 rounded-lg p-4 hover:bg-slate-700/30 cursor-pointer transition-all"
                                :class="[
                                    statusColors[result.status],
                                    selectedResult?.stepId === result.stepId &&
                                    selectedResult?.timestamp ===
                                        result.timestamp
                                        ? 'ring-2 ring-blue-500 bg-blue-500/10'
                                        : '',
                                ]"
                                @click="selectResult(result)"
                            >
                                <div class="flex items-start justify-between">
                                    <div class="flex items-start gap-3">
                                        <div class="text-lg">
                                            {{
                                                stepTypeIcons[
                                                    result.stepType as keyof typeof stepTypeIcons
                                                ] || "❓"
                                            }}
                                        </div>
                                        <div class="flex-1 min-w-0">
                                            <div
                                                class="flex items-center gap-2 mb-1"
                                            >
                                                <h4
                                                    class="font-medium text-slate-200"
                                                >
                                                    {{ result.stepName }}
                                                </h4>
                                                <span
                                                    class="text-xs px-2 py-0.5 rounded-full border"
                                                    :class="
                                                        statusColors[
                                                            result.status
                                                        ]
                                                    "
                                                >
                                                    {{
                                                        statusIcons[
                                                            result.status
                                                        ]
                                                    }}
                                                    {{
                                                        getStatusText(
                                                            result.status,
                                                        )
                                                    }}
                                                </span>
                                                <span
                                                    v-if="
                                                        result.attemptNumber &&
                                                        result.attemptNumber > 1
                                                    "
                                                    class="text-xs px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 border border-orange-500/20"
                                                >
                                                    Attempt
                                                    {{ result.attemptNumber }}
                                                </span>
                                            </div>
                                            <p
                                                class="text-sm text-slate-300 mb-2"
                                            >
                                                {{ result.message }}
                                            </p>
                                            <div
                                                class="flex items-center gap-4 text-xs text-slate-400"
                                            >
                                                <span>{{
                                                    formatTimestamp(
                                                        result.timestamp,
                                                    )
                                                }}</span>
                                                <span v-if="result.duration">{{
                                                    formatDuration(
                                                        result.duration,
                                                    )
                                                }}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <!-- Expanded Details -->
                                <div
                                    v-if="
                                        selectedResult?.stepId ===
                                            result.stepId &&
                                        selectedResult?.timestamp ===
                                            result.timestamp &&
                                        result.details
                                    "
                                    class="mt-4 pt-4 border-t border-slate-600"
                                >
                                    <h5
                                        class="text-sm font-medium text-slate-300 mb-2"
                                    >
                                        Details:
                                    </h5>
                                    <div
                                        class="bg-slate-900/50 rounded p-3 text-xs text-slate-400"
                                    >
                                        <pre class="whitespace-pre-wrap">{{
                                            JSON.stringify(
                                                result.details,
                                                null,
                                                2,
                                            )
                                        }}</pre>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Patient Profile Sidebar -->
                    <div
                        v-if="simulation"
                        class="w-72 border-l border-slate-700 p-6 bg-slate-750"
                    >
                        <h3 class="font-medium text-slate-200 mb-4">
                            Patient Profile
                        </h3>

                        <div class="space-y-4">
                            <div>
                                <label
                                    class="text-xs font-medium text-slate-400 uppercase tracking-wide"
                                    >Name</label
                                >
                                <div class="text-sm text-slate-200">
                                    {{ simulation.patientProfile.name }}
                                </div>
                            </div>

                            <div>
                                <label
                                    class="text-xs font-medium text-slate-400 uppercase tracking-wide"
                                    >Phone</label
                                >
                                <div class="text-sm text-slate-200">
                                    {{ simulation.patientProfile.phone }}
                                </div>
                            </div>

                            <div>
                                <label
                                    class="text-xs font-medium text-slate-400 uppercase tracking-wide"
                                    >Specialty</label
                                >
                                <div class="text-sm text-slate-200">
                                    {{ simulation.patientProfile.specialty }}
                                </div>
                            </div>

                            <div>
                                <label
                                    class="text-xs font-medium text-slate-400 uppercase tracking-wide"
                                    >Urgency Level</label
                                >
                                <div class="text-sm text-slate-200 capitalize">
                                    <span
                                        :class="{
                                            'text-red-400':
                                                simulation.patientProfile
                                                    .urgencyLevel === 'high',
                                            'text-yellow-400':
                                                simulation.patientProfile
                                                    .urgencyLevel === 'medium',
                                            'text-green-400':
                                                simulation.patientProfile
                                                    .urgencyLevel === 'low',
                                        }"
                                    >
                                        {{
                                            simulation.patientProfile
                                                .urgencyLevel
                                        }}
                                    </span>
                                </div>
                            </div>

                            <div>
                                <label
                                    class="text-xs font-medium text-slate-400 uppercase tracking-wide"
                                    >Response Rate</label
                                >
                                <div class="text-sm text-slate-200">
                                    {{
                                        Math.round(
                                            simulation.patientProfile
                                                .responseRate * 100,
                                        )
                                    }}%
                                </div>
                            </div>

                            <div>
                                <label
                                    class="text-xs font-medium text-slate-400 uppercase tracking-wide"
                                    >Preferred Contact</label
                                >
                                <div class="text-sm text-slate-200 capitalize">
                                    {{
                                        simulation.patientProfile
                                            .preferredContactTime
                                    }}
                                </div>
                            </div>

                            <div>
                                <label
                                    class="text-xs font-medium text-slate-400 uppercase tracking-wide"
                                    >Voicemail</label
                                >
                                <div class="text-sm text-slate-200">
                                    {{
                                        simulation.patientProfile.hasVoicemail
                                            ? "Available"
                                            : "Not Available"
                                    }}
                                </div>
                            </div>
                        </div>

                        <!-- Simulation Timeline -->
                        <div class="mt-6 pt-6 border-t border-slate-700">
                            <h4 class="font-medium text-slate-200 mb-3">
                                Timeline
                            </h4>
                            <div class="space-y-2 text-xs">
                                <div class="text-slate-400">
                                    Started:
                                    {{ formatTimestamp(simulation.startTime) }}
                                </div>
                                <div
                                    v-if="simulation.endTime"
                                    class="text-slate-400"
                                >
                                    Ended:
                                    {{ formatTimestamp(simulation.endTime) }}
                                </div>
                                <div
                                    v-if="simulation.totalDuration"
                                    class="text-slate-300"
                                >
                                    Total:
                                    {{
                                        formatDuration(
                                            simulation.totalDuration / 1000,
                                        )
                                    }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer Actions -->
                <div class="p-6 border-t border-slate-700 flex justify-between">
                    <div class="flex items-center gap-2 text-xs text-slate-400">
                        <span
                            >💡 Click on steps to view detailed
                            information</span
                        >
                    </div>
                    <button
                        @click="emit('close')"
                        class="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg transition-colors"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    </teleport>
</template>

<style scoped>
.bg-slate-750 {
    background-color: rgb(30 39 50);
}

.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(0, 0, 0, 0.75);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 50000;
}

.modal-container {
    background-color: #1e293b;
    border-radius: 8px;
    border: 1px solid #475569;
    width: 90%;
    max-width: 1024px;
    height: 80vh;
    display: flex;
    flex-direction: column;
    margin: 20px;
    position: relative;
    z-index: 50001;
}
</style>
