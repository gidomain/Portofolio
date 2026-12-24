type ScrollSubscriber = () => void;

const subscribers = new Set<ScrollSubscriber>();
let frame = 0;

function flush(): void {
  frame = 0;
  for (const subscriber of subscribers) subscriber();
}

function handleScroll(): void {
  if (!frame) frame = requestAnimationFrame(flush);
}

/** One shared passive scroll listener + single rAF batch for every consumer. */
export function subscribeScroll(subscriber: ScrollSubscriber): () => void {
  if (subscribers.size === 0) {
    window.addEventListener('scroll', handleScroll, { passive: true });
  }
  subscribers.add(subscriber);
  return () => {
    subscribers.delete(subscriber);
    if (subscribers.size === 0) {
      window.removeEventListener('scroll', handleScroll);
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    }
  };
}
