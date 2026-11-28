import { Hero } from "compositions";
import { Flex } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Hero>
      <TextContentTitle
        align="center"
        title="Welcome Home"
        subtitle="We're happy to have you."
      />
      <Flex container alignSecondary="center" alignPrimary="center" gap="200">
        <InputField
          aria-label="Email address"
          type="email"
          placeholder="you@example.com"
        />
        <Button type="button" variant="neutral">
          Get updates
        </Button>
      </Flex>
    </Hero>
  );
}
