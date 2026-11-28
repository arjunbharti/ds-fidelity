import { Flex, Section } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  return (
    <Section padding="1600" variant="neutral">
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
        <form onSubmit={(e) => e.preventDefault()}>
          <Flex container alignSecondary="center" gap="200">
            <InputField
              aria-label="Email address"
              type="email"
              placeholder="you@example.com"
            />
            <Button type="button" variant="neutral">
              Get updates
            </Button>
          </Flex>
        </form>
      </Flex>
    </Section>
  );
}
