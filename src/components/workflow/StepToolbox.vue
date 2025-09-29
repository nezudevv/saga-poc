<script setup lang="ts">
import type { StepType, Workflow } from "@/types/workflow";

interface Props {
    availableStepTypes: StepType[];
    currentWorkflow: Workflow | null;
}

interface Emits {
    (e: "addStep", stepType: string): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();
</script>

<template>
    <div v-if="currentWorkflow" class="flex-1 p-4">
        <h3 class="text-sm font-semibold text-slate-300 mb-3">ADD STEPS</h3>
        <div class="space-y-2">
            <button
                v-for="stepType in availableStepTypes.filter(
                    (t) => t.type !== 'trigger',
                )"
                :key="stepType.type"
                class="w-full text-left p-3 border rounded-md transition-all flex items-center gap-3 hover:shadow-sm"
                :class="stepType.color"
                @click="emit('addStep', stepType.type)"
            >
                <span class="text-lg">{{ stepType.icon }}</span>
                <div>
                    <div class="font-medium text-sm text-slate-200">
                        {{ stepType.name }}
                    </div>
                    <div class="text-xs text-slate-400">
                        {{ stepType.description }}
                    </div>
                </div>
            </button>
        </div>
    </div>
</template>
