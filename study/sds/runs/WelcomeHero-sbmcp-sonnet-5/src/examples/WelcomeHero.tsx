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
        <form onSubmit={(e) => e.preventDefault()}>
          <Flex gap="200" alignSecondary="center">
            <InputField
              aria-label="Email address"
              type="email"
              placeholder="you@example.com"
            />
            <Button variant="neutral" type="submit">
              Get updates
            </Button>
          </Flex>
        </form>
      </Flex>
    </Section>
  );
}
