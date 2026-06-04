<template>
  <div class="surface-panel-muted rounded-lg p-4 text-sm leading-7 text-[rgb(var(--brand-strong))]">
    <div class="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
      <div>
        <p class="font-bold">内部验证版</p>
        <p class="mt-1 text-slate-600">当前页面使用浏览器本地演示数据验证完整成交链路，暂不接入数据库与真实 AI，用于产品、销售和运营验收。</p>
      </div>
      <slot />
    </div>
  </div>
</template>
