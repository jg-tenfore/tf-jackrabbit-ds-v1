import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { GlobalNav } from "@/components/kiosk/app-chrome/global-nav";
import { CodeInput } from "@/components/kiosk/keyboard/code-input";
import { CheckoutMethodFullScreen } from "@/components/kiosk/modals/full-screen-variants";
import { OrderSuccessfulScreen } from "@/components/kiosk/order/order-successful-screen";
import { CheckInExtrasScreen } from "@/components/kiosk/screens/check-in-extras-screen";
import { EntryScreen } from "@/components/kiosk/screens/entry-screen";
import { HomeScreen } from "@/components/kiosk/screens/home-screen";
import { WelcomeBackScreen } from "@/components/kiosk/screens/welcome-back-screen";
import { MEMBERS } from "@/data/members";
import { CHECK_IN_EXTRAS, CHECK_IN_WARM_UP } from "@/data/check-in-extras";
import { PRO_SHOP_PRODUCTS } from "@/data/pro-shop-catalog";
import { TODAY_RESERVATIONS } from "@/data/reservations";
import { KioskScreen } from "@/kiosk/kiosk-frame";
import { withKioskSession } from "@/kiosk/story-helpers";
import { REVIEW_MEMBER, TODAY_BOOKING } from "@/reviews/faster-check-in/data";
import { WelcomeBackScreen as ReviewWelcomeBack } from "@/reviews/faster-check-in/kiosk-screens";
import { Compare } from "./compare";

/**
 * One story per point from the Dec 10 call with Weston: what it looked like, what it looks like
 * now, and why. Summary: Reviews › Dec 10 – Weston feedback › Summary.
 */
const MEMBER = MEMBERS[0];
const TEE_TIME = TODAY_RESERVATIONS[0];

const FEATURED = ["titleist-pro-v1-sleeve", "taylormade-tp5-sleeve", "titleist-avx-sleeve"]
    .map((id) => PRO_SHOP_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is (typeof PRO_SHOP_PRODUCTS)[number] => Boolean(p));

const EXTRAS = CHECK_IN_EXTRAS;

const SPORTS_DRINK = EXTRAS.find((i) => i.id === "sports-drink");
const UPSELL_TOTAL = `$${((Math.round((TEE_TIME.due?.amount ?? 0) * 100) + (SPORTS_DRINK?.priceCents ?? 0)) / 100).toFixed(2)}`;

const meta: Meta = {
    title: "Reviews/Dec 10 – Weston feedback/Changes",
    decorators: [withKioskSession({ member: MEMBER })],
    parameters: { layout: "fullscreen" },
};
export default meta;
type Story = StoryObj;

export const LandOnTheReservation: Story = {
    name: "1 · Sign in lands on the reservation",
    render: () => (
        <Compare
            title="Signing in shows today's reservation and a Check in button"
            feedback="after signing in, the three boxes should go. Show the reservation (“Hey Weston, you have a 10:16 tee time for 2 players today”), a clear Check in, then booking another time or ordering food underneath. A simple fix with a big impact."
            caption="A member with a reservation today now lands on Welcome back: the tee time, players, cart and what's due, one Check in button, and the other things to do in smaller tiles. With two reservations, the next one leads and “See all reservations” lists the rest. With nothing today, it goes to the shop as before. The home screen before sign-in doesn't change: booking stays the default, as agreed."
            before={
                <KioskScreen scroll={false} footer={<GlobalNav hasOrder cartCount={0} cartTotal={0} />}>
                    <HomeScreen featuredTitle="New This Week" featuredItems={FEATURED} onSelectCategory={() => {}} onSelectItem={() => {}} />
                </KioskScreen>
            }
            beforeLabel="Before · straight to the shop"
            after={
                <KioskScreen scroll={false} footer={<GlobalNav hasOrder={false} />}>
                    <WelcomeBackScreen firstName={MEMBER.firstName} reservations={[TEE_TIME]} />
                </KioskScreen>
            }
            afterLabel="After · Welcome back"
        />
    ),
};

export const CheckoutCopyAndCentring: Story = {
    name: "2 · Checkout copy and centring",
    render: () => (
        <Compare
            title="Where would you like to check out?: new words, Start Over centred"
            feedback="the checkout copy is off (“Arch Cards” came from a fast-food kiosk), and the alignment is a bug."
            caption={
                <>
                    “Accepted Here (Credit & Arch Cards only)” is now <strong>“Credit, debit and mobile wallets accepted”</strong>. “Or at the counter / Cash & Credit Accepted” is now <strong>“Pay at the counter / Cash and cards accepted”</strong>. Start Over was pinned to the left at a different width from the buttons above it. It's now centred under them, at their width. It's one component, so every order, booking and check-in gets the fix.
                </>
            }
            after={
                <KioskScreen scroll={false} footer={<GlobalNav hasOrder cartCount={1} cartTotal={88} />}>
                    <WelcomeBackScreen firstName={MEMBER.firstName} reservations={[TEE_TIME]} />
                    <CheckoutMethodFullScreen isOpen onOpenChange={() => {}} onPayHere={() => {}} onPayAtCounter={() => {}} onBack={() => {}} onStartOver={() => {}} />
                </KioskScreen>
            }
            afterLabel="After"
        />
    ),
};

