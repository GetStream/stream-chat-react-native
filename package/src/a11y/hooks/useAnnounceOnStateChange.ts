import { useEffect, useRef } from 'react';

import { useAccessibilityAnnouncer } from '../../components/Accessibility/useAccessibilityAnnouncer';
import { useAccessibilityContext } from '../../contexts/accessibilityContext/AccessibilityContext';

const DEFAULT_DEBOUNCE_MS = 250;

type UseAnnounceOnStateChangeOptions = {
  debounceMs?: number;
  priority?: 'polite' | 'assertive';
  repeatsAfterClear?: boolean;
};

/**
 * Announces `message` whenever it changes to a new non-empty value, debounced so rapid transitions
 * do not flood the screen reader. Repeating the last announced message is skipped, unless
 * `repeatsAfterClear` is set and the message was empty in between.
 *
 * @param message Text to announce.
 * @param options.debounceMs Debounce before announcing. Defaults to 250.
 * @param options.priority Announcement priority. Defaults to `polite`.
 * @param options.repeatsAfterClear Whether an empty message lets the last one be announced again.
 * Defaults to false.
 */
export const useAnnounceOnStateChange = (
  message: string | null | undefined,
  options: UseAnnounceOnStateChangeOptions = {},
) => {
  const {
    debounceMs = DEFAULT_DEBOUNCE_MS,
    priority = 'polite',
    repeatsAfterClear = false,
  } = options;
  const { enabled } = useAccessibilityContext();
  const announce = useAccessibilityAnnouncer();
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAnnouncedRef = useRef<string | null>(null);

  useEffect(() => {
    if (repeatsAfterClear && !message) lastAnnouncedRef.current = null;
    if (!enabled || !message || message === lastAnnouncedRef.current) return;

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      announce(message, priority);
      lastAnnouncedRef.current = message;
      timeoutRef.current = null;
    }, debounceMs);

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    };
  }, [announce, debounceMs, enabled, message, priority, repeatsAfterClear]);
};
