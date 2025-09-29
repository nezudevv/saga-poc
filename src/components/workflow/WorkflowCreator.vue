<script setup lang="ts">
import type { TriggerEvent, Clinic } from "@/types/workflow";

interface Props {
    triggers: TriggerEvent[];
    selectedClinic: Clinic | null;
}

interface Emits {
    (e: "createWorkflow", triggerEventId: string): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();
</script>

<template>
    <div v-if="selectedClinic" class="flex-1 p-4">
        <h3 class="text-sm font-semibold text-slate-300 mb-3">
            CREATE WORKFLOW
        </h3>
        <p class="text-sm text-slate-400 mb-4">
            Select a trigger event to start building your workflow:
        </p>
        <div class="space-y-2">
            <button
                v-for="trigger in triggers"
                :key="trigger.id"
                class="w-full text-left p-3 border border-slate-600 rounded-md hover:border-blue-500 hover:bg-slate-700 transition-all"
                @click="emit('createWorkflow', trigger.id)"
            >
                <div class="font-medium text-sm text-slate-200">
                    {{ trigger.name }}
                </div>
                <div class="text-xs text-slate-400 mt-1">
                    {{ trigger.description }}
                </div>
            </button>
        </div>
    </div>
</template>
