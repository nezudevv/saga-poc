<script setup lang="ts">
import type { WorkflowStep } from "@/types/workflow";

interface Props {
    selectedStep: WorkflowStep | null;
}

interface Emits {
    (e: "updateStepConfig", config: any): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();

function handleConfigUpdate(config: any) {
    emit("updateStepConfig", config);
}
</script>

<template>
    <aside
        v-if="selectedStep"
        class="w-96 bg-slate-800 border-l border-slate-700 overflow-y-auto"
        :class="$attrs.class"
    >
        <!-- Connection Line Indicator -->
        <div
            class="absolute left-0 top-6 w-1 h-full bg-gradient-to-b from-blue-500 to-transparent opacity-60"
        ></div>

        <div class="p-6 relative">
            <div class="flex items-center justify-between mb-6">
                <div class="flex items-center gap-3">
                    <div
                        class="w-2 h-8 bg-blue-500 rounded-full shadow-lg shadow-blue-500/50 animate-pulse"
                    ></div>
                    <div>
                        <h3 class="text-lg font-bold text-slate-100">
                            Configure Step
                        </h3>
                        <p class="text-xs text-slate-400">
                            Currently editing this step
                        </p>
                    </div>
                </div>
                <div class="flex items-center gap-2">
                    <div
                        class="w-2 h-2 bg-blue-500 rounded-full animate-pulse"
                    ></div>
                    <span
                        class="text-2xl p-2 bg-blue-900 rounded-lg border border-blue-600 shadow-lg"
                    >
                        {{
                            selectedStep.type === "trigger"
                                ? "🚀"
                                : selectedStep.type === "delay"
                                  ? "⏳"
                                  : selectedStep.type === "call"
                                    ? "📞"
                                    : "💬"
                        }}
                    </span>
                </div>
            </div>

            <!-- Trigger Configuration -->
            <div v-if="selectedStep.type === 'trigger'" class="space-y-4">
                <div>
                    <label
                        class="block text-sm font-medium text-slate-300 mb-2"
                    >
                        Trigger Event
                    </label>
                    <div class="p-3 bg-slate-700 rounded-md">
                        <div class="font-medium text-slate-200">
                            {{ (selectedStep.config as any).event?.name }}
                        </div>
                        <div class="text-sm text-slate-400">
                            {{
                                (selectedStep.config as any).event?.description
                            }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Delay Configuration -->
            <div v-else-if="selectedStep.type === 'delay'" class="space-y-4">
                <div>
                    <label
                        class="block text-sm font-medium text-slate-300 mb-2"
                    >
                        Wait Duration
                    </label>
                    <div class="flex gap-2">
                        <input
                            type="number"
                            :value="(selectedStep.config as any).duration"
                            @input="
                                handleConfigUpdate({
                                    duration: parseInt(
                                        ($event.target as HTMLInputElement)
                                            .value,
                                    ),
                                })
                            "
                            class="flex-1 px-3 py-2 border border-slate-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-slate-700 text-slate-200"
                        />
                        <select
                            :value="(selectedStep.config as any).unit"
                            @change="
                                handleConfigUpdate({
                                    unit: ($event.target as HTMLSelectElement)
                                        .value,
                                })
                            "
                            class="px-3 py-2 border border-slate-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-slate-700 text-slate-200"
                        >
                            <option value="minutes">Minutes</option>
                            <option value="hours">Hours</option>
                            <option value="days">Days</option>
                        </select>
                    </div>
                </div>
                <div class="space-y-2">
                    <label class="flex items-center">
                        <input
                            type="checkbox"
                            :checked="
                                (selectedStep.config as any).businessHoursOnly
                            "
                            @change="
                                handleConfigUpdate({
                                    businessHoursOnly: (
                                        $event.target as HTMLInputElement
                                    ).checked,
                                })
                            "
                            class="rounded border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-700"
                        />
                        <span class="ml-2 text-sm text-slate-300"
                            >Business hours only</span
                        >
                    </label>
                    <label class="flex items-center">
                        <input
                            type="checkbox"
                            :checked="(selectedStep.config as any).skipWeekends"
                            @change="
                                handleConfigUpdate({
                                    skipWeekends: (
                                        $event.target as HTMLInputElement
                                    ).checked,
                                })
                            "
                            class="rounded border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-700"
                        />
                        <span class="ml-2 text-sm text-slate-300"
                            >Skip weekends</span
                        >
                    </label>
                </div>
            </div>

            <!-- Call Configuration -->
            <div v-else-if="selectedStep.type === 'call'" class="space-y-4">
                <div>
                    <label
                        class="block text-sm font-medium text-slate-300 mb-2"
                    >
                        Call Script
                    </label>
                    <textarea
                        :value="(selectedStep.config as any).script"
                        @input="
                            handleConfigUpdate({
                                script: ($event.target as HTMLTextAreaElement)
                                    .value,
                            })
                        "
                        rows="4"
                        class="w-full px-3 py-2 border border-slate-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-slate-700 text-slate-200"
                        placeholder="Enter your call script..."
                    ></textarea>
                    <div class="text-xs text-slate-400 mt-1">
                        Available variables: clinic.name, patient.firstName,
                        referral.specialty
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-4">
                    <div>
                        <label
                            class="block text-sm font-medium text-slate-300 mb-2"
                        >
                            Max Attempts
                        </label>
                        <input
                            type="number"
                            :value="(selectedStep.config as any).maxAttempts"
                            @input="
                                handleConfigUpdate({
                                    maxAttempts: parseInt(
                                        ($event.target as HTMLInputElement)
                                            .value,
                                    ),
                                })
                            "
                            min="1"
                            max="5"
                            class="w-full px-3 py-2 border border-slate-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-slate-700 text-slate-200"
                        />
                    </div>
                    <div>
                        <label
                            class="block text-sm font-medium text-slate-300 mb-2"
                        >
                            Retry Delay (min)
                        </label>
                        <input
                            type="number"
                            :value="(selectedStep.config as any).retryDelay"
                            @input="
                                handleConfigUpdate({
                                    retryDelay: parseInt(
                                        ($event.target as HTMLInputElement)
                                            .value,
                                    ),
                                })
                            "
                            min="5"
                            class="w-full px-3 py-2 border border-slate-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-slate-700 text-slate-200"
                        />
                    </div>
                </div>
                <label class="flex items-center">
                    <input
                        type="checkbox"
                        :checked="(selectedStep.config as any).fallbackToText"
                        @change="
                            handleConfigUpdate({
                                fallbackToText: (
                                    $event.target as HTMLInputElement
                                ).checked,
                            })
                        "
                        class="rounded border-slate-600 text-blue-600 focus:ring-blue-500 bg-slate-700"
                    />
                    <span class="ml-2 text-sm text-slate-300"
                        >Send text if call fails</span
                    >
                </label>
            </div>

            <!-- Text Configuration -->
            <div v-else-if="selectedStep.type === 'text'" class="space-y-4">
                <div>
                    <label
                        class="block text-sm font-medium text-slate-300 mb-2"
                    >
                        Message
                    </label>
                    <textarea
                        :value="(selectedStep.config as any).message"
                        @input="
                            handleConfigUpdate({
                                message: ($event.target as HTMLTextAreaElement)
                                    .value,
                            })
                        "
                        rows="3"
                        class="w-full px-3 py-2 border border-slate-600 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-slate-700 text-slate-200"
                        placeholder="Enter your text message..."
                    ></textarea>
                    <div class="text-xs text-slate-400 mt-1">
                        Available variables: clinic.name, patient.firstName,
                        referral.specialty
                    </div>
                </div>
            </div>
        </div>
    </aside>
</template>
