export function splitTextForReveal() {
  document.querySelectorAll('.img-scroll-middle-text .tl-banner-description, .tl-reveal-text-animation h2').forEach((el) => {
    // Keep inner <span> (accent word) semantics: the live site rebuilds from textContent,
    // and styles the first word of reveal-three via span.word:first-child.
    const text = el.textContent.trim();
    if (!text) return;
    el.setAttribute('aria-label', text);
    el.innerHTML = text
      .split(/\s+/)
      .map((word) => {
        const letters = [...word].map((ch) => `<span class="char" aria-hidden="true" style="display:inline-block;">${ch}</span>`).join('');
        return `<span class="word" aria-hidden="true" style="display:inline-block; white-space:nowrap;">${letters}</span>`;
      })
      .join(' ');
  });
}
