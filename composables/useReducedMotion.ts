/**
 * 侦测系统「减少动态效果」偏好。SSR 默认 false（按可动画渲染），
 * 客户端挂载后读取并响应 matchMedia 变化。所有动画组件据此降级为「直接显示终态」。
 */
export const useReducedMotion = () => {
  const reduced = useState('prefers-reduced-motion', () => false)

  onMounted(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    reduced.value = mq.matches
    const onChange = (e: MediaQueryListEvent) => {
      reduced.value = e.matches
    }
    mq.addEventListener('change', onChange)
    onBeforeUnmount(() => mq.removeEventListener('change', onChange))
  })

  return reduced
}
