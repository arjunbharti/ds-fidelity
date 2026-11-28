import { useMediaQuery } from "hooks";
import { Flex, Section } from "layout";
import { Button, Form, InputField, TextContentTitle } from "primitives";

export function WelcomeHero() {
  const { isMobile } = useMediaQuery();
  return (
    <Section padding={isMobile ? "600" : "1600"}>
      <Flex
        container
        direction="column"
        alignSecondary="center"
        gap={isMobile ? "800" : "1200"}
      >
        <TextContentTitle
          align="center"
          title="Welcome Home"
          subtitle="We're happy to have you."
        />
        <Form singleLine onSubmit={(e) => e.preventDefault()}>
          <InputField
            aria-label="Email address"
            name="email"
            type="email"
            placeholder="you@example.com"
          />
          <Button variant="neutral" type="button" onPress={() => {}}>
            Get updates
          </Button>
        </Form>
      </Flex>
    </Section>
  );
}
