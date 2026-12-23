import { Flex, Section } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Section padding="1600">
      <Flex
        container
        direction="column"
        alignPrimary="center"
        alignSecondary="center"
        gap="800"
      >
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Flex direction="row" alignSecondary="center" gap="200">
          <InputField
            aria-label="Email address"
            placeholder="you@example.com"
            type="email"
          />
          <Button variant="neutral" type="button" onPress={() => {}}>
            Get updates
          </Button>
        </Flex>
      </Flex>
    </Section>
  );
}
