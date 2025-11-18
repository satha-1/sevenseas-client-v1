"use client"

import React, { useState } from "react"
import axios from "axios"
import {
  UserPlus,
  Search,
  Filter,
  MoreHorizontal,
  Edit,
  Trash2,
  Shield,
  Mail,
  Phone,
  Calendar,
  Clock,
} from "lucide-react"
import { format } from "date-fns"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { RoleGuard } from "@/components/role-guard"
import { useAuth } from "@/contexts/auth-context"
import { UserRole } from "@/types/User"
import { CreateUserDialog } from "@/components/create-user-dialog"
import { EditUserDialog } from "@/components/edit-user-dialog"
import { ChangeRoleDialog } from "@/components/change-role-dialog"
import { DeleteUserDialog } from "@/components/delete-user-dialog"
import { User } from "@/types/User"
import { UserPermission, PermissionAction, MODULES, STANDARD_ACTIONS,SubModulePermissions } from "@/types/User";
import { ChevronDown } from "lucide-react"
import PermissionModal from "@/components/permission-modal"
import { toast } from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useSearchParams } from 'next/navigation';

const API_URL = process.env.NEXT_PUBLIC_API_URL
interface UserWithUIPermissions extends User {
  _uiPermissions: Record<PermissionAction, boolean>;
}

