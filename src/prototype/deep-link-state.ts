import { PICKLEBALL_CONFIG, SIMULATOR_CONFIG } from "@/components/kiosk/booking/activity-config";
import { TEE_TIMES } from "@/data/booking";
import { MENU_CATEGORIES, MENU_DESTINATIONS, MENU_ITEMS, type MenuItem } from "@/data/menu-catalog";
import { collectionItems } from "@/data/menu-collections";
import { PRO_SHOP_PRODUCTS } from "@/data/pro-shop-catalog";
import { RANGE_BUCKETS } from "@/data/range-catalog";
import { type Reservation, TODAY_RESERVATIONS } from "@/data/reservations";
import { COURSES } from "@/data/sagamore";
import type { BookingDraft, CartLine } from "./prototype-state";
import type { ScreenLink } from "./screen-links";
import type { BookingChoice } from "./screens/booking-screens";

/** Fresh links supply prerequisites; ordinary navigation keeps the live session. */
export const deepLinkState = (link: ScreenLink, checkIn?: Reservation) => {
    const catalog: MenuItem[] = [...MENU_ITEMS, ...PRO_SHOP_PRODUCTS];
    const item =
        collectionItems(link.category ?? "", catalog).find((item) => item.id === link.item) ?? catalog.find((item) => item.id === link.item) ?? MENU_ITEMS[0];
    const categoryId = [...MENU_CATEGORIES, ...MENU_DESTINATIONS].find((category) => category.id === link.category)?.id ?? item.category;
    const config = link.activity === "pickleball" ? PICKLEBALL_CONFIG : SIMULATOR_CONFIG;
    const isTeeTime = link.activity === "tee-time";
    const teeRate = TEE_TIMES[1];
    const choice: BookingChoice = {
        activity: link.activity,
        teeRate: isTeeTime ? teeRate : null,
        durationHours: isTeeTime ? null : config.defaultDuration,
    };
    const booking: BookingDraft | null = link.screen.startsWith("booking-")
        ? {
              kind: link.activity,
              resourceLabel: isTeeTime ? COURSES[0].name : config.resources[0].name,
              date: new Date(),
              startTime: isTeeTime ? teeRate.time : "10:00 AM",
              durationLabel: isTeeTime ? undefined : `${config.defaultDuration} ${config.defaultDuration === 1 ? "hour" : "hours"}`,
              groupSize: 2,
              priceCents: (isTeeTime ? teeRate.priceCents * 2 : config.hourlyRateCents * config.defaultDuration) + 500,
          }
        : null;
    const needsCart = ["added-to-bag", "order-review", "takeout-choice", "enter-name", "checkout-method", "follow-instructions", "order-successful"].includes(
        link.screen,
    );
    // The ball code screen issues codes for the range lines in the cart, so a
    // direct link to it brings a medium bucket along.
    const medium = RANGE_BUCKETS[1];
    const withBucket = link.screen === "order-review" || link.screen === "checkout-method";
    // A direct link to the upsell arrives already checking in: to the linked
    // scenario's first booking (`?who=`), else the demo member's 10:30 tee time.
    const today = checkIn ?? TODAY_RESERVATIONS[0];
    const lines: CartLine[] =
        link.screen === "check-in-extras"
            ? [
                  {
                      lineId: "demo-check-in",
                      kind: "booking",
                      name: `Check-in · ${today.time} ${today.kind.toLowerCase()}`,
                      priceCents: Math.round((today.due?.amount ?? 0) * 100),
                      quantity: 1,
                      bookingDetail: today.due?.label,
                      checkInReservationId: today.id,
                  },
              ]
            : link.screen === "ball-code"
              ? [
                    {
                        lineId: "demo-bucket",
                        kind: "range",
                        name: medium.name,
                        priceCents: medium.priceCents,
                        quantity: 1,
                        image: medium.image,
                        modifiers: [`About ${medium.ballCount} balls`],
                        rangeBucketId: medium.id,
                    },
                ]
              : needsCart
                ? [
                      {
                          lineId: "demo-item",
                          kind: "menu",
                          name: item.name,
                          priceCents: item.priceCents,
                          quantity: 1,
                          image: item.image,
                      },
                      // The review shows a mixed bag (Dec 17): food plus a bucket
                      // of range balls, so bucket details and Order More back to
                      // the range can be tried from a direct link.
                      ...(withBucket
                          ? [
                                {
                                    lineId: "demo-bucket",
                                    kind: "range" as const,
                                    name: medium.name,
                                    priceCents: medium.priceCents,
                                    quantity: 1,
                                    image: medium.image,
                                    modifiers: [`About ${medium.ballCount} balls`],
                                    rangeBucketId: medium.id,
                                },
                            ]
                          : []),
                  ]
                : [];

    return { item, categoryId, choice, booking, lines };
};
