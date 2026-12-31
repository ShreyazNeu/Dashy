// Independent of the app bundle so a failed download still has a recovery path.
{
  const launch = document.getElementById('launch')
  const status = launch.querySelector('[role=status]')
  const retry = launch.querySelector('a')
  function recover(message) {
    status.textContent = message
    retry.hidden = false
  }
  const slow = setTimeout(() => recover('Still opening your workspace. You can wait or reload.'), 12000)
  document.querySelector('script[type=module]').addEventListener('error', () => {
    clearTimeout(slow)
    recover('Could not load vOS. Check your connection and try again.')
  }, {once:true})
  const root = document.getElementById('root')
  const ready = new MutationObserver(() => {
    if (!root.querySelector('.shell,.native-workspace-opening,.native-workspace-recovery')) return
    clearTimeout(slow)
    ready.disconnect()
    launch.remove()
  })
  ready.observe(root, {childList:true,subtree:true})
}
