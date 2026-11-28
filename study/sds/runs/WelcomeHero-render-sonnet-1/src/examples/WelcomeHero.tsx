import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Button, Input, TextContentTitle } from "primitives";

export function WelcomeHero() {
  const { isMobile } = useMediaQuery();
  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex
        container
        direction="column"
        alignPrimary="center"
        alignSecondary="center"
        gap="1200"
      >
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <form onSubmit={(e) => e.preventDefault()}>
          <Flex direction="row" gap="300" alignSecondary="center">
            <Input
              type="email"
              aria-label="Email address"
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
