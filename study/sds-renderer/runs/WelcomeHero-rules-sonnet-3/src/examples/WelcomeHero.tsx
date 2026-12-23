import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  const { isMobile } = useMediaQuery();
  return (
    <Section padding={isMobile ? "600" : "1600"}>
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
          <Flex direction="row" gap="300" alignSecondary="center">
            <InputField
              aria-label="Email address"
              type="email"
              placeholder="you@example.com"
            />
            <Button variant="neutral" size="medium" type="button">
              Get updates
            </Button>
          </Flex>
        </form>
      </Flex>
    </Section>
  );
}
