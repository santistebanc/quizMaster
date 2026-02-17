import { useState, useRef, useCallback, useEffect } from "react";

export interface UseEditableTextOptions {
  /** Current value (controlled from parent). */
  value: string;
  /** Called when user commits (blur or Enter). Receives normalized value. */
  onCommit: (value: string) => void;
  /** Whether the text is editable (click to edit). Default true. */
  canEdit?: boolean;
  maxLength?: number;
  /** Applied on commit before calling onCommit (e.g. trim). Default identity. */
  normalizeOnCommit?: (s: string) => string;
  /** Applied on every onChange for the input (e.g. room ID filter). If not set, input is unrestricted. */
  normalizeOnChange?: (s: string) => string;
}

export interface UseEditableTextResult {
  isEditing: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  tempValue: string;
  setTempValue: (s: string) => void;
  startEditing: () => void;
  commit: () => void;
  cancel: () => void;
  handleKeyDown: (e: React.KeyboardEvent) => void;
  canEdit: boolean;
  /** Committed value to show when not editing. */
  displayValue: string;
}

export function useEditableText({
  value,
  onCommit,
  canEdit = true,
  maxLength = 999,
  normalizeOnCommit = (s) => s,
  normalizeOnChange,
}: UseEditableTextOptions): UseEditableTextResult {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValueState] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);

  const setTempValue = useCallback(
    (next: string) => {
      const normalized = normalizeOnChange ? normalizeOnChange(next) : next.slice(0, maxLength);
      setTempValueState(normalized);
    },
    [maxLength, normalizeOnChange]
  );

  useEffect(() => {
    if (isEditing) setTempValueState(value);
  }, [value, isEditing]);

  const startEditing = useCallback(() => {
    if (!canEdit) return;
    setTempValueState(value);
    setIsEditing(true);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [canEdit, value]);

  const commit = useCallback(() => {
    const normalized = normalizeOnCommit(tempValue);
    if (normalized !== value) onCommit(normalized);
    setIsEditing(false);
  }, [tempValue, value, normalizeOnCommit, onCommit]);

  const cancel = useCallback(() => {
    setTempValueState(value);
    setIsEditing(false);
  }, [value]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Enter") {
        e.preventDefault();
        inputRef.current?.blur();
      }
      if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      }
    },
    [cancel]
  );

  return {
    isEditing,
    inputRef,
    tempValue,
    setTempValue,
    startEditing,
    commit,
    cancel,
    handleKeyDown,
    canEdit,
    displayValue: value,
  };
}
