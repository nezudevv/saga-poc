<script setup lang="ts">
import type { Clinic } from "@/types/workflow";

interface Props {
    clinics: Clinic[];
    selectedClinic: Clinic | null;
}

interface Emits {
    (e: "selectClinic", clinicId: string): void;
}

defineProps<Props>();
const emit = defineEmits<Emits>();
</script>

<template>
    <div class="p-4 border-b border-slate-700 panel-section">
        <h2 class="text-sm font-semibold text-slate-300 mb-3">SELECT CLINIC</h2>
        <div class="space-y-2">
            <div
                v-for="clinic in clinics"
                :key="clinic.id"
                class="p-3 border rounded-md cursor-pointer transition-all panel-section"
                :class="[
                    selectedClinic?.id === clinic.id
                        ? 'border-blue-500 bg-blue-900'
                        : 'border-slate-600 hover:border-slate-500',
                ]"
                @click="emit('selectClinic', clinic.id)"
            >
                <div class="font-medium text-sm text-slate-200">
                    {{ clinic.name }}
                </div>
                <div class="text-xs text-slate-400">
                    {{ clinic.phone }}
                </div>
            </div>
        </div>
    </div>
</template>
