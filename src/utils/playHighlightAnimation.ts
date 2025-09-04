export function playHighlightAnimation(element: HTMLElement) {
  const HIGHLIGHT_BG = 'rgb(255, 227, 163)'
  const HIGHLIGHT_BORDER = '1px solid rgb(219, 189, 117)'

  const oldStyle = window.getComputedStyle(element)
  const oldBorder = oldStyle.border
  const oldBackground = oldStyle.background

  const animation = element.animate(
    [
      { border: oldBorder, background: oldBackground },
      { border: HIGHLIGHT_BORDER, background: HIGHLIGHT_BG },
      { border: oldBorder, background: oldBackground },
      { border: HIGHLIGHT_BORDER, background: HIGHLIGHT_BG },
      { border: oldBorder, background: oldBackground },
      { border: HIGHLIGHT_BORDER, background: HIGHLIGHT_BG },
      { border: oldBorder, background: oldBackground },
      { border: HIGHLIGHT_BORDER, background: HIGHLIGHT_BG },
      { border: oldBorder, background: oldBackground },
    ],
    {
      duration: 3000,
      easing: 'ease-in-out',
    },
  )

  animation.play()
}
