<script setup lang="ts">
import { getScenarioByKey } from '~/data/scenarios'

const scenario = getScenarioByKey('domestic-enterprise')!
</script>

<template>
  <ScenarioPage :scenario="scenario" />
</template>