export default function UsersPage() {
  const { getAllUsers/*, hasPermission*/ } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRole, setSelectedRole] = useState<string>("all")
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showEditDialog, setShowEditDialog] = useState(false)
  const [showRoleDialog, setShowRoleDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [selectedUser, setSelectedUser] = useState<string | null>(null)
  const [showPermModal, setShowPermModal] = useState(false);

  const [allUsers, setAllUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  React.useEffect(() => {
    const initialExpanded: Record<string, Record<string, boolean>> = {};
  
    allUsers.forEach((user) => {
      const u = user as UserWithUIPermissions; // cast to UserWithUIPermissions
      initialExpanded[u.id] = {};
  
      Object.entries(u._uiPermissions).forEach(([action, isActive]) => {
        const module = MODULES[action]?.label || "general";
        initialExpanded[u.id][module] = false;
      });
    });
  
    setExpandedModules(initialExpanded);
  }, [allUsers]);  

   // Fetch users
   React.useEffect(() => {
    let mounted = true
    getAllUsers().then((users) => {
      if (!mounted) return

      const normalizedUsers: UserWithUIPermissions[] = users.map((user) => ({
        ...user,
        _uiPermissions: getUserPermissionsForModal(user),
      }))

      setAllUsers(normalizedUsers)
    })

    return () => {
      mounted = false
    }
  }, [])

  // Helper: Convert User.permissions to flat PermissionAction map for modal
  const getUserPermissionsForModal = (user: User): Record<PermissionAction, boolean> => {
    const perms: Record<PermissionAction, boolean> = {} as Record<PermissionAction, boolean>

    Object.entries(MODULES).forEach(([moduleKey, module]) => {
      module.submodules.forEach((sub) => {
        STANDARD_ACTIONS.forEach((action) => {
          perms[action] = user.permissions?.[moduleKey]?.[sub]?.[action] ?? false
        })
      })
    })

    return perms
  }

  const getUserWithUIPermissions = (user: User): UserWithUIPermissions => {
    console.log("Getting UI permissions for user:", user)
    return {
      ...user,
      _uiPermissions: getUserPermissionsForModal(user),
    }
  }  

  const mapUIPermissionsToModal = (user: UserWithUIPermissions): UserPermission[] => {
    return Object.entries(MODULES).map(([moduleKey, module]) => {
      const submodules = module.submodules.map(sub => {
        const actions: Record<PermissionAction, boolean> = {} as Record<PermissionAction, boolean>;
        STANDARD_ACTIONS.forEach(action => {
          actions[action] = user._uiPermissions[action] ?? false;
        });
        return { name: sub, actions };
      });
  
      return {
        label: module.label,
        module: moduleKey,
        submodules,
      };
    });
  };  

  // Helper: Update hierarchical permissions from modal
  const updateUserPermissions = (userId: string, updatedPerms: Record<PermissionAction, boolean>) => {
    setAllUsers(prev =>
      prev.map(user => {
        if (user.id !== userId) return user
  
        const newPermissions: Record<string, SubModulePermissions> = { ...user.permissions }
  
        Object.entries(updatedPerms).forEach(([action, isActive]) => {
          Object.entries(MODULES).forEach(([moduleKey, module]) => {
            module.submodules.forEach((sub) => {
              if (!newPermissions[moduleKey]) newPermissions[moduleKey] = {}
              if (!newPermissions[moduleKey][sub]) newPermissions[moduleKey][sub] = {}
              newPermissions[moduleKey][sub][action as PermissionAction] = isActive
            })
          })
        })        
  
        return { ...user, permissions: newPermissions, _uiPermissions: updatedPerms }
      })
    )
  }  

  // Helper: Save permissions to backend
  const savePermissions = async (user: UserWithUIPermissions) => {
    try {
      await axios.put(`${API_URL}/auth/set-permissions/${user.id}`, {
        userId: user.id,
        role: user.role,
        permissions: user.permissions,
      })
      toast.success("Permissions updated successfully for");
      // Redirect to same page but with tab query
      router.push("/users?tab=set-permissions");
      window.location.reload();
      /*toast(
        title: "User Updated",
        description: `Permissions for ${user.name} updated.`,
      })*/
    } catch (err: any) {
      toast.error(err.response?.data?.error || "An error occurred while saving");
      /*toast(
        title: "Failed to Save",
        description: err.response?.data?.error || "An error occurred while saving.",
        variant: "destructive",
      })*/
    }
  }

  const filteredUsers = allUsers.filter((user: User) => {
    const matchesSearch =
      searchQuery === "" ||
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (user.address && user.address.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (user.lastActive && user.lastActive.toLowerCase().includes(searchQuery.toLowerCase()))

    const matchesRole = selectedRole === "all" || user.role === selectedRole

    return matchesSearch && matchesRole
  })

  const getRoleBadgeStyle = (role: UserRole) => {
    switch (role) {
      case "super_admin":
        return "bg-red-100 text-red-800 border-red-200"
      case "admin":
        return "bg-orange-100 text-orange-800 border-orange-200"
      case "sales_manager":
        return "bg-blue-100 text-blue-800 border-blue-200"
      case "assistant_sales_manager":
        return "bg-green-100 text-green-800 border-green-200"
      case "sales_executive":
        return "bg-purple-100 text-purple-800 border-purple-200"
      case "recovery_officer":
        return "bg-yellow-100 text-yellow-800 border-yellow-200"
      case "customer":
        return "bg-gray-100 text-gray-800 border-gray-200"
      case "accountant":
        return "bg-teal-100 text-teal-800 border-teal-200"
      case "assistant_accountant":
        return "bg-cyan-100 text-cyan-800 border-cyan-200"
      case "legal_officer":
        return "bg-pink-100 text-pink-800 border-pink-200"
      case "development_officer":
        return "bg-lime-100 text-lime-800 border-lime-200"
      default:
        return ""
    }
  }

  const getRoleDisplayName = (role: UserRole) => {
    switch (role) {
      case "super_admin":
        return "Operations Manager"
      case "admin":
        return "Director"
      case "sales_manager":
        return "Sales Manager"
      case "assistant_sales_manager":
        return "Assistant Sales Manager"
      case "sales_executive":
        return "Sales Executive"
      case "recovery_officer":
        return "Recovery Officer"
      case "customer":
        return "Customer"
      case "accountant":
        return "Accountant"
      case "assistant_accountant":
        return "Assistant Accountant"
      case "legal_officer":
        return "Legal Officer"
      case "development_officer":
        return "Development Officer"
      default:
        return role
    }
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A"
    try {
      return format(new Date(dateString), "MMM d, yyyy")
    } catch (e) {
      return "Invalid date"
    }
  }

  const formatLastActiveDateTime = (lastActive?: string): string => {
    if (!lastActive) return "N/A"

    const date = new Date(lastActive)
    
    const options: Intl.DateTimeFormatOptions = {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }

    return new Intl.DateTimeFormat('en-US', options).format(date)
  }


  const formatDateTime = (dateString?: string) => {
    if (!dateString) return "N/A"
    try {
      return format(new Date(dateString), "MMM d, yyyy h:mm a")
    } catch (e) {
      return "Invalid date"
    }
  } 

  // Handle user selection for dialogs
  const handleUserAction = (userId: string, action: "edit" | "role" | "delete") => {
    setSelectedUser(userId)

    switch (action) {
      case "edit":
        setShowEditDialog(true)
        break
      case "role":
        setShowRoleDialog(true)
        break
      case "delete":
        setShowDeleteDialog(true)
        break
    }
  }

  const [expandedModules, setExpandedModules] = useState<Record<string, Record<string, boolean>>>({});

  const updateUserRole = (userId: string, newRole: UserRole) => {
    setAllUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
    );
  }; 

  // Returns nested { moduleKey: { submodule: { action: boolean } } } for the modal
const getUserPermissionsForModalNested = (user: User) => {
  const perms: Record<string, Record<string, Record<PermissionAction, boolean>>> = {}

  Object.entries(MODULES).forEach(([moduleKey, module]) => {
    perms[moduleKey] = {}
    module.submodules.forEach((sub) => {
      perms[moduleKey][sub] = {} as Record<PermissionAction, boolean>
      STANDARD_ACTIONS.forEach((action) => {
        perms[moduleKey][sub][action] = user.permissions?.[moduleKey]?.[sub]?.[action] ?? false
      })
    })
  })
  return perms
}
const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "all-users";

  return (
    <RoleGuard 
  requiredPermission={{ 
    module: "administration",       // the module name from your MODULES object
    submodule: "User Management",         // the submodule
    action: "index"             // the PermissionAction
  }}
>
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">User Management</h1>
            <p className="text-muted-foreground">Manage system users and their roles</p>
          </div>
          {/*hasPermission("create_user") && */(
            <RoleGuard
            requiredPermission={{
              module: "administration",
              submodule: "User Management",
              action: "create"
            }}
          >
            <Button onClick={() => setShowCreateDialog(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Add User
            </Button>
            </RoleGuard>
          )}
        </div>

        <Tabs defaultValue={initialTab} className="space-y-4">
          <div className="flex items-center justify-between">
            <TabsList>
            <TabsTrigger value="all-users">All Users</TabsTrigger>
        <TabsTrigger value="active-users">Active Users</TabsTrigger>
        <TabsTrigger value="user-activity">User Activity</TabsTrigger>
        <TabsTrigger value="set-permissions">Set Permissions</TabsTrigger>
            </TabsList>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search users..."
                  className="w-[250px] pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                  <DropdownMenuItem onClick={() => setSelectedRole("all")}>All Roles</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setSelectedRole("super_admin")}>Operations Manager</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("admin")}>Director</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("sales_manager")}>Sales Manager</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("assistant_sales_manager")}>Assistant Sales Manager</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("sales_executive")}>Sales Executive</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("recovery_officer")}>Recovery Officer</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("accountant")}>Accountant</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("assistant_accountant")}>Assistant Accountant</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("legal_officer")}>Legal Officer</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("development_officer")}>Development Officer</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setSelectedRole("customer")}>Customer</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <TabsContent value="all-users" className="space-y-4">
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Address</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead>Join Date</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-6 text-muted-foreground">
                          No users found matching your criteria
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredUsers.map((user: User) => (
                        <TableRow key={user.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar>
                                <AvatarImage src={user.avatar || "/placeholder.svg"} />
                                <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{user.name}</p>
                                <p className="text-xs text-muted-foreground">{user.email}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={getRoleBadgeStyle(user.role)}>
                              {getRoleDisplayName(user.role)}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {user.assignedSites && user.assignedSites.length > 0 ? (
                              <p className="text-xs text-muted-foreground">
                                {user.assignedSites.join(", ")}
                              </p>
                            ) : (
                              <p className="text-xs text-muted-foreground">No assigned sites</p>
                            )}
                          </TableCell>
                          <TableCell>{formatLastActiveDateTime(user.lastActive)}</TableCell>
                          <TableCell>{formatDate(user.joinDate)}</TableCell>
                          <TableCell>{user.contactNumber || "—"}</TableCell>
                          <TableCell className="text-right">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {/*hasPermission*/("edit_user") && (
                                    <RoleGuard
                                    requiredPermission={{
                                      module: "administration",
                                      submodule: "User Management",
                                      action: "update"
                                    }}
                                  >
                                  <DropdownMenuItem onClick={() => handleUserAction(user.id, "edit")}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit User
                                  </DropdownMenuItem>
                                  </RoleGuard>
                                )}
                                {/*hasPermission*/("assign_roles") && (
                                  <RoleGuard
                                  requiredPermission={{
                                    module: "administration",
                                    submodule: "User Management",
                                    action: "update"
                                  }}
                                >{/*
                                  <DropdownMenuItem onClick={() => handleUserAction(user.id, "role")}>
                                    <Shield className="mr-2 h-4 w-4" />
                                    Change Role
                                </DropdownMenuItem>*/}
                                  </RoleGuard>
                                )}
                                {/*hasPermission*/("delete_user") && (
                                  <>
                                  <RoleGuard
                                    requiredPermission={{
                                      module: "administration",
                                      submodule: "User Management",
                                      action: "delete"
                                    }}
                                  >
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => handleUserAction(user.id, "delete")}
                                      className="text-red-600"
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" />
                                      Delete User
                                    </DropdownMenuItem>
                                    </RoleGuard>
                                  </>
                                )}
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="active-users" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Active Users</CardTitle>
                <CardDescription>Users who have logged in within the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredUsers
                    .filter((user: User) => {
                      if (!user.lastActive) return false
                      const lastActive = new Date(user.lastActive)
                      const thirtyDaysAgo = new Date()
                      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
                      return lastActive >= thirtyDaysAgo
                    })
                    .map((user: User) => (
                      <Card key={user.id}>
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={user.avatar || "/placeholder.svg"} />
                              <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <h3 className="font-medium">{user.name}</h3>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Mail className="h-3 w-3" />
                                <span>{user.email}</span>
                              </div>
                              {user.contactNumber && (
                                <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                  <Phone className="h-3 w-3" />
                                  <span>{user.contactNumber}</span>
                                </div>
                              )}
                              <div className="mt-2">
                                <Badge variant="outline" className={getRoleBadgeStyle(user.role)}>
                                  {getRoleDisplayName(user.role)}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-2">
                                <Clock className="h-3 w-3" />
                                <span>Last active: {formatDateTime(user.lastActive)}</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="set-permissions" className="space-y-4">
  <Card>
    <CardContent className="p-0 overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Permissions</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {filteredUsers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                No users found matching your criteria
              </TableCell>
            </TableRow>
          ) : (
            filteredUsers.map((user: User) => {
              const u = getUserWithUIPermissions(user); // u is UserWithUIPermissions
              const userPermissions = mapUIPermissionsToModal(u);            
              return (
                <TableRow key={user.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar>
                        <AvatarImage src={user.avatar || "/placeholder.svg"} />
                        <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="outline"
        size="sm"
        className={`flex items-center gap-2 ${getRoleBadgeStyle(user.role)}`}
      >
        {getRoleDisplayName(user.role)}
        <ChevronDown className="h-4 w-4" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "super_admin")}
      >
        Operations Manager
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "admin")}
      >
        Director
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "sales_manager")}
      >
        Sales Manager
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "assistant_sales_manager")}
      >
        Assistant Sales Manager
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "sales_executive")}
      >
        Sales Executive
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "recovery_officer")}
      >
        Recovery Officer
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "accountant")}
      >
        Accountant
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "assistant_accountant")}
      >
        Assistant Accountant
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "legal_officer")}
      >
        Legal Officer
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "development_officer")}
      >
        Development Officer
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => updateUserRole(user.id, "customer")}
      >
        Customer
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</TableCell>
<TableCell>
<RoleGuard
                                    requiredPermission={{
                                      module: "administration",
                                      submodule: "User Management",
                                      action: "view"
                                    }}
                                  >
  <Button
    variant="outline"
    size="sm"
    onClick={() => {
      setSelectedUser(user.id);
      setShowPermModal(true);
    }}    
  >
    Permissions
  </Button>
  </RoleGuard>
