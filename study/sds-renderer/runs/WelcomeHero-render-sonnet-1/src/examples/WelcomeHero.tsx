import { Flex, Section } from "layout";
import { Button, InputField, TextContentTitle } from "primitives";
import "./welcome-hero.css";

export function WelcomeHero() {
  return (
    <Section padding="1600">
      <Flex container direction="column" alignSecondary="center" gap="1200">
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Flex direction="row" gap="300" alignSecondary="center">
          <InputField
            className="welcome-hero-email"
            aria-label="Email address"
            type="email"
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
