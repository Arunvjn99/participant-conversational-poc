/**
 * Keyboard Shortcuts Hook
 * Handles global keyboard shortcuts for AI Assistant
 */

import { useEffect, useCallback } from 'react';

interface UseKeyboardShortcutsOptions {
  onOpen: () => void;
  onClose: () => void;
  isOpen: boolean;
  enabled?: boolean;
}

export const useKeyboardShortcuts = ({
  onOpen,
  onClose,
  isOpen,
  enabled = true,
}: UseKeyboardShortcutsOptions) => {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!enabled) return;

      // Prevent shortcuts when typing in inputs/textarea
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        // Allow ESC to close even when typing
        if (event.key === 'Escape' && isOpen) {
          event.preventDefault();
          onClose();
        }
        return;
      }

      // '/' to open search
      if (event.key === '/' && !isOpen) {
        event.preventDefault();
        onOpen();
      }

      // ESC to close
      if (event.key === 'Escape' && isOpen) {
        event.preventDefault();
        onClose();
      }
    },
    [enabled, isOpen, onOpen, onClose]
  );

  useEffect(() => {
    if (enabled) {
      document.addEventListener('keydown', handleKeyDown);
      return () => {
        document.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [enabled, handleKeyDown]);
};

