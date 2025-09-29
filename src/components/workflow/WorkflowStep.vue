<script setup lang="ts">
import type { WorkflowStep, StepType } from "@/types/workflow";

interface Props {
    step: WorkflowStep;
    stepIndex: number;
    stepType: StepType;
    isSelected: boolean;
    showConnection: boolean;
}

interface Emits {
    (e: "selectStep", stepId: string): void;
    (e: "deleteStep", stepId: string): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();

function handleDeleteStep(stepId: string) {
    if (confirm("Are you sure you want to delete this step?")) {
        emit("deleteStep", stepId);
    }
}
</script>

<template>
    <div
        @click="emit('selectStep', step.id)"
        :class="[
            'p-4 border-2 rounded-lg cursor-pointer transition-all node-card-enhanced',
            isSelected
                ? 'step-selected'
                : 'border-slate-600 hover:border-slate-500',
            $attrs.class,
        ]"
    >
        <div class="flex items-center justify-between mb-2">
            <div class="flex items-center gap-3">
                <span class="text-xl">{{ stepType.icon }}</span>
                <div>
                    <div class="font-medium text-slate-200">
                        {{ stepType.name }}
                    </div>
                    <div class="text-sm text-slate-400">
                        Step {{ stepIndex + 1 }}
                    </div>
                </div>
            </div>
            <button
                v-if="step.type !== 'trigger'"
                @click.stop="handleDeleteStep(step.id)"
                class="p-2 text-slate-400 hover:text-red-400 hover:bg-red-900 rounded-md transition-colors"
                title="Delete step"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                >
                    <path d="M3 6h18" />
                    <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                    <path d="M8 6V4c0-1 1-2 2-2h4c0-1 1-2 2-2v2" />
                </svg>
            </button>
        </div>

        <!-- Step Preview -->
        <div class="text-sm text-slate-300 pl-8">
            <div v-if="step.type === 'trigger'">
                Triggers on: {{ (step.config as any).event?.name }}
            </div>
            <div v-else-if="step.type === 'delay'">
                Wait {{ (step.config as any).duration }}
                {{ (step.config as any).unit }}
            </div>
            <div v-else-if="step.type === 'call'">
                Call with: "{{
                    (step.config as any).script?.substring(0, 50)
                }}..."
            </div>
            <div v-else-if="step.type === 'text'">
                Send: "{{ (step.config as any).message?.substring(0, 50) }}..."
            </div>
        </div>

        <!-- Connection Arrow -->
        <div v-if="showConnection" class="flex justify-center mt-4">
            <div class="text-slate-500">↓</div>
        </div>
    </div>
</template>
