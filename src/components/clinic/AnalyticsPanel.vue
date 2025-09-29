<script setup lang="ts">
import type { ClinicAnalytics } from "@/types/workflow";

interface Props {
    analytics: ClinicAnalytics | undefined;
    isVisible: boolean;
}

defineProps<Props>();

function formatAnalyticsValue(
    value: number,
    type: "percent" | "time" | "count" = "count",
): string {
    switch (type) {
        case "percent":
            return `${Math.round(value * 100)}%`;
        case "time":
            return `${value.toFixed(1)}h`;
        default:
            return value.toString();
    }
}
</script>

<template>
    <div
        v-if="isVisible && analytics"
        class="flex-1 p-4 overflow-y-auto panel-section"
    >
        <h3 class="text-sm font-semibold text-slate-300 mb-3">
            CLINIC PERFORMANCE
        </h3>
        <div class="space-y-3">
            <div class="panel-section p-3 rounded-md">
                <div class="text-xs text-slate-400 mb-1">Total Referrals</div>
                <div class="text-lg font-semibold text-slate-100">
                    {{ formatAnalyticsValue(analytics.totalReferrals) }}
                </div>
            </div>
            <div class="panel-section p-3 rounded-md">
                <div class="text-xs text-slate-400 mb-1">Conversion Rate</div>
                <div class="text-lg font-semibold text-green-600">
                    {{
                        formatAnalyticsValue(
                            analytics.conversionRate,
                            "percent",
                        )
                    }}
                </div>
            </div>
            <div class="panel-section p-3 rounded-md">
                <div class="text-xs text-slate-400 mb-1">Avg Response Time</div>
                <div class="text-lg font-semibold text-blue-600">
                    {{
                        formatAnalyticsValue(
                            analytics.averageResponseTime,
                            "time",
                        )
                    }}
                </div>
            </div>
            <div class="panel-section p-3 rounded-md">
                <div class="text-xs text-slate-400 mb-1">
                    Appointments Scheduled
                </div>
                <div class="text-lg font-semibold text-slate-100">
                    {{ formatAnalyticsValue(analytics.appointmentsScheduled) }}
                </div>
            </div>
        </div>
    </div>
</template>
