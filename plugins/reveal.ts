/**
 * v-reveal：滚动进入视口时淡入上浮的指令（不改变 DOM 结构）。
 * 用法：v-reveal 或 v-reveal="120"（120 = 进场延迟 ms，用于卡片错位 stagger）。
 * - SSR：getSSRProps 返回空对象，服务端正常渲染（元素可见，利于 SEO / 无 JS）。
 * - 客户端：进入视口时添加 .is-visible 触发过渡。
 * - reduced-motion：直接显示，不做动画。
 */
export default defineNuxtPlugin((nuxtApp) => {
  const prefersReduced = () =>
    typeof window !== 'undefined'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  nuxtApp.vueApp.directive('reveal', {
    getSSRProps() {
      return {}
    },
    beforeMount(el: HTMLElement, binding) {
      if (typeof window === 'undefined') return
      if (prefersReduced() || typeof IntersectionObserver === 'undefined') return
      el.classList.add('reveal-up')
      const delay = typeof binding.value === 'number' ? binding.value : 0
      if (delay) el.style.transitionDelay = `${delay}ms`
    },
    mounted(el: HTMLElement) {
      if (typeof window === 'undefined') return
      if (!el.classList.contains('reveal-up')) return
      const io = new IntersectionObserver(
        (entries, observer) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              el.classList.add('is-visible')
              observer.unobserve(el)
            }
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
      )
      io.observe(el)
      ;(el as HTMLElement & { _revealIo?: IntersectionObserver })._revealIo = io
    },
    unmounted(el: HTMLElement & { _revealIo?: IntersectionObserver }) {
      el._revealIo?.disconnect()
    },
  })
})
