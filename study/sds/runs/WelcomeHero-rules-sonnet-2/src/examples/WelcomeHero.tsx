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
        alignSecondary="center"
        gap={isMobile ? "600" : "1200"}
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
          <Button variant="neutral" size="medium" onPress={() => {}}>
            Get updates
          </Button>
        </Flex>
      </Flex>
    </Section>
  );
}
