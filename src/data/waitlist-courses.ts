/**
 * The courses a waitlist entry can be for (Dec 16).
 *
 * TenFore calls these "subcourses"; golfers don't, so the kiosk says "Course".
 * The names are placeholders until we have a real club's list. The last entry
 * is a waitlist-only choice: a group that will play either course gets the
 * first tee that opens on any of them.
 */
export interface WaitlistCourse {
    id: string;
    name: string;
    /** One short line: holes, or what the choice means. */
    detail: string;
}

export const WAITLIST_COURSES: WaitlistCourse[] = [
    { id: "main", name: "Main Course", detail: "18 holes" },
    { id: "executive", name: "Executive 9", detail: "9 holes" },
    { id: "either", name: "Either course", detail: "First tee that opens" },
];

export const waitlistCourseName = (id: string | null) => WAITLIST_COURSES.find((c) => c.id === id)?.name ?? null;
