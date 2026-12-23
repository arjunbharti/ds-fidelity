import { Flex, Section } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Section padding="1600">
      <Flex
        direction="column"
        container
        alignPrimary="center"
        alignSecondary="center"
        gap="800"
      >
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Flex direction="row" gap="200" alignSecondary="center">
          <InputField
            aria-label="Email address"
            type="email"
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