export const CheckedInSaysSo: Story = {
    name: "3 · The done screen says you're checked in",
    render: () => (
        <Compare
            title="Paying for a check-in ends on “You're checked in”"
            feedback="check-in should feel finished. (From the Dec 9 options, which all ended on a checked-in screen.)"
            caption="Check-in pays through the same checkout as an order, so it used to end on the order screen (“All set! Good luck and enjoy the round” and “Your order is on its way to the kitchen”). When the cart holds a check-in, it now says so, with when to be at the first tee, and mentions the kitchen only if food was added."
            before={
                <KioskScreen scroll={false}>
                    <OrderSuccessfulScreen subtitle="Your order is on its way to the kitchen." onDismiss={() => {}} />
                </KioskScreen>
            }
            after={
                <KioskScreen scroll={false}>
                    <OrderSuccessfulScreen heading="You're checked in. Enjoy the round!" subtitle="10:30 AM tee time: head to the first tee 10 minutes early." onDismiss={() => {}} />
                </KioskScreen>
            }
        />
    ),
};

export const OptionCFlipped: Story = {
    name: "4 · Option C: steps 3 and 4 flipped",
    render: () => (
        <Compare
            title="Dec 9 Option C: Where to pay now comes before Welcome back"
            feedback="steps 3 and 4 need to flip."
            caption="In Option C the phone has already said who you are, so after Approve the kiosk goes straight to Where to pay, and Welcome back with the tee time comes after it. Options A and B keep their order. The Dec 9 review's own stories are renumbered to match."
            before={
                <KioskScreen scroll={false}>
                    <ReviewWelcomeBack firstName={REVIEW_MEMBER.firstName} lastName={REVIEW_MEMBER.lastName} method="phone-approve" booking={TODAY_BOOKING} />
                </KioskScreen>
            }
            beforeLabel="Now step 4 · Welcome back"
            after={
                <KioskScreen scroll={false} footer={<GlobalNav />}>
                    <div className="h-full w-full bg-primary" />
                    <CheckoutMethodFullScreen isOpen onOpenChange={() => {}} onPayHere={() => {}} onPayAtCounter={() => {}} onBack={() => {}} onStartOver={() => {}} />
                </KioskScreen>
            }
            afterLabel="Now step 3 · Where to pay"
        />
    ),
};

export const AnyCodeSignsIn: Story = {
    name: "5 · Any 6-digit code signs in (prototype)",
    render: () => (
        <Compare
            title="The prototype no longer stops at a made-up code"
            feedback="on the call, codes like 000000 and 111111 got stuck on “invalid”."
            caption="In the prototype, any six digits now sign in. The two sample codes still pick their member, and anything else signs in as the demo member, who has a tee time today, so the demo always reaches Welcome back. A real kiosk would still check the code. This only changes the prototype."
            after={
                <KioskScreen scroll={false} footer={<GlobalNav isPromptExpanded />}>
                    <EntryScreen
                        title="Enter your code"
                        subtitle="Enter your 6-digit code using the TenFore Golf app and earn points for your next tee time."
                        field={<CodeInput value="000000" length={6} isMasked />}
                        value="000000"
                        onChange={() => {}}
                        layout="numeric"
                        maxLength={6}
                        onContinue={() => {}}
                        onBack={() => {}}
                    />
                </KioskScreen>
            }
            afterLabel="After · Continue works"
        />
    ),
};

export const UpsellMockedUp: Story = {
    name: "6 · Upsell at check-in (exploration)",
    render: () => (
        <Compare
            title="An upsell step between Check in and paying"
            feedback="mock up the upsell (membership savings, food, a coach, upcoming events) and go wild, so we can see how it looks and feels. The worry is it may need location services, which many golfers won't allow."
            caption="Here it needs no location: the golfer is standing at the kiosk and has just checked in, so the kiosk already knows they're about to play. Everything added goes on the same payment, and “No thanks, just check in” sits right under the main button. It's in the prototype after Check in, and in Explorations › Check-in upsell."
            after={
                <KioskScreen scroll={false}>
                    <CheckInExtrasScreen items={EXTRAS} bucket={CHECK_IN_WARM_UP} addedIds={["sports-drink"]} total={UPSELL_TOTAL} />
                </KioskScreen>
            }
            afterLabel="Exploration"
        />
    ),
};
