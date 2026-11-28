import { Flex, Section } from "layout";
import { Button, Input, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Section padding="1600">
      <Flex container direction="column" alignSecondary="center" gap="1200">
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Flex direction="row" gap="300" alignSecondary="center">
          <Input
            type="email"
            aria-label="Email address"
            placeholder="you@example.com"
          />
          <Button variant="neutral" onPress={() => undefined}>
            Get updates
          </Button>
        </Flex>
      </Flex>
    </Section>
  );
}
