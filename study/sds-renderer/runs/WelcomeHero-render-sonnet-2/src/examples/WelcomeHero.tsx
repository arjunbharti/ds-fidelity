import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Button, Input, TextContentTitle } from "primitives";
import { TextField } from "react-aria-components";
import "./welcome-hero.css";

export function WelcomeHero() {
  const { isMobile } = useMediaQuery();
  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex
        container
        direction="column"
        alignPrimary="center"
        alignSecondary="center"
        gap={isMobile ? "600" : "1200"}
      >
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Flex direction="row" gap="300" alignSecondary="center">
          <TextField
            className="welcome-hero-email"
            aria-label="Email address"
            type="email"
          >
            <Input placeholder="you@example.com" />
          </TextField>
          <Button variant="neutral" size="medium" onPress={() => {}}>
            Get updates
          </Button>
        </Flex>
      </Flex>
    </Section>
  );
}
