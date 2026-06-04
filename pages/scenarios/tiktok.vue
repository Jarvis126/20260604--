<script setup lang="ts">
import { getScenarioByKey } from '~/data/scenarios'

const scenario = getScenarioByKey('tiktok')!
</script>

<template>
  <ScenarioPage :scenario="scenario" />
</template>
