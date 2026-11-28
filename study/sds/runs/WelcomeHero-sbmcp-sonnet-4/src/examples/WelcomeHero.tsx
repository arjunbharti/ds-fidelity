import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Button, Input, TextContentTitle } from "primitives";

export function WelcomeHero() {
  const { isMobile } = useMediaQuery();
  const sectionPadding = isMobile ? "600" : "1600";
  const flexGap = isMobile ? "600" : "1200";
  return (
    <Section padding={sectionPadding}>
      <Flex
        container
        direction="column"
        alignPrimary="center"
        alignSecondary="center"
        gap={flexGap}
      >
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <form onSubmit={(e) => e.preventDefault()}>
          <Flex direction="row" gap="200" alignSecondary="center">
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
