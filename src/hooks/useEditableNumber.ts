import { useState, useRef, useCallback, useEffect } from "react";

export interface UseEditableNumberOptions {
  /** Current value (controlled from parent). */
  value: number;
  /** Called when user commits (blur or Enter) with a valid number different from current. */
  onCommit: (value: number) => void;
  /** Whether the value is editable (click to edit). Default true. */
  canEdit?: boolean;
  /** Parse string to number on commit. Default parseInt(s, 10). */
  parse?: (s: string) => number;
  /** Whether the parsed result is valid (e.g. !isNaN). Default (n) => !Number.isNaN(n). */
  isValid?: (n: number) => boolean;
}

export interface UseEditableNumberResult {
  isEditing: boolean;
  inputRef: React.RefObject<HTMLInputElement | null>;
  /** String for the input (allows typing minus, empty, etc.). */
  tempValue: string;
  setTempValue: (s: string) => void;
  startEditing: () => void;
  commit: () => void;
  cancel: () => void;
  handleKeyDown: (e: React.KeyboardEvent) => void;
  canEdit: boolean;
  /** Committed number to show when not editing. */
  displayValue: number;
}

const defaultParse = (s: string) => parseInt(s, 10);
const defaultIsValid = (n: number) => !Number.isNaN(n);

export function useEditableNumber({
  value,
  onCommit,
  canEdit = true,
  parse = defaultParse,
  isValid = defaultIsValid,
}: UseEditableNumberOptions): UseEditableNumberResult {
  const [isEditing, setIsEditing] = useState(false);
  const [tempValue, setTempValue] = useState(String(value));
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing) setTempValue(String(value));
  }, [value, isEditing]);

  const startEditing = useCallback(() => {
    if (!canEdit) return;
    setTempValue(String(value));
    setIsEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  }, [canEdit, value]);

  const commit = useCallback(() => {
    const parsed = parse(tempValue);
    if (isValid(parsed) && parsed !== value) onCommit(parsed);
    setIsEditing(false);
  }, [tempValue, value, parse, isValid, onCommit]);

  const cancel = useCallback(() => {
    setTempValue(String(value));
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
