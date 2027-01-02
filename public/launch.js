// Independent of the app bundle so a failed download still has a recovery path.
{
  const launch = document.getElementById('launch')
  try {
    const hint = JSON.parse(localStorage.getItem('vos.launch') || '{}')
    launch.toggleAttribute('data-light', hint?.light === true)
    launch.toggleAttribute('data-still', hint?.still === true)
  } catch { /* Invalid or unavailable hints never block launch. */ }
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
  function finish() {
    if (!root.querySelector('.shell,.native-workspace-opening,.native-workspace-recovery')) return
    clearTimeout(slow)
    ready.disconnect()
    launch.remove()
  }
  const ready = new MutationObserver(finish)
  ready.observe(root, {childList:true,subtree:true})
  finish()
}
