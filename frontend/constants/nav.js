import { LayoutDashboard, Users, Car, FolderOpen, UserPlus, UserCog, Briefcase, ClipboardCheck } from "lucide-react";

export const NAV_GROUPS = [
  { title: "Onboarding", items: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/drivers", label: "Drivers", icon: Users },
    { to: "/onboard", label: "Onboard New", icon: UserPlus },
    { to: "/documents", label: "Documents", icon: FolderOpen },
    { to: "/vehicles", label: "Vehicles", icon: Car },
  ] },
  { title: "Audit", items: [
    { to: "/audit/daily-reports", label: "Daily Reports", icon: ClipboardCheck },
  ] },
  { title: "Staff", items: [
    { to: "/staff", label: "Staff", icon: UserCog },
    { to: "/employees", label: "Employees", icon: Briefcase },
  ] },
];
export const NAV_BOTTOM = [];
