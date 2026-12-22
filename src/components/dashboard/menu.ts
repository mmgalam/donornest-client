import type { IconType } from "react-icons";
import {
  FiDroplet,
  FiGrid,
  FiList,
  FiPlusCircle,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import type { Role } from "@/types";

export type MenuItem = {
  href: string;
  label: string;
  Icon: IconType;
  badge?: string;
};

const dashboard: MenuItem = {
  href: "/dashboard",
  label: "Dashboard",
  Icon: FiGrid,
};

const profile: MenuItem = {
  href: "/dashboard/profile",
  label: "Profile",
  Icon: FiUser,
};

const allDonationRequests: MenuItem = {
  href: "/dashboard/all-blood-donation-request",
  label: "All Blood Donation Requests",
  Icon: FiDroplet,
};

export const MENU: Record<Role, MenuItem[]> = {
  donor: [
    dashboard,
    {
      href: "/dashboard/my-donation-requests",
      label: "My Donation Requests",
      Icon: FiList,
    },
    {
      href: "/dashboard/create-donation-request",
      label: "Create Donation Request",
      Icon: FiPlusCircle,
    },
    profile,
  ],
  volunteer: [
    dashboard,
    { ...allDonationRequests, badge: "Status" },
    profile,
  ],
  admin: [
    dashboard,
    { href: "/dashboard/all-users", label: "All Users", Icon: FiUsers },
    allDonationRequests,
    profile,
  ],
};