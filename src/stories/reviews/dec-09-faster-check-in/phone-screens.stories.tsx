import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
    CraneApproveSheet,
    CraneHomeTeeTimeToday,
    CraneKioskSignIn,
    CraneProfileAddPass,
    LockScreenCheckedIn,
    LockScreenPassRaised,
} from "@/reviews/faster-check-in/ios-screens";

/**
 * The bare 402×874 phone screens behind the options' device mockups. Hidden from the sidebar:
 * they exist to be captured at 3× (1206×2622) and placed into the iPhone 18 Pro mockup
 * (ls.graphics). To refresh the mockups after changing a screen, capture these again and
 * re-render; the files live in public/reviews/faster-check-in/.
 */
const meta: Meta = {
    title: "Reviews/Dec 9 – Faster check-in/Phone screens",
    tags: ["!dev", "!autodocs"],
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

export const AddPass: Story = { render: () => <CraneProfileAddPass /> };
export const PassRaised: Story = { render: () => <LockScreenPassRaised /> };
export const CheckedIn: Story = { render: () => <LockScreenCheckedIn /> };
export const HomeTeeTimeToday: Story = { render: () => <CraneHomeTeeTimeToday /> };
export const KioskSignIn: Story = { render: () => <CraneKioskSignIn /> };
export const ApproveSheet: Story = { render: () => <CraneApproveSheet /> };
