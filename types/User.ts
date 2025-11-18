// -----------------------------
//  User Roles and Titles
// -----------------------------
export type UserRole =
  | "super_admin"
  | "admin"
  | "sales_manager"
  | "assistant_sales_manager"
  | "sales_executive"
  | "recovery_officer"
  | "accountant"
  | "customer"
  | "legal_officer"
  | "assistant_accountant"
  | "development_officer"


export type UserTitle =
  | "Mr."
  | "Ms."
  | "Mrs."
  | "Dr."
  | "Prof."
  | "Eng."
  | "Ir."
  | "Other";

// -----------------------------
//  Permission Actions
// -----------------------------
export type PermissionAction =
  | "index"
  | "view"
  | "create"
  | "update"
  | "delete"
  | "approve"
  | "manage"
  | "assign";

// -----------------------------
//  Module & Submodule Permission Structure
// -----------------------------
export type ModulePermissions = {
  [action in PermissionAction]?: boolean;
};

export type SubModulePermissions = {
  [submodule: string]: ModulePermissions;
};

// -----------------------------
//  User Interface
// -----------------------------
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  address?: string;
  bio?: string;
  birthdate?: string | Date;
  joinDate?: string;
  lastActive: string;
  assignedSites?: string[];
  assignedTeams?: string[];
  contactNumber?: string;
  password?: string;

  /**
   * Hierarchical permissions
   * Example:
   * permissions = {
   *   "Main Navigation": {
   *     Dashboard: { view: true },
   *     Sites: { view: true },
   *   },
   *   "Sales Management": {
   *     "Team Assignment": { assign: true },
   *   },
   * }
   */
  permissions: Record<string, SubModulePermissions>;
  logged_before?: boolean;
  mustChangePassword?: boolean;
  settings?: {
    theme?: "light" | "dark" | "system";
    language?: string;
    notifications?: {
      email: boolean;
      push: boolean;
      marketing: boolean;
      security: boolean;
    };
  };
}

// -----------------------------
//  UI-Friendly Structure for Permission Modals
// -----------------------------
export interface UserPermission {
  label: string; // Module label (e.g. 'Main Navigation')
  module: string; // Key for the module (e.g. 'main_navigation')
  submodules: {
    name: string; // e.g. 'Dashboard'
    actions: Record<PermissionAction, boolean>;
  }[];
}

// -----------------------------
//  Standard Actions
// -----------------------------
export const STANDARD_ACTIONS: PermissionAction[] = [
  "index",
  "view",
  "create",
  "update",
  "delete",
  "approve",
  "manage",
  "assign",
];

// -----------------------------
//  Modules & Submodules Definition
// -----------------------------
//
//  Main modules = Sidebar groups
//  Submodules = Individual pages/features
//
export const MODULES: Record<string, { label: string; submodules: string[] }> = {
  // --- Main Navigation ---
  main_navigation: {
    label: "Main Navigation",
    submodules: [
      "Dashboard",
      "Sites (All)",
      "Sites (Assigned)",
      "Property Management",
      "Agreements",
      "Deed Process",
      "Payments",
      "Cost Management",
      "Account Management",
      "Clients",
      "Discount Requests"
    ],
  },

    // --- Sales Management ---
    sales_management: {
      label: "Sales Management",
      submodules: [
        "Team Assignment",
        "Team Management",
        "Discount Management",
        "Request Commission",
        "Commission Requests",
        "My Commissions",         
        "Withdrawal Requests",    
      ],
    },
  
  // --- Analytics & Reporting ---
  analytics_reporting: {
    label: "Analytics & Reporting",
    submodules: ["Sales Performance", "Reports", "Realtime Analysis"],
  },

  // --- Administration ---
  administration: {
    label: "Administration",
    submodules: ["User Management", "Settings"],
  },

  // --- Support ---
  support: {
    label: "Support",
    submodules: ["Help & Support"],
  },
};