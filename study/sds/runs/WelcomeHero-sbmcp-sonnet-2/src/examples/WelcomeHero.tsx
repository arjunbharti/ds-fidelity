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
        alignSecondary="center"
        gap={isMobile ? "600" : "800"}
      >
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Flex direction="row" gap="200" alignSecondary="center">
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
