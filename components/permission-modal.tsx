"use client"

import { useState, useEffect, Fragment } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { ChevronDown, ChevronUp } from "lucide-react"
import { PermissionAction, MODULES, STANDARD_ACTIONS } from "@/types/User"

interface PermissionModalProps {
  open: boolean
  onClose: () => void
  userId: string | null
  userName?: string
  userRole?: string
  userPermissions?: Record<string, Record<string, Record<PermissionAction, boolean>>>
  onSave: (updatedPerms: Record<string, Record<string, Record<PermissionAction, boolean>>>) => void
}

export default function PermissionModal({
  open,
  onClose,
  userId,
  userName,
  userRole,
  userPermissions,
  onSave,
}: PermissionModalProps) {
  const [localPerms, setLocalPerms] = useState<Record<
    string,
    Record<string, Record<PermissionAction, boolean>>
  >>({})
  const [selectAll, setSelectAll] = useState(false)
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({})

  useEffect(() => {
    if (!userId) return

    const initialPerms: Record<string, Record<string, Record<PermissionAction, boolean>>> = {}
    const initialExpanded: Record<string, boolean> = {}

    Object.entries(MODULES).forEach(([moduleKey, module]) => {
      initialExpanded[moduleKey] = true
      initialPerms[moduleKey] = {}
      module.submodules.forEach(sub => {
        initialPerms[moduleKey][sub] = {} as Record<PermissionAction, boolean>
        STANDARD_ACTIONS.forEach(action => {
          initialPerms[moduleKey][sub][action] =
            userPermissions?.[moduleKey]?.[sub]?.[action] ?? false
        })
      })
    })

    setLocalPerms(initialPerms)
    setExpandedModules(initialExpanded)

    const allChecked = Object.values(initialPerms).every(subs =>
      Object.values(subs).every(actions =>
        STANDARD_ACTIONS.every(action => actions[action])
      )
    )
    setSelectAll(allChecked)
  }, [userId, open, userPermissions])

  const handleToggle = (module: string, submodule: string, action: PermissionAction) => {
    setLocalPerms(prev => {
      const newPerms = {
        ...prev,
        [module]: {
          ...prev[module],
          [submodule]: {
            ...prev[module][submodule],
            [action]: !prev[module][submodule][action],
          },
        },
      }
      setSelectAll(
        Object.values(newPerms).every(subs =>
          Object.values(subs).every(actions =>
            STANDARD_ACTIONS.every(act => actions[act])
          )
        )
      )
      return newPerms
    })
  }

  const handleSelectAll = (checked: boolean) => {
    const newPerms: Record<string, Record<string, Record<PermissionAction, boolean>>> = {}
    Object.entries(MODULES).forEach(([moduleKey, module]) => {
      newPerms[moduleKey] = {}
      module.submodules.forEach(sub => {
        newPerms[moduleKey][sub] = {} as Record<PermissionAction, boolean>
        STANDARD_ACTIONS.forEach(action => {
          newPerms[moduleKey][sub][action] = checked
        })
      })
    })
    setLocalPerms(newPerms)
    setSelectAll(checked)
  }

  const handleSelectRow = (moduleKey: string, sub: string, checked: boolean) => {
    setLocalPerms(prev => ({
      ...prev,
      [moduleKey]: {
        ...prev[moduleKey],
        [sub]: STANDARD_ACTIONS.reduce(
          (acc, action) => ({ ...acc, [action]: checked }),
          {} as Record<PermissionAction, boolean>
        ),
      },
    }))
  }

  const toggleModule = (moduleKey: string) => {
    setExpandedModules(prev => ({ ...prev, [moduleKey]: !prev[moduleKey] }))
  }

  const handleSave = () => {
    onSave(localPerms)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2
                   w-full max-w-4xl mx-2 md:mx-auto max-h-[85vh] overflow-y-auto
                   rounded-2xl bg-white p-6 z-50 shadow-xl border border-gray-200"
      >
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold tracking-tight">
            Set Permissions for{" "}
            <span className="font-bold text-gray-800">{userName}</span>{" "}
            <span className="text-gray-500 text-sm font-normal">
              ({userRole})
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="overflow-x-auto mt-5">
          <table className="min-w-full border border-gray-200 rounded-lg text-sm">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr className="border-b">
                <th className="p-3 border-r">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectAll}
                      onChange={e => handleSelectAll(e.target.checked)}
                      className="w-4 h-4"
                      title="Select All Permissions"
                    />
                    <span className="font-medium">Module</span>
                  </div>
                </th>
                <th className="p-3 border-r font-medium">Submodule</th>
                {STANDARD_ACTIONS.map(action => (
                  <th
                    key={action}
                    className="p-3 text-center border-r capitalize font-medium"
                  >
                    {action}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {Object.entries(MODULES).map(([moduleKey, module]) => (
                <Fragment key={moduleKey}>
                  <tr
                    className="bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                    onClick={() => toggleModule(moduleKey)}
                  >
                    <td
                      className="p-3 border font-semibold text-gray-700"
                      colSpan={2 + STANDARD_ACTIONS.length}
                    >
                      <div className="flex items-center justify-between">
                        <span>{module.label}</span>
                        {expandedModules[moduleKey] ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </div>
                    </td>
                  </tr>

                  {expandedModules[moduleKey] &&
                    module.submodules.map(sub => {
                      const allRowChecked = STANDARD_ACTIONS.every(
                        action => localPerms[moduleKey]?.[sub]?.[action]
                      )
                      return (
                        <tr
                          key={`${moduleKey}-${sub}`}
                          className="hover:bg-gray-50 transition-colors"
                        >
                          <td className="p-3 border text-center">
                            <input
                              type="checkbox"
                              checked={allRowChecked}
                              onChange={e =>
                                handleSelectRow(moduleKey, sub, e.target.checked)
                              }
                              className="w-4 h-4"
                              title="Select all actions in this row"
                            />
                          </td>
                          <td className="p-3 border capitalize font-medium text-gray-700 pl-4">
                            {sub}
                          </td>
                          {STANDARD_ACTIONS.map(action => (
                            <td key={action} className="text-center border">
                              <input
                                aria-label="Permission Checkbox"
                                type="checkbox"
                                checked={localPerms[moduleKey]?.[sub]?.[action] || false}
                                onChange={() => handleToggle(moduleKey, sub, action)}
                                className="w-4 h-4 cursor-pointer"
                              />
                            </td>
                          ))}
                        </tr>
                      )
                    })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>

        <DialogFooter className="mt-6 flex justify-end gap-3 border-t pt-4">
          <Button variant="outline" onClick={onClose} className="min-w-[100px]">
            Cancel
          </Button>
          <Button onClick={handleSave} className="min-w-[120px]">
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}