"use client";

import type { ReactNode } from "react";
import { BookingReviewSection } from "@/components/kiosk/booking/booking-review-sections";
import { VenueSummary } from "@/components/kiosk/booking/booking-summary";
import { GroupSizeSelector, TransportSelector } from "@/components/kiosk/booking/segmented-selector";
import { KioskButton } from "@/components/kiosk/kiosk-button";

export type Transport = "walking" | "cart";

/**
 * Group Size, Transportation and Course for a waitlist entry.
 *
 * Group Size is where the standby board's "4 players" comes from, so it runs
 * 1–8 with the last segment open-ended ("8+"), matching what the board can
 * display. The caller owns Continue, which should wait for every answer.
 *
 * "Course", not "Subcourse" (Weston, Dec 15): subcourse is TenFore's word, and
 * golfers don't know it. By default the section is a "Select course" button
 * that the caller wires to a picker. `courseSection` replaces it with another
 * way of asking (see Reviews › Dec 16 – Waitlist course), and `null` leaves it
 * out, for a club with one course or when the course was asked a step earlier.
 */
export const WaitlistGroupSizeScreen = ({
    groupSize,
    onGroupSizeChange,
    transport,
    onTransportChange,
    course,
    onSelectCourse,
    courseLabel = "Course",
    selectCourseLabel = "Select course",
    courseSection,
    venueName = "Falls Road Golf Course",
    resource,
}: {
    groupSize: number | null;
    onGroupSizeChange: (size: number) => void;
    transport: Transport | null;
    onTransportChange: (transport: Transport) => void;
    /** The chosen course's name, shown on the button. */
    course?: string | null;
    onSelectCourse?: () => void;
    courseLabel?: string;
    selectCourseLabel?: string;
    /** Replaces the default course section; `null` hides it. */
    courseSection?: ReactNode;
    venueName?: string;
    /** A line under the venue, such as the course already chosen. */
    resource?: string;
}) => (
    <div className="flex flex-col">
        <BookingReviewSection className="border-t-0 pt-10">
            <VenueSummary
                venueName={venueName}
                address="MCG Golf Courses"
                resource={resource}
                date="Thursday, January 8th, 2026"
                duration="2 hours"
                startTime="6:00AM – 9:00AM"
            />
        </BookingReviewSection>
        <BookingReviewSection>
            <GroupSizeSelector value={groupSize} onChange={onGroupSizeChange} max={8} isOpenEnded />
        </BookingReviewSection>
        <BookingReviewSection>
            <TransportSelector value={transport} onChange={onTransportChange} />
        </BookingReviewSection>
        {courseSection === undefined ? (
            <BookingReviewSection>
                <div className="flex flex-col gap-4">
                    <h3 className="text-2xl font-bold text-primary">{courseLabel}</h3>
                    <KioskButton size="xl" isFullWidth onPress={onSelectCourse} className="text-primary">
                        {course ?? selectCourseLabel}
                    </KioskButton>
                </div>
            </BookingReviewSection>
        ) : (
            courseSection !== null && <BookingReviewSection>{courseSection}</BookingReviewSection>
        )}
    </div>
);
