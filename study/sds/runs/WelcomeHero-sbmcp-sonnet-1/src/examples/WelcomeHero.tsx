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
        gap={isMobile ? "600" : "800"}
      >
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <form onSubmit={(e) => e.preventDefault()}>
          <Flex direction="row" gap="200" alignSecondary="center">
            <InputField
              aria-label="Email address"
              type="email"
              placeholder="you@example.com"
            />
            <Button type="submit" variant="neutral">
              Get updates
            </Button>
          </Flex>
        </form>
      </Flex>
    </Section>
  );
}
