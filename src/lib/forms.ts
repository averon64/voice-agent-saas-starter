import type { UseFormRegisterReturn } from 'react-hook-form'

/**
 * Adds a field's current value to react-hook-form's register() props, as defaultValue (or
 * defaultChecked for checkboxes). register() alone fills fields in only after React loads, so a
 * server-rendered form would show blank fields until then.
 */
export function withInitialValue(props: UseFormRegisterReturn, value: unknown) {
  return typeof value === 'boolean'
    ? { ...props, defaultChecked: value }
    : { ...props, defaultValue: value === null || value === undefined ? '' : String(value) }
}
