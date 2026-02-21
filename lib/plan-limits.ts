import type { Profile } from "./types";

export const PLAN_LIMITS = {
  free: {
    projects: 1,
    testimonials: 25,
    widgets: 1,
    videoMinutes: 1,
    teamMembers: 0,
    removeBranding: false,
  },
  pro: {
    projects: 3,
    testimonials: 500,
    widgets: 10,
    videoMinutes: 5,
    teamMembers: 3,
    removeBranding: true,
  },
  agency: {
    projects: -1,
    testimonials: -1,
    widgets: -1,
    videoMinutes: 15,
    teamMembers: -1,
    removeBranding: true,
  },
} as const;

type Plan = keyof typeof PLAN_LIMITS;

function isWithinLimit(limit: number, current: number): boolean {
  if (limit === -1) return true;
  return current < limit;
}

export function canCreateProject(plan: Plan, currentCount: number): boolean {
  return isWithinLimit(PLAN_LIMITS[plan].projects, currentCount);
}

export function canSubmitTestimonial(plan: Plan, currentCount: number): boolean {
  return isWithinLimit(PLAN_LIMITS[plan].testimonials, currentCount);
}

export function canCreateWidget(plan: Plan, currentCount: number): boolean {
  return isWithinLimit(PLAN_LIMITS[plan].widgets, currentCount);
}

export function canAddTeamMember(plan: Plan, currentCount: number): boolean {
  return isWithinLimit(PLAN_LIMITS[plan].teamMembers, currentCount);
}

export function getMaxVideoDuration(plan: Plan): number {
  return PLAN_LIMITS[plan].videoMinutes * 60;
}

export function canRemoveBranding(plan: Plan): boolean {
  return PLAN_LIMITS[plan].removeBranding;
}

export function getPlanFromProfile(profile: Profile): Plan {
  return profile.plan;
}

export function getLimitDisplay(limit: number): string {
  return limit === -1 ? "Unlimited" : String(limit);
}
