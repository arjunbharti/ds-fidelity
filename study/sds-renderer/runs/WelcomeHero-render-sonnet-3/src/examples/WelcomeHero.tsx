import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Button, Input, TextContentTitle } from "primitives";

import "./welcome-hero.css";

export function WelcomeHero() {
  const { isMobile } = useMediaQuery();
  return (
    <Section padding={isMobile ? "600" : "1600"} variant="subtle">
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
        <form onSubmit={(e) => e.preventDefault()}>
          <Flex direction="row" gap="300" alignSecondary="center">
            <Input
              className="welcome-hero-input"
              aria-label="Email address"
              placeholder="you@example.com"
              type="email"
            />
            <Button type="button" variant="neutral" size="medium">
              Get updates
            </Button>
          </Flex>
        </form>
      </Flex>
    </Section>
  );
}
