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
        <form onSubmit={(e) => e.preventDefault()}>
          <Flex direction="row" alignSecondary="center" gap="300">
            <Input
              type="email"
              aria-label="Email address"
              placeholder="you@example.com"
            />
            <Button variant="neutral" type="button">
              Get updates
            </Button>
          </Flex>
        </form>
      </Flex>
    </Section>
  );
}
