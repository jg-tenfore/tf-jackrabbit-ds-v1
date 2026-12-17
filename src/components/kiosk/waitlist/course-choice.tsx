"use client";

import { useState } from "react";
import { CheckCircle } from "@untitledui/icons";
import { DialogSplitFooter, KioskDialog } from "@/components/kiosk/modals/kiosk-dialog";
import { WAITLIST_COURSES, type WaitlistCourse } from "@/data/waitlist-courses";
import { cx } from "@/utils/cx";

/**
 * Three ways to ask which course a waitlist entry is for (Reviews › Dec 16 –
 * Waitlist course). All three say "Course", never "Subcourse".
 */

/**
 * Option A: the picker the "Select course" button opens. One row per course;
 * Done is enabled once a row is picked.
 */
export const CoursePickerDialog = ({
    isOpen,
    onOpenChange,
    value,
    onConfirm,
    courses = WAITLIST_COURSES,
}: {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    value: string | null;
    onConfirm: (courseId: string) => void;
    courses?: WaitlistCourse[];
}) => {
    const [selectedId, setSelectedId] = useState<string | null>(value);

    return (
        <KioskDialog
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            scrim
            title="Select course"
            subtitle="Which course do you want to wait for?"
            onClose={() => onOpenChange(false)}
            footerLayout="split"
            footer={
                <DialogSplitFooter
                    onCancel={() => onOpenChange(false)}
                    onConfirm={() => selectedId && onConfirm(selectedId)}
                    isConfirmDisabled={!selectedId}
                    confirmLabel="Done"
                />
            }
        >
            <div role="radiogroup" aria-label="Course" className="flex flex-col gap-4">
                {courses.map((course) => {
                    const isSelected = course.id === selectedId;
                    return (
                        <button
                            key={course.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setSelectedId(course.id)}
                            className={cx(
                                "flex items-center justify-between gap-4 rounded-xl bg-primary p-5 text-left ring-1 transition duration-100 ease-linear",
                                isSelected ? "ring-2 ring-brand" : "ring-border-secondary active:bg-secondary",
                            )}
                        >
                            <span className="flex flex-col gap-1">
                                <span className="text-2xl font-bold text-primary">{course.name}</span>
                                <span className="text-lg text-tertiary">{course.detail}</span>
                            </span>
                            {isSelected && <CheckCircle aria-hidden="true" className="size-8 shrink-0 text-fg-brand-primary" />}
                        </button>
                    );
                })}
            </div>
        </KioskDialog>
    );
};

/**
 * Option B: the courses as one more joined selector, like Group Size and
 * Transportation above it. Two lines per segment: the name, then holes.
 */
export const CourseSegments = ({
    value,
    onChange,
    courses = WAITLIST_COURSES,
    label = "Course",
}: {
    value: string | null;
    onChange: (courseId: string) => void;
    courses?: WaitlistCourse[];
    label?: string;
}) => (
    <div className="flex w-full flex-col gap-4">
        <h3 className="text-2xl font-bold text-primary">{label}</h3>
        <div role="radiogroup" aria-label={label} className="flex w-full overflow-hidden rounded-lg ring-1 ring-border-primary">
            {courses.map((course, index) => {
                const isSelected = course.id === value;
                return (
                    <button
                        key={course.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onChange(course.id)}
                        className={cx(
                            "flex h-24 flex-1 flex-col items-center justify-center gap-1 px-2 text-center transition duration-100 ease-linear",
                            index > 0 && "border-l border-secondary",
                            isSelected ? "bg-brand-solid text-white" : "bg-primary text-primary active:bg-secondary",
                        )}
                    >
                        <span className="text-2xl font-medium">{course.name}</span>
                        <span className={cx("text-base", isSelected ? "text-white/80" : "text-tertiary")}>{course.detail}</span>
                    </button>
                );
            })}
        </div>
    </div>
);

/**
 * Option C: course is its own first step, before party size. Big cards, one
 * tap moves on. A club with one course skips this step entirely.
 */
export const CourseStepScreen = ({
    onSelect,
    value = null,
    courses = WAITLIST_COURSES,
}: {
    onSelect: (courseId: string) => void;
    value?: string | null;
    courses?: WaitlistCourse[];
}) => (
    <div className="flex flex-col px-16 pt-14">
        <h1 className="text-5xl font-bold text-primary">Which course?</h1>
        <p className="mt-3 text-2xl text-tertiary">Pick where you want to play. We&apos;ll hold your place in line for it.</p>
        <div role="radiogroup" aria-label="Course" className="mt-10 flex flex-col gap-5">
            {courses.map((course) => {
                const isSelected = course.id === value;
                return (
                    <button
                        key={course.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => onSelect(course.id)}
                        className={cx(
                            "flex min-h-32 items-center justify-between gap-6 rounded-2xl px-8 py-6 text-left ring-1 transition duration-100 ease-linear active:scale-[0.99]",
                            isSelected ? "bg-brand-solid text-white ring-brand" : "bg-primary text-primary ring-border-primary active:bg-secondary",
                        )}
                    >
                        <span className="flex flex-col gap-1">
                            <span className="text-3xl font-bold">{course.name}</span>
                            <span className={cx("text-xl", isSelected ? "text-white/80" : "text-tertiary")}>{course.detail}</span>
                        </span>
                        {isSelected && <CheckCircle aria-hidden="true" className="size-10 shrink-0" />}
                    </button>
                );
            })}
        </div>
    </div>
);
