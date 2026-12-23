import { Hero } from "compositions";
import { Flex } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";
import type { FormEvent } from "react";

export function WelcomeHero() {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // No-op for now.
    event.preventDefault();
  };

  return (
    <Hero flexProps={{ gap: "1200" }}>
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <form onSubmit={handleSubmit}>
        <Flex direction="row" gap="300" alignSecondary="center">
          <InputField
            aria-label="Email address"
            name="email"
            type="email"
            placeholder="you@example.com"
          />
          <Button type="submit" variant="neutral">
            Get updates
          </Button>
        </Flex>
      </form>
    </Hero>
  );
}
