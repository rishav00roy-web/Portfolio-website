"use client";

/* Built from the Astryx "Contact Form" page template, cut down to what Rishav
   needs to start a job. Sending opens WhatsApp with the answers filled in. */

import { useState } from "react";
import { VStack, HStack } from "@astryxdesign/core/Layout";
import { Grid } from "@astryxdesign/core/Grid";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { TextInput } from "@astryxdesign/core/TextInput";
import { Selector } from "@astryxdesign/core/Selector";
import { Token } from "@astryxdesign/core/Token";
import { TextArea } from "@astryxdesign/core/TextArea";
import { Divider } from "@astryxdesign/core/Divider";
import { Banner } from "@astryxdesign/core/Banner";

const NEEDS = ["A new website", "Automation", "A CRM or dashboard", "Fixing my current site", "Something else"];
const WHEN = ["As soon as possible", "Within a month", "In 1 to 3 months", "Just exploring"];

export default function ContactForm({ phone }: { phone: string }) {
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [needs, setNeeds] = useState<string[]>([]);
  const [when, setWhen] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const errors = submitted
    ? {
        name: !name.trim() ? "Tell me your name" : undefined,
        needs: needs.length === 0 ? "Pick at least one" : undefined,
      }
    : {};

  const toggle = (n: string) => setNeeds((prev) => (prev.includes(n) ? prev.filter((x) => x !== n) : [...prev, n]));

  const send = () => {
    setSubmitted(true);
    if (!name.trim() || needs.length === 0) return;
    const lines = [
      `Hi Rishav, I'm ${name.trim()}${business.trim() ? ` from ${business.trim()}` : ""}.`,
      `I need: ${needs.join(", ")}.`,
      when ? `When: ${when}.` : "",
      message.trim(),
    ].filter(Boolean);
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  };

  return (
    <VStack gap={5}>
      <Grid columns={{ minWidth: 240 }} gap={4}>
        <TextInput
          label="Your name"
          value={name}
          onChange={setName}
          status={errors.name ? { type: "error", message: errors.name } : undefined}
        />
        <TextInput label="Business (optional)" value={business} onChange={setBusiness} />
      </Grid>
      <Divider />
      <VStack gap={2}>
        <Text type="label" color="secondary">What do you need?</Text>
        <HStack gap={2} wrap="wrap">
          {NEEDS.map((n) => (
            <Token key={n} label={n} color={needs.includes(n) ? "teal" : "default"} onClick={() => toggle(n)} />
          ))}
        </HStack>
        {errors.needs && <Banner status="error" title={errors.needs} />}
      </VStack>
      <Selector label="When do you need it?" placeholder="Pick one" options={WHEN} value={when} onChange={setWhen} />
      <TextArea label="Anything else? (optional)" value={message} onChange={setMessage} />
      <HStack gap={3} wrap="wrap" align="center">
        <Button variant="primary" size="lg" label="Send on WhatsApp" onClick={send} />
        <Text type="supporting" color="secondary">Opens WhatsApp with your answers filled in.</Text>
      </HStack>
    </VStack>
  );
}
