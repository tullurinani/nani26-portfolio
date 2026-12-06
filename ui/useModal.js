import {useLayoutEffect} from 'react';

// Close before React removes the dialog so the browser can restore focus.
export function useModal(ref, initialFocus) {
  useLayoutEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    if (initialFocus) dialog.querySelector(initialFocus)?.focus({preventScroll:true});
    return () => {
      if (dialog.open) dialog.close();
      if (opener?.isConnected && opener !== document.body) opener.focus({preventScroll:true});
    };
  }, [ref, initialFocus]);
}
