import { Flex, Section } from "layout";
import { Button, Input, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Section padding="1600">
      <Flex direction="column" container alignPrimary="center" gap="800">
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Flex direction="row" alignSecondary="center" gap="200">
          <Input
            type="email"
            aria-label="Email address"
            placeholder="you@example.com"
          />
          <Button variant="neutral" onPress={() => {}}>
            Get updates
          </Button>
        </Flex>
      </Flex>
    </Section>
  );
}
