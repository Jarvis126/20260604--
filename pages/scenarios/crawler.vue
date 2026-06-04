<script setup lang="ts">
import { getScenarioByKey } from '~/data/scenarios'

const scenario = getScenarioByKey('crawler')!
</script>

<template>
  <ScenarioPage :scenario="scenario" />
</template>