</TableCell>

<PermissionModal
  open={showPermModal && selectedUser === user.id}
  onClose={() => setShowPermModal(false)}
  userId={selectedUser}
  userName={user.name}
  userRole={user.role}
  userPermissions={selectedUser === user.id ? getUserPermissionsForModalNested(user) : undefined} // <-- pass nested permissions
  onSave={(updatedPerms) => {
    if (!selectedUser) return;

    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.id !== selectedUser) return u;

        const newPermissions: Record<string, SubModulePermissions> = { ...u.permissions };

        Object.entries(updatedPerms).forEach(([moduleKey, submodules]) => {
          if (!newPermissions[moduleKey]) newPermissions[moduleKey] = {};
          Object.entries(submodules).forEach(([sub, actions]) => {
            if (!newPermissions[moduleKey][sub]) newPermissions[moduleKey][sub] = {};
            Object.entries(actions).forEach(([action, isActive]) => {
              newPermissions[moduleKey][sub][action as PermissionAction] = isActive;
            });
          });
        });
        return { ...user, permissions: newPermissions, _uiPermissions: getUserPermissionsForModal({ ...user, permissions: newPermissions }) };
      })
    );
  }}
/>
      <TableCell>
      <RoleGuard
                                    requiredPermission={{
                                      module: "administration",
                                      submodule: "User Management",
                                      action: "update"
                                    }}
                                  >
        <Button variant="outline" size="sm" onClick={() => savePermissions(u)}>
          Save
        </Button>
        </RoleGuard>
      </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </CardContent>
  </Card>
</TabsContent>
        </Tabs>
      </div>

      {/* Dialogs for user management */}
      {showCreateDialog && <CreateUserDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} />}

      {showEditDialog && selectedUser && (
        <EditUserDialog open={showEditDialog} onOpenChange={setShowEditDialog} userId={selectedUser} />
      )}

      {showRoleDialog && selectedUser && (
        <ChangeRoleDialog open={showRoleDialog} onOpenChange={setShowRoleDialog} userId={selectedUser} />
      )}

      {showDeleteDialog && selectedUser && (
        <DeleteUserDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog} userId={selectedUser} />
      )}
    </RoleGuard>
  )
}
