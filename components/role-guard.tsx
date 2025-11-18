"use client"

import React, { useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import type { UserRole, PermissionAction } from "@/types/User";

interface PermissionRequirement {
  module: string;
  submodule: string;
  action: PermissionAction;
}

interface RoleGuardProps {
  children: React.ReactNode;
  requiredRole?: UserRole;
  requiredPermission?: PermissionRequirement | PermissionRequirement[];
  fallback?: React.ReactNode;
}

export function RoleGuard({ children, requiredRole, requiredPermission, fallback }: RoleGuardProps) {
  const { user, isLoading, hasPermission, hasRole } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const redirected = useRef(false);

  useEffect(() => {
    if (isLoading || redirected.current) return;

    // Skip redirect if already on login page
    if (!user && pathname !== "/login") {
      redirected.current = true;
      router.replace("/login");
    }
  }, [user, isLoading, router, pathname]);

  // Show loading spinner while auth is loading
  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
      </div>
    );
  }

  // Always allow login page to render children
  if (pathname === "/login") {
    return <>{children}</>;
  }

  // Handle role/permission checks
  const permissionsArray = requiredPermission
    ? Array.isArray(requiredPermission)
      ? requiredPermission
      : [requiredPermission]
    : [];

  const hasAccess =
    user &&
    ((!requiredRole && !requiredPermission) ||
      (requiredRole && hasRole(requiredRole)) ||
      (permissionsArray.length > 0 &&
        permissionsArray.some(
          (perm) => user.permissions?.[perm.module]?.[perm.submodule]?.[perm.action]
        )));

  if (!hasAccess) return fallback || <div></div>;

  return <>{children}</>;
}