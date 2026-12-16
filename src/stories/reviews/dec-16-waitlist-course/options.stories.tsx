import { type ReactNode, useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { BookingActionBar, StepFooter } from "@/components/kiosk/booking/booking-review-sections";
import { CoursePickerDialog, CourseSegments, CourseStepScreen } from "@/components/kiosk/waitlist/course-choice";
import { type Transport, WaitlistGroupSizeScreen } from "@/components/kiosk/waitlist/group-size-screen";
import { WAITLIST_COURSES, waitlistCourseName } from "@/data/waitlist-courses";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskFrame, withKioskSession } from "@/kiosk/story-helpers";

/**
 * **Waitlist course, Dec 16.** Weston, Dec 15: “I'd like to get away from calling it subcourse…
 * people don't know what a subcourse is.” Every option says **Course**. They differ in how the
 * course is picked. Today's button never opened anything; it quietly chose “Main Course Only”.
 *
 * Course names are placeholders until we have a real club's list.
 */
const meta: Meta = {
    title: "Reviews/Dec 16 – Waitlist course/Options",
    parameters: { layout: "fullscreen" },
    decorators: [withKioskSession(), withKioskFrame()],
};
export default meta;
type Story = StoryObj;

/** The step's footer, as in the prototype: Go Back / Continue over the nav rail. */
const Step = ({ children, canContinue, onContinue, backOnly }: { children: ReactNode; canContinue: boolean; onContinue?: () => void; backOnly?: boolean }) => (
    <KioskScreen
        footer={
            <StepFooter>
                <BookingActionBar
                    onBack={() => {}}
                    onBook={backOnly ? undefined : (onContinue ?? (() => {}))}
                    bookLabel="Continue"
                    isBookDisabled={!canContinue}
                />
                <GlobalNav />
            </StepFooter>
        }
    >
        {children}
    </KioskScreen>
);

const useParty = () => {
    const [groupSize, setGroupSize] = useState<number | null>(2);
    const [transport, setTransport] = useState<Transport | null>("cart");
    return { groupSize, onGroupSizeChange: setGroupSize, transport, onTransportChange: setTransport };
};

/** Today: “Subcourse”, and a button that picks “Main Course Only” without asking. */
export const Today: Story = {
    name: "Today · Subcourse",
    render: function TodayStory() {
        const party = useParty();
        const [course, setCourse] = useState<string | null>(null);
        return (
            <Step canContinue={!!course}>
                <WaitlistGroupSizeScreen
                    {...party}
                    course={course}
                    onSelectCourse={() => setCourse("Main Course Only")}
                    courseLabel="Subcourse"
                    selectCourseLabel="Select Subcourse"
                />
            </Step>
        );
    },
};

/**
 * **A · Same layout, real picker.** The smallest change: the words become Course and Select
 * course, and the button opens a list of courses. Now in the prototype.
 */
export const OptionA: Story = {
    name: "A · Select course opens a picker",
    render: function OptionAStory() {
        const party = useParty();
        const [course, setCourse] = useState<string | null>(null);
        const [isOpen, setIsOpen] = useState(false);
        return (
            <Step canContinue={!!course}>
                <WaitlistGroupSizeScreen {...party} course={waitlistCourseName(course)} onSelectCourse={() => setIsOpen(true)} />
                <CoursePickerDialog
                    key={String(isOpen)}
                    isOpen={isOpen}
                    onOpenChange={setIsOpen}
                    value={course}
                    onConfirm={(id) => {
                        setCourse(id);
                        setIsOpen(false);
                    }}
                />
            </Step>
        );
    },
};

/** A, with the picker open: one row per course, Done once one is picked. */
export const OptionAPickerOpen: Story = {
    name: "A · Picker open",
    render: function OptionAOpenStory() {
        const party = useParty();
        const [isOpen, setIsOpen] = useState(true);
        return (
            <Step canContinue={false}>
                <WaitlistGroupSizeScreen {...party} course={null} onSelectCourse={() => setIsOpen(true)} />
                <CoursePickerDialog isOpen={isOpen} onOpenChange={setIsOpen} value={WAITLIST_COURSES[0].id} onConfirm={() => setIsOpen(false)} />
            </Step>
        );
    },
};

/**
 * **B · Courses on the screen (recommended).** Course becomes a third joined selector, like Group
 * Size and Transportation above it. One tap, nothing hidden behind a button, and the same
 * pattern three times in a row.
 */
export const OptionB: Story = {
    name: "B · Course on the screen",
    render: function OptionBStory() {
        const party = useParty();
        const [course, setCourse] = useState<string | null>(null);
        return (
            <Step canContinue={!!course}>
                <WaitlistGroupSizeScreen {...party} courseSection={<CourseSegments value={course} onChange={setCourse} />} />
            </Step>
        );
    },
};

/**
 * **C · Course first, its own step.** Where you play is asked before anything else, with big
 * cards; one tap moves on. The party-size step then shows the course under the venue. A club
 * with one course skips the step. This may also be the step Weston felt was missing after
 * Join Waitlist.
 */
export const OptionCCourseStep: Story = {
    name: "C · 1 Which course?",
    render: function OptionCStory() {
        const [course, setCourse] = useState<string | null>(null);
        return (
            <Step canContinue={!!course} backOnly>
                <CourseStepScreen value={course} onSelect={setCourse} />
            </Step>
        );
    },
};

/** C, step two: no course question; the chosen course sits under the venue. */
export const OptionCPartyStep: Story = {
    name: "C · 2 Then party size",
    render: function OptionCPartyStory() {
        const party = useParty();
        return (
            <Step canContinue>
                <WaitlistGroupSizeScreen {...party} courseSection={null} resource="Main Course · 18 holes" />
            </Step>
        );
    },
};
