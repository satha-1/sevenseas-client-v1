"use client"

import * as React from "react"

const TOAST_LIMIT = 5
const TOAST_REMOVE_DELAY = 5000 // 5 seconds

type ToastProps = {
  id?: string
  title?: string
  description?: string
  action?: React.ReactNode
  variant?: "default" | "destructive"
}

type Toast = ToastProps & { id: string }

type Action =
  | { type: "ADD_TOAST"; toast: Toast }
  | { type: "UPDATE_TOAST"; toast: Toast }
  | { type: "DISMISS_TOAST"; toastId?: string }
  | { type: "REMOVE_TOAST"; toastId?: string }

const listeners: ((toasts: Toast[]) => void)[] = []
let toasts: Toast[] = []

function genId() {
  return Math.random().toString(36).slice(2, 9)
}

function dispatch(action: Action) {
  toasts = reducer(toasts, action)
  listeners.forEach((listener) => listener(toasts))
}

function reducer(state: Toast[], action: Action): Toast[] {
  switch (action.type) {
    case "ADD_TOAST":
      return [...state, action.toast].slice(-TOAST_LIMIT)

    case "UPDATE_TOAST":
      return state.map((t) => (t.id === action.toast.id ? { ...t, ...action.toast } : t))

    case "DISMISS_TOAST":
      return state.map((t) => (t.id === action.toastId ? { ...t } : t))

    case "REMOVE_TOAST":
      if (action.toastId === undefined) return []
      return state.filter((t) => t.id !== action.toastId)

    default:
      return state
  }
}

export function useToast() {
  const [state, setState] = React.useState<Toast[]>(toasts)

  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  const toast = React.useCallback((props: ToastProps) => {
    const id = genId()
    const newToast: Toast = {
      id,
      title: props.title,
      description: props.description,
      action: props.action,
      variant: props.variant ?? "default",
    }

    dispatch({ type: "ADD_TOAST", toast: newToast })

    // Auto-remove toast after delay
    setTimeout(() => {
      dispatch({ type: "REMOVE_TOAST", toastId: id })
    }, TOAST_REMOVE_DELAY)

    return { id }
  }, [])

  const dismiss = React.useCallback((toastId?: string) => {
    dispatch({ type: "DISMISS_TOAST", toastId })
    setTimeout(() => {
      dispatch({ type: "REMOVE_TOAST", toastId })
    }, 200)
  }, [])

  return {
    toasts: state,
    toast,
    dismiss,
  }
}

export type { Toast }