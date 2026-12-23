import { Flex, Section } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Section padding="1600">
      <Flex container direction="column" alignSecondary="center" gap="800">
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Flex direction="row" alignSecondary="center" gap="200">
          <InputField
            aria-label="Email address"
            type="email"
            placeholder="you@example.com"
          />
          <Button variant="neutral" size="medium">
            Get updates
          </Button>
        </Flex>
      </Flex>
    </Section>
  );
}
