"use client";

import { DemoField } from "@/components/kiosk/demo/demo-field";
import type { DeliveryChannel } from "@/components/kiosk/range/ball-code-screen";
import { formatPhoneInput, isValidEmail, isValidPhone } from "@/components/kiosk/range/contact";
import { EntryScreen, EntryTextField } from "@/components/kiosk/screens/entry-screen";

/**
 * "Text me my ball code" / "Email me my ball code". The numeric keypad for a
 * phone, the email layout for an address; Send stays off until the entry is
 * valid, so a half-typed number never gets a code sent nowhere.
 */
export const AddContactScreen = ({
    channel,
    value,
    onChange,
    onBack,
    onSend,
    /** Tap the field to fill a sample number or address (prototype demos). */
    onFill,
}: {
    channel: DeliveryChannel;
    value: string;
    onChange: (next: string) => void;
    onBack: () => void;
    onSend: () => void;
    onFill?: () => void;
}) => {
    const isText = channel === "text";
    const field = <EntryTextField value={value} placeholder={isText ? "Enter your phone number" : "Enter your email"} />;
    return (
        <EntryScreen
            title={isText ? "Text me my ball code" : "Email me my ball code"}
            subtitle={isText ? "We'll text your code to this number." : "We'll email your code to this address."}
            field={
                onFill ? (
                    <DemoField label={isText ? "Fill demo phone number" : "Fill demo email"} onFill={onFill}>
                        {field}
                    </DemoField>
                ) : (
                    field
                )
            }
            value={value}
            onChange={(next) => onChange(isText ? formatPhoneInput(next) : next)}
            layout={isText ? "numeric" : "email"}
            continueLabel="Send"
            isContinueDisabled={isText ? !isValidPhone(value) : !isValidEmail(value)}
            onBack={onBack}
            onContinue={onSend}
        />
    );
};
